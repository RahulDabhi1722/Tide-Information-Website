import React, { useState, useEffect } from "react";
import {
  formatLocalTime,
  formatCountdown,
  getCountdown,
} from "../utils/timeHelpers";

const TideInfo = ({
  coastName,
  coastLocation,
  nextHighTide,
  nextLowTide,
  timezone,
}) => {
  const now = new Date().toISOString();
  const [currentTime, setCurrentTime] = useState(now);
  const [liveCountdown, setLiveCountdown] = useState(null);

  const nextEvent =
    nextHighTide && nextLowTide
      ? nextHighTide.time < nextLowTide.time
        ? nextHighTide
        : nextLowTide
      : nextHighTide || nextLowTide || null;

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date().toISOString());
      if (nextEvent) {
        setLiveCountdown(getCountdown(nextEvent.time));
      }
    }, 1000);

    return () => clearInterval(timer);
  }, [nextEvent]);

  useEffect(() => {
    if (nextEvent) {
      setLiveCountdown(getCountdown(nextEvent.time));
    }
  }, [nextEvent]);

  const isHighTideNext =
    nextHighTide && nextLowTide
      ? nextHighTide.time < nextLowTide.time
      : Boolean(nextHighTide);

  return (
    <div className="bg-gradient-to-r from-slate-800 to-slate-900 rounded-xl shadow-xl p-6 mb-6 relative overflow-hidden">
      <div className="absolute -bottom-2 left-0 right-0 h-32 opacity-10">
        <svg
          viewBox="0 0 1200 120"
          preserveAspectRatio="none"
          className="w-full h-full"
        >
          <path
            d="M0,0V46.29c47.79,22.2,103.59,32.17,158,28,70.36-5.37,136.33-33.31,206.8-37.5C438.64,32.43,512.34,53.67,583,72.05c69.27,18,138.3,24.88,209.4,13.08,36.15-6,69.85-17.84,104.45-29.34C989.49,25,1113-14.29,1200,52.47V0Z"
            className="fill-cyan-500"
          ></path>
          <path
            d="M0,0V15.81C13,36.92,27.64,56.86,47.69,72.05,99.41,111.27,165,111,224.58,91.58c31.15-10.15,60.09-26.07,89.67-39.8,40.92-19,84.73-46,130.83-49.67,36.26-2.85,70.9,9.42,98.6,31.56,31.77,25.39,62.32,62,103.63,73,40.44,10.79,81.35-6.69,119.13-24.28s75.16-39,116.92-43.05c59.73-5.85,113.28,22.88,168.9,38.84,30.2,8.66,59,6.17,87.09-7.5,22.43-10.89,48-26.93,60.65-49.24V0Z"
            className="fill-cyan-700 opacity-50"
          ></path>
        </svg>
      </div>

      <div className="relative">
        <h2 className="text-3xl font-bold mb-6 text-cyan-300 flex items-center">
          <span className="text-4xl mr-3" role="img" aria-label="coast">
            🏝️
          </span>
          {coastName || "Coastal Information"}
        </h2>

        <div className="space-y-5">
          <div className="bg-slate-700/30 backdrop-blur-sm rounded-lg p-4 border border-slate-700/50">
            <div className="text-slate-300 mb-1 text-sm uppercase tracking-wider">
              Location
            </div>
            <div className="text-lg font-semibold text-white">
              {coastLocation}
            </div>
          </div>

          <div className="bg-slate-700/30 backdrop-blur-sm rounded-lg p-4 border border-slate-700/50">
            <div className="text-slate-300 mb-1 text-sm uppercase tracking-wider">
              Current Time
            </div>
            <div className="text-lg font-mono text-white">
              {formatLocalTime(currentTime, timezone)}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div
              className={`rounded-lg p-4 border transition-all duration-500 ${
                isHighTideNext
                  ? "bg-cyan-900/40 border-cyan-500/50 shadow-lg shadow-cyan-500/10"
                  : "bg-slate-700/30 border-slate-700/50"
              }`}
            >
              <div className="flex items-center justify-between">
                <div className="text-sm text-slate-300 uppercase tracking-wider">
                  Next High Tide
                </div>
                <div className="text-xl text-cyan-300">🌊</div>
              </div>

              {nextHighTide ? (
                <div className="mt-2">
                  <div className="text-lg font-semibold text-white">
                    {formatLocalTime(nextHighTide.time, timezone)}
                  </div>
                  <div className="text-sm text-slate-300 mt-1">
                    Height:{" "}
                    <span className="text-cyan-400 font-medium">
                      {nextHighTide.height.toFixed(2)}m
                    </span>
                  </div>
                </div>
              ) : (
                <div className="text-red-400 mt-2">
                  No high tide data available
                </div>
              )}
            </div>

            <div
              className={`rounded-lg p-4 border transition-all duration-500 ${
                !isHighTideNext
                  ? "bg-cyan-900/40 border-cyan-500/50 shadow-lg shadow-cyan-500/10"
                  : "bg-slate-700/30 border-slate-700/50"
              }`}
            >
              <div className="flex items-center justify-between">
                <div className="text-sm text-slate-300 uppercase tracking-wider">
                  Next Low Tide
                </div>
                <div className="text-xl text-cyan-300">🌊</div>
              </div>

              {nextLowTide ? (
                <div className="mt-2">
                  <div className="text-lg font-semibold text-white">
                    {formatLocalTime(nextLowTide.time, timezone)}
                  </div>
                  <div className="text-sm text-slate-300 mt-1">
                    Height:{" "}
                    <span className="text-cyan-400 font-medium">
                      {nextLowTide.height.toFixed(2)}m
                    </span>
                  </div>
                </div>
              ) : (
                <div className="text-red-400 mt-2">
                  No low tide data available
                </div>
              )}
            </div>
          </div>

          {liveCountdown && (
            <div className="mt-4 bg-gradient-to-r from-cyan-900/40 to-blue-900/40 rounded-lg p-5 border border-cyan-800/50">
              <div className="text-sm text-slate-300 uppercase tracking-wider mb-2">
                Countdown to Next Tide
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-cyan-300">
                  {formatCountdown(liveCountdown)}
                </div>
                <div className="text-slate-400 mt-1">
                  Until {isHighTideNext ? "high" : "low"} tide
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default TideInfo;
