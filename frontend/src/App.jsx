import React, { useEffect, useState } from "react";
import TideInfo from "./components/TideInfo";
import TideChart from "./components/TideChart";
import MapView from "./components/MapView";
import WeatherInfo from "./components/WeatherInfo";
import BestTimeIndicator from "./components/BestTimeIndicator";
import TideProbability from "./components/TideProbability";
import { fetchTideData } from "./api/tideApi";
import DebugRender from "./utils/DebugRender";

const App = () => {
  const [location, setLocation] = useState(null);
  const [tideData, setTideData] = useState(null);
  const [weather, setWeather] = useState(null);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loadingProgress, setLoadingProgress] = useState(0);
  const [showManualLocationInput, setShowManualLocationInput] = useState(false);

  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    const urlLat = parseFloat(urlParams.get("lat"));
    const urlLon = parseFloat(urlParams.get("lon"));

    if (
      !isNaN(urlLat) &&
      !isNaN(urlLon) &&
      urlLat >= -90 &&
      urlLat <= 90 &&
      urlLon >= -180 &&
      urlLon <= 180
    ) {
      console.log("Using location from URL parameters:", urlLat, urlLon);
      const loc = { lat: urlLat, lon: urlLon };
      setLocation(loc);
      localStorage.setItem("lastLocation", JSON.stringify(loc));
      setLoadingProgress(33);
      return;
    }

    const lastLoc = localStorage.getItem("lastLocation");
    if (lastLoc) {
      setLocation(JSON.parse(lastLoc));
      setLoadingProgress(33);
      return;
    }
    setLoadingProgress(0);

    if (navigator.geolocation) {
      const locationRequest = navigator.geolocation.getCurrentPosition(
        (pos) => {
          const loc = {
            lat: pos.coords.latitude,
            lon: pos.coords.longitude,
          };
          setLocation(loc);
          localStorage.setItem("lastLocation", JSON.stringify(loc));
          setLoadingProgress(33);
        },
        (err) => {
          console.error("Geolocation error:", err);

          setLoadingProgress(0);
        },
        { timeout: 10000 }
      );

      return () => {
        if (locationRequest && locationRequest.cancel) {
          locationRequest.cancel();
        }
      };
    } else {
      setLoadingProgress(0);
    }
  }, []);

  useEffect(() => {
    if (!location) return;

    console.log("Fetching tide data for location:", location);

    fetchTideData(location.lat, location.lon)
      .then((data) => {
        console.log("Raw tide data received from API:", data);

        if (
          !data.tides ||
          !Array.isArray(data.tides) ||
          data.tides.length === 0
        ) {
          console.warn("No tide height data available in the response");
        } else {
          console.log(`Received ${data.tides.length} tide data points`);
        }

        setTideData(data);
        setLoadingProgress((prev) => prev + 33);
      })
      .catch((err) => {
        console.error("Tide data error:", err);

        const errorData = err.errorData || err.response?.data;
        const errorDetails = errorData?.details;
        const locationSuggestions = err.locationSuggestions || [];

        const errorMessage = err.message.replace(
          "Failed to fetch tide data: ",
          ""
        );

        let userFriendlyMessage = errorMessage;

        if (
          location &&
          errorMessage.includes("location") &&
          Math.abs(location.lat - 22.6228) < 0.1 &&
          Math.abs(location.lon - 70.9646) < 0.1
        ) {
          userFriendlyMessage =
            "No tide data available for this location in Gujarat, India. Try Mumbai (19.0760, 72.8777) or Goa (15.2993, 73.9196) for reliable tide data in India.";
        }

        const enhancedErrorInfo = {
          message: userFriendlyMessage,
          details: errorDetails,
          suggestions: locationSuggestions,
          location: location,
        };

        console.log("Error details:", enhancedErrorInfo);

        setError(enhancedErrorInfo);
        setLoading(false);
      });
  }, [location]);

  useEffect(() => {
    if (!location) return;

    const OPENWEATHER_API_KEY = "8627eafbf5e0766b9c4fdc7162ea1124";
    const url = `https://api.openweathermap.org/data/2.5/weather?lat=${location.lat}&lon=${location.lon}&units=metric&appid=${OPENWEATHER_API_KEY}`;

    fetch(url)
      .then((res) => {
        if (!res.ok)
          throw new Error(`Weather API responded with status: ${res.status}`);
        return res.json();
      })
      .then((data) => {
        setWeather(data);
        setLoadingProgress((prev) => prev + 34);
      })
      .catch((err) => {
        console.error("Weather data error:", err);

        setWeather(null);
        setLoadingProgress((prev) => prev + 34);
      });
  }, [location]);

  useEffect(() => {
    if (loadingProgress >= 100) {
      setTimeout(() => setLoading(false), 500);
    }
  }, [loadingProgress]);

  const ManualLocationInput = ({ onSubmit, onCancel }) => {
    const [latitude, setLatitude] = useState("");
    const [longitude, setLongitude] = useState("");
    const [inputError, setInputError] = useState("");
    const [isGettingCurrentLocation, setIsGettingCurrentLocation] =
      useState(false);

    const handleSubmit = (e) => {
      e.preventDefault();

      const lat = parseFloat(latitude);
      const lon = parseFloat(longitude);

      if (isNaN(lat) || isNaN(lon)) {
        setInputError("Please enter valid numbers for latitude and longitude");
        return;
      }

      if (lat < -90 || lat > 90) {
        setInputError("Latitude must be between -90 and 90 degrees");
        return;
      }

      if (lon < -180 || lon > 180) {
        setInputError("Longitude must be between -180 and 180 degrees");
        return;
      }

      onSubmit({ lat, lon });
    };

    const exampleLocations = [
      { name: "Miami Beach", lat: 25.7907, lon: -80.13 },
      { name: "San Francisco", lat: 37.7749, lon: -122.4194 },
      { name: "Sydney", lat: -33.8688, lon: 151.2093 },
      { name: "Lisbon", lat: 38.7223, lon: -9.1393 },
      { name: "Honolulu", lat: 21.3069, lon: -157.8583 },
      { name: "Cape Town", lat: -33.9249, lon: 18.4241 },
    ];

    return (
      <div className="bg-slate-800/90 backdrop-blur-sm max-w-md w-full rounded-xl shadow-xl p-6 border border-cyan-800/50">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-bold text-cyan-300">
            Enter Location Manually
          </h2>
          <button
            onClick={onCancel}
            className="text-slate-400 hover:text-slate-200 transition-colors"
          >
            ✕
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="mb-4">
            <label
              htmlFor="latitude"
              className="block text-sm font-medium text-slate-300 mb-1"
            >
              Latitude
            </label>
            <input
              type="text"
              id="latitude"
              placeholder="-90 to 90"
              value={latitude}
              onChange={(e) => setLatitude(e.target.value)}
              className="w-full bg-slate-700 border border-slate-600 text-white px-3 py-2 rounded-md focus:outline-none focus:ring-2 focus:ring-cyan-500"
            />
          </div>

          <div className="mb-4">
            <label
              htmlFor="longitude"
              className="block text-sm font-medium text-slate-300 mb-1"
            >
              Longitude
            </label>
            <input
              type="text"
              id="longitude"
              placeholder="-180 to 180"
              value={longitude}
              onChange={(e) => setLongitude(e.target.value)}
              className="w-full bg-slate-700 border border-slate-600 text-white px-3 py-2 rounded-md focus:outline-none focus:ring-2 focus:ring-cyan-500"
            />
          </div>

          {inputError && (
            <div className="mb-4 text-red-400 text-sm">{inputError}</div>
          )}

          <div className="flex flex-col space-y-3">
            <button
              type="submit"
              className="w-full bg-cyan-600 hover:bg-cyan-700 transition-colors py-2 px-4 rounded-lg text-white font-medium"
            >
              Get Tide Information
            </button>

            <button
              type="button"
              onClick={() => {
                setIsGettingCurrentLocation(true);
                setInputError("");

                if (navigator.geolocation) {
                  navigator.geolocation.getCurrentPosition(
                    (position) => {
                      setLatitude(position.coords.latitude.toFixed(4));
                      setLongitude(position.coords.longitude.toFixed(4));
                      setIsGettingCurrentLocation(false);
                    },
                    (err) => {
                      console.error("Geolocation error:", err);
                      setInputError(
                        "Could not access your location. Please enter coordinates manually."
                      );
                      setIsGettingCurrentLocation(false);
                    }
                  );
                } else {
                  setInputError(
                    "Geolocation is not supported by your browser."
                  );
                  setIsGettingCurrentLocation(false);
                }
              }}
              disabled={isGettingCurrentLocation}
              className="w-full bg-slate-700 hover:bg-slate-600 transition-colors py-2 px-4 rounded-lg text-white font-medium flex items-center justify-center"
            >
              {isGettingCurrentLocation ? (
                <>
                  <svg
                    className="animate-spin -ml-1 mr-2 h-4 w-4 text-white"
                    xmlns="http://www.w3.org/2000/svg"
                    fill="none"
                    viewBox="0 0 24 24"
                  >
                    <circle
                      className="opacity-25"
                      cx="12"
                      cy="12"
                      r="10"
                      stroke="currentColor"
                      strokeWidth="4"
                    ></circle>
                    <path
                      className="opacity-75"
                      fill="currentColor"
                      d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                    ></path>
                  </svg>
                  Getting Location...
                </>
              ) : (
                "Use Current Location"
              )}
            </button>
          </div>
        </form>

        <div className="mt-6">
          <h3 className="text-sm font-medium text-slate-300 mb-2">
            Or select a coastal location:
          </h3>
          <div className="grid grid-cols-3 gap-2">
            {exampleLocations.map((loc) => (
              <button
                key={loc.name}
                onClick={() => {
                  setLatitude(loc.lat.toString());
                  setLongitude(loc.lon.toString());
                }}
                className="bg-slate-700 hover:bg-slate-600 py-2 px-2 rounded text-sm text-cyan-300 transition-colors border border-slate-600"
                title={`${loc.lat.toFixed(4)}, ${loc.lon.toFixed(4)}`}
              >
                {loc.name}
              </button>
            ))}
          </div>
        </div>
      </div>
    );
  };

  const ErrorDisplay = ({ error, onManualLocationClick }) => {
    const errorMessage =
      typeof error === "string" ? error : error.message || "Unknown error";
    const errorLocation = typeof error === "object" ? error.location : null;

    const isLocationError =
      errorMessage.toLowerCase().includes("no tide data") ||
      errorMessage.toLowerCase().includes("no location found") ||
      errorMessage.toLowerCase().includes("location has no tide data");

    const storedLoc = localStorage.getItem("lastLocation");
    let currentLat = 0,
      currentLon = 0;

    if (errorLocation) {
      currentLat = errorLocation.lat;
      currentLon = errorLocation.lon;
    } else if (storedLoc) {
      try {
        const parsedLoc = JSON.parse(storedLoc);
        currentLat = parsedLoc.lat;
        currentLon = parsedLoc.lon;
      } catch (e) {
        console.error("Error parsing stored location", e);
      }
    }

    const isIndiaLocation =
      (currentLat > 5 &&
        currentLat < 35 &&
        currentLon > 65 &&
        currentLon < 90) ||
      errorMessage.toLowerCase().includes("gujarat") ||
      errorMessage.toLowerCase().includes("mumbai") ||
      errorMessage.toLowerCase().includes("goa") ||
      errorMessage.toLowerCase().includes("india");

    return (
      <div className="min-h-screen bg-gradient-to-b from-slate-900 to-slate-800 text-white flex items-center justify-center p-4">
        <div
          className={`${
            isLocationError ? "bg-amber-900/30" : "bg-red-900/30"
          } backdrop-blur-sm max-w-md w-full rounded-xl shadow-xl p-6 border ${
            isLocationError ? "border-amber-800/50" : "border-red-800/50"
          }`}
        >
          <div className="flex items-center mb-4">
            <div className="text-3xl mr-3">{isLocationError ? "🌊" : "⚠️"}</div>
            <h2
              className={`text-xl font-bold ${
                isLocationError ? "text-amber-400" : "text-red-400"
              }`}
            >
              {isLocationError ? "Location Issue" : "Error"}
            </h2>
          </div>
          <p className="text-slate-300 mb-4">{errorMessage}</p>

          {isLocationError && (
            <div className="mb-6 mt-2 bg-slate-800/50 p-3 rounded-lg">
              <h3 className="text-sm font-semibold text-cyan-400 mb-2">
                Suggested Locations
              </h3>
              <p className="text-xs text-slate-400 mb-2">
                Try these coastal cities with reliable tide data:
              </p>
              <div className="grid grid-cols-2 gap-2">
                {isIndiaLocation ? (
                  <>
                    <button
                      onClick={() =>
                        (window.location.href = "/?lat=19.0760&lon=72.8777")
                      }
                      className="text-xs text-cyan-300 hover:underline text-left"
                    >
                      • Mumbai
                    </button>
                    <button
                      onClick={() =>
                        (window.location.href = "/?lat=15.2993&lon=73.9196")
                      }
                      className="text-xs text-cyan-300 hover:underline text-left"
                    >
                      • Goa
                    </button>
                    <button
                      onClick={() =>
                        (window.location.href = "/?lat=13.0827&lon=80.2707")
                      }
                      className="text-xs text-cyan-300 hover:underline text-left"
                    >
                      • Chennai
                    </button>
                    <button
                      onClick={() =>
                        (window.location.href = "/?lat=9.9312&lon=76.2673")
                      }
                      className="text-xs text-cyan-300 hover:underline text-left"
                    >
                      • Kochi
                    </button>
                  </>
                ) : (
                  <>
                    <button
                      onClick={() =>
                        (window.location.href = "/?lat=25.7907&lon=-80.13")
                      }
                      className="text-xs text-cyan-300 hover:underline text-left"
                    >
                      • Miami Beach
                    </button>
                    <button
                      onClick={() =>
                        (window.location.href = "/?lat=37.7749&lon=-122.4194")
                      }
                      className="text-xs text-cyan-300 hover:underline text-left"
                    >
                      • San Francisco
                    </button>
                    <button
                      onClick={() =>
                        (window.location.href = "/?lat=-33.8688&lon=151.2093")
                      }
                      className="text-xs text-cyan-300 hover:underline text-left"
                    >
                      • Sydney
                    </button>
                    <button
                      onClick={() =>
                        (window.location.href = "/?lat=38.7223&lon=-9.1393")
                      }
                      className="text-xs text-cyan-300 hover:underline text-left"
                    >
                      • Lisbon
                    </button>
                  </>
                )}
              </div>
            </div>
          )}

          <div className="flex flex-col space-y-3">
            <button
              onClick={onManualLocationClick}
              className="w-full bg-cyan-600 hover:bg-cyan-700 transition-colors py-2 px-4 rounded-lg text-white font-medium"
            >
              Enter Location Manually
            </button>
            {isLocationError ? (
              <button
                onClick={() =>
                  (window.location.href = `/?lat=${
                    isIndiaLocation
                      ? "19.0760&lon=72.8777"
                      : "25.7907&lon=-80.13"
                  }`)
                }
                className="w-full bg-blue-600 hover:bg-blue-700 transition-colors py-2 px-4 rounded-lg text-white font-medium"
              >
                Try {isIndiaLocation ? "Mumbai" : "Miami Beach"} Instead
              </button>
            ) : (
              <button
                onClick={() => window.location.reload()}
                className="w-full bg-slate-700 hover:bg-slate-600 transition-colors py-2 px-4 rounded-lg text-white font-medium"
              >
                Try Again
              </button>
            )}
          </div>
        </div>
      </div>
    );
  };

  const LoadingScreen = ({ progress, onManualLocationClick }) => (
    <div className="min-h-screen bg-gradient-to-b from-slate-900 to-slate-800 text-white flex flex-col items-center justify-center p-4">
      <div className="mb-8">
        <div className="text-5xl mb-2 animate-bounce">🌊</div>
        <h1 className="text-3xl font-bold text-cyan-300 text-center">
          Tides Information
        </h1>
      </div>

      {progress > 0 && (
        <>
          <div className="w-64 bg-slate-700 rounded-full h-2.5 mb-4">
            <div
              className="h-2.5 rounded-full bg-gradient-to-r from-cyan-500 to-blue-500 transition-all duration-500 ease-out"
              style={{ width: `${progress}%` }}
            ></div>
          </div>

          <div className="text-slate-400 text-sm mb-8">
            {progress < 33 && "Locating your position..."}
            {progress >= 33 && progress < 66 && "Fetching tide data..."}
            {progress >= 66 &&
              progress < 100 &&
              "Getting weather conditions..."}
            {progress >= 100 && "Almost ready..."}
          </div>
        </>
      )}

      {progress === 0 && (
        <button
          onClick={onManualLocationClick}
          className="mt-4 bg-slate-700 hover:bg-slate-600 transition-colors py-2 px-4 rounded-lg text-cyan-300 font-medium border border-slate-600"
        >
          Enter Location Manually
        </button>
      )}
    </div>
  );

  const handleManualLocationSubmit = (manualLocation) => {
    setLocation(manualLocation);
    localStorage.setItem("lastLocation", JSON.stringify(manualLocation));
    setLoadingProgress(33);
    setShowManualLocationInput(false);
  };

  if (showManualLocationInput) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-slate-900 to-slate-800 text-white flex items-center justify-center p-4">
        <ManualLocationInput
          onSubmit={handleManualLocationSubmit}
          onCancel={() => {
            if (location) {
              setShowManualLocationInput(false);
            } else {
              window.location.reload();
            }
          }}
        />
      </div>
    );
  }

  if (error) {
    return (
      <ErrorDisplay
        error={error}
        onManualLocationClick={() => setShowManualLocationInput(true)}
      />
    );
  }

  if (loading || !location || !tideData) {
    return (
      <LoadingScreen
        progress={loadingProgress}
        onManualLocationClick={() => setShowManualLocationInput(true)}
      />
    );
  }

  const coastName = tideData.coastName || "Unknown Coast";
  const coastLocation = `${location.lat.toFixed(4)}, ${location.lon.toFixed(
    4
  )}`;
  const timezone = tideData.timezone || "local";
  const nextHighTide = tideData.highlow?.find((e) => e.type === "High");
  const nextLowTide = tideData.highlow?.find((e) => e.type === "Low");

  let chartData = [];
  if (tideData.tides && Array.isArray(tideData.tides)) {
    chartData = tideData.tides.filter(
      (item) =>
        item &&
        typeof item.height === "number" &&
        item.time &&
        !isNaN(new Date(item.time).getTime())
    );
  }

  if (chartData.length === 0 && location) {
    console.warn(
      "No valid tide chart data found - this may be a location without tide data available"
    );
  }

  console.log("App.jsx - Chart data preparation:", {
    hasTideData: !!tideData,
    tidesArrayExists: !!tideData?.tides,
    originalLength: tideData?.tides?.length || 0,
    filteredChartDataLength: chartData.length,
    sampleChartData: chartData.slice(0, 2),
    location: location ? `${location.lat}, ${location.lon}` : "none",
  });

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-900 to-slate-800 text-white">
      {/* Header */}
      <header className="bg-slate-900/70 backdrop-blur-sm sticky top-0 z-50 border-b border-slate-700/50">
        <div className="max-w-4xl mx-auto p-4 flex justify-between items-center">
          <div className="flex flex-col items-start">
            <div className="flex items-center">
              <span className="text-2xl mr-2">🌊</span>
              <h1 className="text-xl font-bold text-cyan-300">
                Tides Information
              </h1>
            </div>
            <div className="text-xs text-slate-400 ml-8">
              📍 {coastLocation}
            </div>
          </div>

          <div className="flex space-x-2">
            <button
              onClick={() => setShowManualLocationInput(true)}
              className="text-sm bg-slate-800 hover:bg-slate-700 transition-colors py-1 px-3 rounded-full text-cyan-300 border border-cyan-800/50"
            >
              Change Location
            </button>
            <button
              onClick={() => window.location.reload()}
              className="text-sm bg-slate-800 hover:bg-slate-700 transition-colors py-1 px-3 rounded-full text-cyan-300 border border-cyan-800/50"
            >
              Refresh
            </button>
          </div>
        </div>
      </header>

      {/* Main content */}
      <main className="max-w-4xl mx-auto p-4 pt-6 pb-20">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div>
            <DebugRender componentName="TideProbability">
              <TideProbability tideData={tideData} />
            </DebugRender>

            <DebugRender componentName="TideInfo">
              <TideInfo
                coastName={coastName}
                coastLocation={coastLocation}
                nextHighTide={nextHighTide}
                nextLowTide={nextLowTide}
                timezone={timezone}
              />
            </DebugRender>

            <DebugRender componentName="BestTimeIndicator">
              <BestTimeIndicator
                nextHighTide={nextHighTide}
                weather={
                  weather && weather.main && weather.wind ? weather : null
                }
              />
            </DebugRender>
          </div>

          <div>
            <DebugRender componentName="TideChart">
              <TideChart tideData={chartData} />
            </DebugRender>

            <DebugRender componentName="MapView">
              <MapView
                lat={location.lat}
                lon={location.lon}
                coastName={coastName}
              />
            </DebugRender>

            <DebugRender componentName="WeatherInfo">
              <WeatherInfo lat={location.lat} lon={location.lon} />
            </DebugRender>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="bg-slate-900/70 backdrop-blur-sm border-t border-slate-700/50 py-4 px-4">
        <div className="max-w-4xl mx-auto text-center text-slate-400 text-sm">
          <p>© {new Date().getFullYear()} Tides Information App</p>
          <p className="text-xs mt-1">
            Powered by WorldTides API and OpenWeather API
          </p>
        </div>
      </footer>
    </div>
  );
};

export default App;
