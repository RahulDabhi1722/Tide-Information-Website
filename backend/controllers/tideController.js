const axios = require("axios");

let TideCache = null;
try {
  if (process.env.MONGO_URI) {
    const mongoose = require("mongoose");

    if (mongoose.connection.readyState === 1) {
      TideCache = require("../models/TideCache");
      console.log("TideCache model loaded successfully");
    } else {
      console.warn("MongoDB not connected, TideCache model not loaded");
    }
  }
} catch (err) {
  console.warn("TideCache model not loaded:", err.message);
}

const TIDE_API_URL = "https://www.worldtides.info/api/v3";

const MAX_CACHE_DISTANCE_KM = 1;

exports.getTideData = async (req, res) => {
  const { lat, lon } = req.query;

  if (!lat || !lon) {
    return res.status(400).json({
      error: "Latitude and longitude are required",
      message: "Please provide both 'lat' and 'lon' query parameters",
      example: "/api/tides?lat=25.7907&lon=-80.1300",
    });
  }

  const latitude = parseFloat(lat);
  const longitude = parseFloat(lon);

  if (isNaN(latitude) || isNaN(longitude)) {
    return res.status(400).json({
      error: "Invalid coordinates format",
      message: "Latitude and longitude must be valid numbers",
    });
  }

  if (latitude < -90 || latitude > 90) {
    return res.status(400).json({
      error: "Invalid latitude",
      message: "Latitude must be between -90 and 90 degrees",
    });
  }

  if (longitude < -180 || longitude > 180) {
    return res.status(400).json({
      error: "Invalid longitude",
      message: "Longitude must be between -180 and 180 degrees",
    });
  }

  if (process.env.MONGO_URI && TideCache) {
    try {
      const cachedData = await getCachedTideData(lat, lon);
      if (cachedData) {
        console.log("Returning cached tide data");
        return res.json(cachedData);
      }
    } catch (cacheError) {
      console.error("Cache retrieval error:", cacheError);
    }
  }

  try {
    if (!process.env.WORLDTIDES_API_KEY) {
      console.error("WorldTides API key is not configured");
      return res.status(500).json({
        error: "Server configuration error: API key missing",
      });
    }

    const now = Math.floor(Date.now() / 1000);
    const start = now - 12 * 3600;

    console.log(
      `Fetching tide data for lat: ${lat}, lon: ${lon} with API key: ${process.env.WORLDTIDES_API_KEY.substring(
        0,
        5
      )}...`
    );

    if (!process.env.WORLDTIDES_API_KEY) {
      console.error("WORLDTIDES_API_KEY is missing in environment variables");
      return res.status(500).json({
        error: "Server configuration error: WorldTides API key not set",
      });
    }

    console.log("Making request to WorldTides API...");
    const requestParams = {
      extremes: true,
      heights: true,
      datum: "LAT",
      lat,
      lon,
      start,
      length: 48 * 3600,
      key: process.env.WORLDTIDES_API_KEY,
      localtime: true,
    };

    console.log("Request params (excluding key):", {
      ...requestParams,
      key: "[REDACTED]",
    });

    const response = await axios.get(TIDE_API_URL, {
      params: requestParams,
      timeout: 10000,
    });

    const data = response.data;
    console.log("WorldTides API response status:", data.status);
    console.log(
      "Response has heights:",
      !!data.heights,
      "count:",
      data.heights?.length || 0
    );
    console.log(
      "Response has extremes:",
      !!data.extremes,
      "count:",
      data.extremes?.length || 0
    );

    if (!data || data.status !== 200) {
      console.error("API response error:", data.error || "Unknown error", data);
      return res.status(404).json({
        error: data.error || "No tide data found for this location.",
      });
    }

    if (
      !data.heights ||
      !Array.isArray(data.heights) ||
      data.heights.length === 0
    ) {
      console.warn("No tide heights data in response");
      return res.status(404).json({
        error: "No tide height data available for this location.",
        message: "The location may be too far from any known tide station.",
      });
    }

    if (
      !data.heights ||
      !Array.isArray(data.heights) ||
      data.heights.length === 0
    ) {
      console.warn("API returned 200 status but no tide heights data");
      return res.status(404).json({
        error: "No tide data available for this location",
        message: "The location is too far from any monitored tide stations.",
        requestLocation: { lat, lon },
      });
    }

    const formattedData = {
      coastName: data.station || "Nearby Coast",
      timezone: data.timezone || "UTC",
      highlow:
        data.extremes?.map((extreme) => ({
          type: extreme.type,
          height: extreme.height,
          time: extreme.dt_local || extreme.dt,
        })) || [],
      tides:
        data.heights?.map((height) => ({
          height: height.height,
          time: height.dt_local || height.dt,
        })) || [],
      status: data.status,
      requestLat: data.requestLat || lat,
      requestLon: data.requestLon || lon,
      responseLat: data.responseLat,
      responseLon: data.responseLon,

      apiResponseCode: data.status,
      requestTime: new Date().toISOString(),
      copyright: data.copyright,
      dataPoints: data.heights?.length || 0,
    };

    if (process.env.MONGO_URI && TideCache) {
      try {
        await cacheTideData(lat, lon, formattedData);
      } catch (cacheError) {
        console.error("Cache error:", cacheError);
      }
    }

    res.json(formattedData);
  } catch (err) {
    console.error("Tide API error:", err.message);

    if (err.response) {
      console.error("Response status:", err.response.status);
      console.error("Response data:", err.response.data);
    }

    const errorResponse = {
      error: err.response?.data?.error || "Failed to fetch tide data",
      details: {
        message: err.message,
        time: new Date().toISOString(),
        requestLocation: { lat, lon },
        errorCode: err.code || "UNKNOWN",
      },
    };

    if (err.code === "ECONNABORTED") {
      return res.status(504).json({
        ...errorResponse,
        error:
          "Connection to WorldTides API timed out. Please try again later.",
      });
    }

    if (err.response?.status === 403) {
      return res.status(500).json({
        ...errorResponse,
        error: "API key error: Unauthorized access to WorldTides API.",
      });
    }

    if (err.response?.status === 429) {
      return res.status(429).json({
        ...errorResponse,
        error: "WorldTides API rate limit exceeded. Please try again later.",
      });
    }

    if (
      err.response?.status === 400 &&
      err.response?.data?.error === "No location found"
    ) {
      return res.status(404).json({
        ...errorResponse,
        error:
          "The requested location has no tide data available. Try a different coastal location.",
        hint: "This location may be too far from any known tide station or may be inland.",
      });
    }

    res.status(err.response?.status || 500).json(errorResponse);
  }
};

/**
 * Cache tide data in MongoDB
 * @param {number} lat - Latitude
 * @param {number} lon - Longitude
 * @param {Object} data - Tide data to cache
 */
async function cacheTideData(lat, lon, data) {
  if (!TideCache) return;

  try {
    await TideCache.create({
      location: {
        type: "Point",
        coordinates: [parseFloat(lon), parseFloat(lat)],
      },
      data: data,
    });
    console.log("Cached tide data for", lat, lon);
  } catch (error) {
    console.error("Error caching tide data:", error);
  }
}

/**
 * Get cached tide data if available
 * @param {number} lat - Latitude
 * @param {number} lon - Longitude
 * @returns {Object|null} - Cached tide data or null if not found
 */
async function getCachedTideData(lat, lon) {
  if (!TideCache) return null;

  try {
    const latitude = parseFloat(lat);
    const longitude = parseFloat(lon);

    const cacheEntry = await TideCache.findOne({
      location: {
        $near: {
          $geometry: {
            type: "Point",
            coordinates: [longitude, latitude],
          },
          $maxDistance: MAX_CACHE_DISTANCE_KM * 1000,
        },
      },
    });

    if (cacheEntry) {
      return cacheEntry.data;
    }

    return null;
  } catch (error) {
    console.error("Error retrieving cached tide data:", error);
    return null;
  }
}
