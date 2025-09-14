import React from "react";

// Enhanced logic: Best time for swimming/fishing with more detailed assessment
function getBestTimeAnalysis(nextHighTide, weather) {
  if (!nextHighTide || !weather) return null;

  const highTideTime = new Date(nextHighTide.time);
  const now = new Date();

  // Calculate hours until high tide
  const hoursDiff = (highTideTime - now) / (1000 * 60 * 60);
  const isNearHighTide = Math.abs(hoursDiff) <= 1;
  const isApproachingHighTide = hoursDiff > 0 && hoursDiff <= 3;

  // Weather factors
  const temp = weather.main.temp;
  const wind = weather.wind.speed;
  const weatherMain = weather.weather?.[0]?.main?.toLowerCase() || "";

  // Water activity conditions
  const idealTemp = temp >= 22 && temp <= 28;
  const okTemp = temp >= 18 && temp <= 30;
  const lowWind = wind < 5;
  const moderateWind = wind < 10;
  const sunnyOrClear =
    weatherMain.includes("clear") || weatherMain.includes("sun");
  const rainy = weatherMain.includes("rain") || weatherMain.includes("storm");

  // Activity ratings (0-100)
  let swimmingRating = 0;
  let fishingRating = 0;
  let surfingRating = 0;

  // Swimming rating calculation
  if (idealTemp) swimmingRating += 40;
  else if (okTemp) swimmingRating += 20;

  if (lowWind) swimmingRating += 30;
  else if (moderateWind) swimmingRating += 15;

  if (sunnyOrClear) swimmingRating += 20;
  if (isNearHighTide) swimmingRating += 10;
  if (rainy) swimmingRating -= 30;

  // Fishing rating calculation
  if (isNearHighTide || isApproachingHighTide) fishingRating += 40;
  if (lowWind) fishingRating += 30;
  else if (moderateWind) fishingRating += 20;
  if (!sunnyOrClear) fishingRating += 15; // Overcast can be good for fishing
  if (okTemp) fishingRating += 15;

  // Surfing rating calculation
  if (Math.abs(hoursDiff) > 1 && Math.abs(hoursDiff) < 3) surfingRating += 40; // Medium tide is best
  if (wind >= 5 && wind <= 15) surfingRating += 35;
  if (wind > 15) surfingRating += 20;

  // Cap ratings at 100
  swimmingRating = Math.min(100, Math.max(0, swimmingRating));
  fishingRating = Math.min(100, Math.max(0, fishingRating));
  surfingRating = Math.min(100, Math.max(0, surfingRating));

  // Determine the best activity based on ratings
  const ratings = {
    swimming: swimmingRating,
    fishing: fishingRating,
    surfing: surfingRating,
  };

  const bestActivity = Object.entries(ratings).sort((a, b) => b[1] - a[1])[0];

  // Generate recommendations and messages
  let recommendation, message, status;

  if (bestActivity[1] >= 75) {
    status = "excellent";
    recommendation = bestActivity[0];
    message = `Excellent conditions for ${bestActivity[0]} right now!`;
  } else if (bestActivity[1] >= 50) {
    status = "good";
    recommendation = bestActivity[0];
    message = `Good conditions for ${bestActivity[0]}, but not perfect.`;
  } else {
    status = "poor";
    recommendation = null;
    message = "Conditions aren't ideal for water activities right now.";
  }

  return {
    ratings,
    bestActivity: bestActivity[0],
    recommendation,
    message,
    status,
    timeToHighTide: hoursDiff,
    weatherCondition: weather.weather?.[0]?.main || "Unknown",
    temperature: temp,
    windSpeed: wind,
  };
}

const BestTimeIndicator = ({ nextHighTide, weather }) => {
  const analysis = getBestTimeAnalysis(nextHighTide, weather);

  if (!analysis) {
    return (
      <div className="bg-gradient-to-r from-slate-800 to-slate-900 rounded-xl shadow-xl p-6 mb-6">
        <div className="flex flex-col items-center">
          <div className="text-2xl mb-2">🌊</div>
          <h3 className="text-xl font-bold text-cyan-300 mb-2">
            Activity Recommendations
          </h3>
          <p className="text-slate-300 text-center">
            Waiting for tide and weather data to provide recommendations...
          </p>
        </div>
      </div>
    );
  }

  const {
    ratings,
    bestActivity,
    status,
    message,
    weatherCondition,
    temperature,
    windSpeed,
  } = analysis;

  // Visual elements based on status
  const statusColors = {
    excellent: "from-emerald-600 to-teal-700 text-emerald-300",
    good: "from-blue-600 to-indigo-700 text-blue-300",
    poor: "from-amber-600 to-orange-700 text-amber-300",
  };

  const activityIcons = {
    swimming: "🏊‍♂️",
    fishing: "🎣",
    surfing: "�‍♂️",
  };

  // Weather icon based on condition
  let weatherIcon = "⛅";
  const weatherConditionLower = weatherCondition.toLowerCase();
  if (
    weatherConditionLower.includes("clear") ||
    weatherConditionLower.includes("sun")
  )
    weatherIcon = "☀️";
  if (weatherConditionLower.includes("cloud")) weatherIcon = "☁️";
  if (weatherConditionLower.includes("rain")) weatherIcon = "🌧️";
  if (weatherConditionLower.includes("snow")) weatherIcon = "❄️";
  if (weatherConditionLower.includes("storm")) weatherIcon = "⛈️";

  return (
    <div className="bg-gradient-to-r from-slate-800 to-slate-900 rounded-xl shadow-xl p-6 mb-6 relative overflow-hidden">
      {/* Background decorative wave */}
      <div
        className={`absolute bottom-0 left-0 right-0 h-1/2 opacity-10 bg-gradient-to-t ${statusColors[status]}`}
      ></div>

      <div className="relative">
        <div className="flex justify-between items-start">
          <h3 className="text-xl font-bold text-cyan-300 mb-4">
            Activity Recommendations
          </h3>
          <div className="text-2xl">{activityIcons[bestActivity]}</div>
        </div>

        <div className="mb-5">
          <p
            className={`font-medium text-lg ${
              status === "excellent"
                ? "text-emerald-400"
                : status === "good"
                ? "text-blue-400"
                : "text-amber-400"
            }`}
          >
            {message}
          </p>
        </div>

        {/* Activity ratings */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-5">
          {Object.entries(ratings).map(([activity, rating]) => (
            <div
              key={activity}
              className="bg-slate-700/30 backdrop-blur-sm rounded-lg p-3 border border-slate-700/50"
            >
              <div className="flex items-center justify-between mb-2">
                <div className="text-slate-300 capitalize">{activity}</div>
                <div className="text-lg">{activityIcons[activity]}</div>
              </div>
              <div className="w-full bg-slate-700/50 rounded-full h-2.5">
                <div
                  className={`h-2.5 rounded-full ${
                    rating >= 75
                      ? "bg-gradient-to-r from-emerald-500 to-teal-500"
                      : rating >= 50
                      ? "bg-gradient-to-r from-blue-500 to-cyan-500"
                      : "bg-gradient-to-r from-amber-500 to-orange-500"
                  }`}
                  style={{ width: `${rating}%` }}
                ></div>
              </div>
              <div className="text-right mt-1 text-sm font-medium text-slate-300">
                {rating}%
              </div>
            </div>
          ))}
        </div>

        {/* Current conditions */}
        <div className="bg-slate-700/30 backdrop-blur-sm rounded-lg p-4 border border-slate-700/50">
          <div className="text-sm text-slate-300 uppercase tracking-wider mb-2">
            Current Conditions
          </div>
          <div className="flex flex-wrap gap-3">
            <div className="bg-slate-800/50 px-3 py-1.5 rounded-lg flex items-center">
              {weatherIcon}{" "}
              <span className="ml-2 text-white">{weatherCondition}</span>
            </div>
            <div className="bg-slate-800/50 px-3 py-1.5 rounded-lg flex items-center">
              🌡️{" "}
              <span className="ml-2 text-white">
                {temperature.toFixed(1)}°C
              </span>
            </div>
            <div className="bg-slate-800/50 px-3 py-1.5 rounded-lg flex items-center">
              💨{" "}
              <span className="ml-2 text-white">
                {windSpeed.toFixed(1)} m/s
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default BestTimeIndicator;
