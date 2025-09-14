import React, { useMemo } from "react";

// TideProbability component shows information about how accurate
// the tide data is based on how far the user is from the actual tide station
const TideProbability = ({ tideData }) => {
  // Calculate distance between request coordinates and response coordinates
  const distanceInfo = useMemo(() => {
    if (!tideData || !tideData.requestLat || !tideData.responseLat) {
      return { distance: null, accuracy: "unknown" };
    }

    // Haversine formula to calculate distance between two coordinates
    const haversine = (lat1, lon1, lat2, lon2) => {
      // Convert latitude and longitude from degrees to radians
      const toRad = (value) => (value * Math.PI) / 180;
      const dLat = toRad(lat2 - lat1);
      const dLon = toRad(lon2 - lon1);

      const a =
        Math.sin(dLat / 2) * Math.sin(dLat / 2) +
        Math.cos(toRad(lat1)) *
          Math.cos(toRad(lat2)) *
          Math.sin(dLon / 2) *
          Math.sin(dLon / 2);

      const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
      const radius = 6371; // Earth's radius in km
      return radius * c;
    };

    const distance = haversine(
      tideData.requestLat,
      tideData.requestLon,
      tideData.responseLat,
      tideData.responseLon
    );

    // Determine accuracy based on distance
    let accuracy;
    if (distance < 5) {
      accuracy = "excellent";
    } else if (distance < 20) {
      accuracy = "good";
    } else if (distance < 50) {
      accuracy = "moderate";
    } else if (distance < 100) {
      accuracy = "fair";
    } else {
      accuracy = "low";
    }

    return { distance, accuracy };
  }, [tideData]);

  // No tide data, don't render
  if (!tideData || !distanceInfo.distance) {
    return null;
  }

  // Get color based on accuracy
  const getAccuracyColor = (accuracy) => {
    switch (accuracy) {
      case "excellent":
        return "bg-emerald-500";
      case "good":
        return "bg-green-500";
      case "moderate":
        return "bg-yellow-500";
      case "fair":
        return "bg-orange-500";
      case "low":
        return "bg-red-500";
      default:
        return "bg-slate-500";
    }
  };

  // Calculate accuracy percentage
  const getAccuracyPercentage = (accuracy) => {
    switch (accuracy) {
      case "excellent":
        return 95;
      case "good":
        return 80;
      case "moderate":
        return 60;
      case "fair":
        return 40;
      case "low":
        return 20;
      default:
        return 0;
    }
  };

  const accuracyColor = getAccuracyColor(distanceInfo.accuracy);
  const accuracyPercentage = getAccuracyPercentage(distanceInfo.accuracy);

  return (
    <div className="bg-gradient-to-r from-slate-800 to-slate-900 rounded-xl shadow-xl p-6 mb-6 border border-slate-700/50">
      <h2 className="text-xl font-bold text-cyan-300 mb-4 flex items-center">
        <span className="mr-2">📊</span> Tide Data Accuracy
      </h2>

      <div className="mb-4">
        <div className="flex justify-between mb-1">
          <div className="text-slate-300">
            Accuracy:{" "}
            <span className="font-semibold capitalize text-white">
              {distanceInfo.accuracy}
            </span>
          </div>
          <div className="text-slate-300">{accuracyPercentage}%</div>
        </div>
        <div className="w-full bg-slate-700 rounded-full h-2.5">
          <div
            className={`h-2.5 rounded-full ${accuracyColor} transition-all duration-500`}
            style={{ width: `${accuracyPercentage}%` }}
          ></div>
        </div>
      </div>

      <div className="text-slate-400 text-sm space-y-2">
        <p>
          <span className="text-slate-300">Distance to tide station:</span>{" "}
          <span className="font-semibold text-white">
            {distanceInfo.distance.toFixed(1)} km
          </span>
        </p>
        <p>
          <span className="text-slate-300">Station:</span>{" "}
          <span className="font-semibold text-white">{tideData.coastName}</span>
        </p>
        <p>
          <span className="text-slate-300">Your location:</span>{" "}
          <span className="font-semibold text-white">
            {tideData.requestLat.toFixed(4)}, {tideData.requestLon.toFixed(4)}
          </span>
        </p>
        <p>
          <span className="text-slate-300">Station location:</span>{" "}
          <span className="font-semibold text-white">
            {tideData.responseLat.toFixed(4)}, {tideData.responseLon.toFixed(4)}
          </span>
        </p>
      </div>

      {distanceInfo.accuracy === "fair" || distanceInfo.accuracy === "low" ? (
        <div className="mt-4 bg-amber-900/30 border border-amber-700/30 p-3 rounded-lg">
          <p className="text-amber-300 text-sm">
            ⚠️ The tide station is quite far from your location. The tide times
            and heights may vary significantly from actual conditions at your
            exact location.
          </p>
        </div>
      ) : null}
    </div>
  );
};

export default TideProbability;
