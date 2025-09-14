import React, { useEffect, useState } from "react";
import axios from "axios";

const OPENWEATHER_API_KEY = "8627eafbf5e0766b9c4fdc7162ea1124";

const getWeatherIcon = (iconCode, isDay) => {
  const iconMap = {
    "01": isDay ? "☀️" : "🌙",
    "02": isDay ? "⛅" : "☁️",
    "03": "☁️",
    "04": "☁️",
    "09": "🌧️",
    10: "🌦️",
    11: "⛈️",
    13: "❄️",
    50: "🌫️",
  };

  const baseCode = iconCode.substring(0, 2);
  return iconMap[baseCode] || "🌡️";
};

const getWeatherColorScheme = (condition) => {
  const conditionLower = condition.toLowerCase();
  if (conditionLower.includes("clear") || conditionLower.includes("sun")) {
    return "from-blue-800 to-cyan-700";
  } else if (conditionLower.includes("cloud")) {
    return "from-slate-700 to-slate-800";
  } else if (
    conditionLower.includes("rain") ||
    conditionLower.includes("drizzle")
  ) {
    return "from-blue-900 to-slate-800";
  } else if (conditionLower.includes("thunder")) {
    return "from-indigo-900 to-slate-900";
  } else if (conditionLower.includes("snow")) {
    return "from-slate-500 to-slate-700";
  } else if (
    conditionLower.includes("fog") ||
    conditionLower.includes("mist")
  ) {
    return "from-slate-600 to-slate-800";
  }
  return "from-slate-800 to-slate-900";
};

const WeatherInfo = ({ lat, lon }) => {
  const [weather, setWeather] = useState(null);
  const [error, setError] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (!lat || !lon) return;

    setIsLoading(true);
    const fetchWeather = async () => {
      try {
        const url = `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&units=metric&appid=${OPENWEATHER_API_KEY}`;
        const response = await axios.get(url);
        setWeather(response.data);
        setError(null);
      } catch (err) {
        console.error("Weather fetch error:", err);
        setError("Failed to fetch weather data");
      } finally {
        setIsLoading(false);
      }
    };

    fetchWeather();
  }, [lat, lon]);

  if (error) {
    return (
      <div className="bg-gradient-to-r from-slate-800 to-slate-900 rounded-xl shadow-xl p-6 mb-6">
        <div className="flex items-center space-x-3">
          <div className="text-2xl">⚠️</div>
          <div>
            <h3 className="text-xl font-bold text-amber-400 mb-1">
              Weather Error
            </h3>
            <p className="text-slate-300">{error}</p>
          </div>
        </div>
      </div>
    );
  }

  if (isLoading || !weather) {
    return (
      <div className="bg-gradient-to-r from-slate-800 to-slate-900 rounded-xl shadow-xl p-6 mb-6">
        <div className="flex flex-col items-center justify-center py-4">
          <div className="animate-pulse flex space-x-3 items-center mb-3">
            <div className="h-10 w-10 rounded-full bg-slate-700"></div>
            <div className="h-4 w-20 bg-slate-700 rounded"></div>
          </div>
          <div className="h-4 w-full bg-slate-700 rounded mb-2"></div>
          <div className="h-4 w-full bg-slate-700 rounded"></div>
        </div>
      </div>
    );
  }

  const {
    main: { temp, feels_like, humidity, pressure },
    weather: [{ main: weatherMain, description, icon }],
    wind: { speed, deg },
    clouds: { all: cloudiness },
    visibility,
    sys: { sunrise, sunset },
  } = weather;

  const now = Date.now() / 1000;
  const isDay = now > sunrise && now < sunset;

  const weatherIcon = getWeatherIcon(icon, isDay);

  const colorScheme = getWeatherColorScheme(weatherMain);

  const formatTime = (timestamp) => {
    return new Date(timestamp * 1000).toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const windDirection = (deg) => {
    const directions = ["N", "NE", "E", "SE", "S", "SW", "W", "NW", "N"];
    return directions[Math.round(deg / 45)];
  };

  return (
    <div
      className={`bg-gradient-to-r ${colorScheme} rounded-xl shadow-xl p-6 mb-6 relative overflow-hidden`}
    >
      <div className="absolute inset-0 opacity-10">
        {weatherMain.toLowerCase().includes("rain") && (
          <div className="absolute inset-0 rain-animation"></div>
        )}
        {weatherMain.toLowerCase().includes("cloud") &&
          !weatherMain.toLowerCase().includes("rain") && (
            <div className="absolute inset-0 clouds-animation"></div>
          )}
      </div>

      <div className="relative">
        <div className="flex justify-between items-start mb-6">
          <h2 className="text-2xl font-bold text-cyan-300">
            Weather Conditions
          </h2>
          <div className="text-3xl">{weatherIcon}</div>
        </div>

        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6">
          <div className="flex flex-col mb-4 md:mb-0">
            <div className="text-4xl font-bold text-white">
              {Math.round(temp)}°C
            </div>
            <div className="text-slate-300 capitalize">{description}</div>
            <div className="text-slate-400 text-sm">
              Feels like {Math.round(feels_like)}°C
            </div>
          </div>

          <div className="grid grid-cols-2 gap-x-6 gap-y-2">
            <div className="flex items-center">
              <div className="text-slate-400 mr-2">💨</div>
              <div>
                <div className="text-white">{speed} m/s</div>
                <div className="text-slate-400 text-xs">
                  Wind ({windDirection(deg)})
                </div>
              </div>
            </div>

            <div className="flex items-center">
              <div className="text-slate-400 mr-2">💧</div>
              <div>
                <div className="text-white">{humidity}%</div>
                <div className="text-slate-400 text-xs">Humidity</div>
              </div>
            </div>

            <div className="flex items-center">
              <div className="text-slate-400 mr-2">🌥️</div>
              <div>
                <div className="text-white">{cloudiness}%</div>
                <div className="text-slate-400 text-xs">Cloud Cover</div>
              </div>
            </div>

            <div className="flex items-center">
              <div className="text-slate-400 mr-2">👁️</div>
              <div>
                <div className="text-white">
                  {(visibility / 1000).toFixed(1)} km
                </div>
                <div className="text-slate-400 text-xs">Visibility</div>
              </div>
            </div>
          </div>
        </div>

        {/* Sunrise/Sunset */}
        <div className="bg-slate-800/50 backdrop-blur-sm rounded-lg p-4 border border-slate-700/50">
          <div className="flex justify-between">
            <div className="flex items-center">
              <div className="text-yellow-400 mr-2">🌅</div>
              <div>
                <div className="text-sm text-slate-400">Sunrise</div>
                <div className="text-white">{formatTime(sunrise)}</div>
              </div>
            </div>

            <div className="flex items-center">
              <div className="text-amber-500 mr-2">🌇</div>
              <div>
                <div className="text-sm text-slate-400">Sunset</div>
                <div className="text-white">{formatTime(sunset)}</div>
              </div>
            </div>

            <div className="flex items-center">
              <div className="text-slate-400 mr-2">🧭</div>
              <div>
                <div className="text-sm text-slate-400">Pressure</div>
                <div className="text-white">{pressure} hPa</div>
              </div>
            </div>
          </div>
        </div>

        <style jsx>{`
          /* Add CSS animations for rain/cloud effects here if needed */
        `}</style>
      </div>
    </div>
  );
};

export default WeatherInfo;
