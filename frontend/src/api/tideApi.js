import axios from "axios";

const BACKEND_API_URL = "http://localhost:5000/api";

export async function fetchTideData(lat, lon) {
  try {
    if (!lat || !lon) {
      throw new Error("Latitude and longitude are required");
    }

    const latitude = Number(lat);
    const longitude = Number(lon);

    if (isNaN(latitude) || isNaN(longitude)) {
      throw new Error("Latitude and longitude must be valid numbers");
    }

    if (latitude < -90 || latitude > 90) {
      throw new Error("Latitude must be between -90 and 90 degrees");
    }

    if (longitude < -180 || longitude > 180) {
      throw new Error("Longitude must be between -180 and 180 degrees");
    }

    const response = await axios.get(`${BACKEND_API_URL}/tides`, {
      params: {
        lat: latitude,
        lon: longitude,
      },
    });

    const data = response.data;

    return {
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
      copyright: data.copyright,
    };
  } catch (error) {
    console.error("Tide API Error:", error.response?.data || error);

    const errorData = error.response?.data;

    let errorMessage = errorData?.error || error.message || "Unknown error";

    let locationSuggestions = null;

    if (
      errorMessage.includes("No location found") ||
      errorMessage.includes("no tide data available") ||
      errorMessage.toLowerCase().includes("location")
    ) {
      const lat = errorData?.details?.requestLocation?.lat || null;
      const lon = errorData?.details?.requestLocation?.lon || null;

      if (lat && lon) {
        if (lat > 5 && lat < 35 && lon > 65 && lon < 90) {
          locationSuggestions = [
            { name: "Mumbai", lat: 19.076, lon: 72.8777 },
            { name: "Goa", lat: 15.2993, lon: 73.9196 },
          ];
        } else {
          locationSuggestions = [
            { name: "Miami Beach", lat: 25.7907, lon: -80.13 },
            { name: "San Francisco", lat: 37.7749, lon: -122.4194 },
          ];
        }
      }
    }

    if (error.response) {
      switch (error.response.status) {
        case 429:
          errorMessage = "Too many requests. Please try again later.";
          break;
        case 404:
          errorMessage = "No tide data available for this location.";
          break;
        case 400:
          if (errorData?.error?.includes("location")) {
            errorMessage =
              "No tide data available for this location. Please try a different coastal location.";
          }
          break;
        case 500:
          errorMessage = "Server error. Please try again later.";
          break;
        case 504:
          errorMessage = "Request timed out. Please try again.";
          break;
      }
    } else if (error.request) {
      errorMessage =
        "Could not connect to tide service. Please check your connection.";
    }

    const enhancedError = new Error(
      `Failed to fetch tide data: ${errorMessage}`
    );
    enhancedError.originalError = error;
    enhancedError.errorData = errorData;
    enhancedError.locationSuggestions = locationSuggestions;

    throw enhancedError;
  }
}
