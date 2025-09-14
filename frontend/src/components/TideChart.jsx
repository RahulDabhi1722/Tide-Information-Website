import React from "react";
import { Line } from "react-chartjs-2";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler,
  TimeScale,
} from "chart.js";
import "chart.js/auto";

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler,
  TimeScale
);

const TideChart = ({ tideData }) => {
  console.log("TideChart received data:", {
    tideDataType: typeof tideData,
    isArray: Array.isArray(tideData),
    length: tideData?.length,
    sample: tideData?.slice(0, 2),
  });

  if (!tideData || !Array.isArray(tideData) || tideData.length === 0) {
    console.warn("TideChart: No data available or empty array");
    return (
      <div className="bg-gradient-to-r from-slate-800 to-slate-900 rounded-xl shadow-xl p-6 mb-6">
        <h3 className="text-xl font-bold text-center text-blue-300 mb-2">
          Tide Chart
        </h3>
        <div className="h-60 flex flex-col items-center justify-center text-slate-300">
          <p>No tide data available for this location</p>
          <p className="mt-4 text-sm text-slate-400 max-w-md text-center">
            Please try a different coastal location or use one of the
            suggestions below
          </p>
          <div className="mt-4 grid grid-cols-2 gap-x-4 gap-y-2">
            <button
              onClick={() =>
                (window.location.href = "/?lat=25.7907&lon=-80.13")
              }
              className="text-sm bg-cyan-700 hover:bg-cyan-600 px-3 py-1 rounded text-white"
            >
              Miami Beach
            </button>
            <button
              onClick={() =>
                (window.location.href = "/?lat=37.7749&lon=-122.4194")
              }
              className="text-sm bg-cyan-700 hover:bg-cyan-600 px-3 py-1 rounded text-white"
            >
              San Francisco
            </button>
          </div>
          <p className="mt-6 text-xs text-slate-400 max-w-md text-center">
            This could be because:
          </p>
          <ul className="list-disc mt-2 text-sm text-slate-400">
            <li>The location is too far from a known tide station</li>
            <li>There is limited tide data coverage in this area</li>
            <li>The WorldTides API service may be temporarily unavailable</li>
          </ul>
          <p className="mt-4 text-xs text-cyan-400">
            Try a different coastal location
          </p>
        </div>
      </div>
    );
  }

  const validTideData = tideData.filter(
    (item) => item && typeof item.height === "number" && item.time
  );

  if (validTideData.length === 0) {
    console.warn("TideChart: No valid data points found after filtering");
    return (
      <div className="bg-gradient-to-r from-slate-800 to-slate-900 rounded-xl shadow-xl p-6 mb-6">
        <h3 className="text-xl font-bold text-center text-blue-300 mb-2">
          Tide Chart
        </h3>
        <div className="h-60 flex flex-col items-center justify-center text-slate-300">
          <p>Unable to display tide data (invalid format)</p>
          <p className="mt-2 text-sm text-slate-400">
            Data was received but couldn't be processed properly
          </p>
          <button
            onClick={() => window.location.reload()}
            className="mt-4 bg-cyan-700 hover:bg-cyan-600 text-white px-4 py-2 rounded-lg text-sm"
          >
            Refresh Data
          </button>
        </div>
      </div>
    );
  }

  const labels = validTideData.map((event) => event.time);

  const data = {
    labels: labels,
    datasets: [
      {
        label: "Tide Height (m)",
        data: validTideData.map((event) => ({
          x: event.time,
          y: event.height,
        })),
        borderColor: "rgba(56, 189, 248, 1)",
        backgroundColor: (context) => {
          if (!context.chart.ctx) return "rgba(56, 189, 248, 0.6)";
          const ctx = context.chart.ctx;
          const gradient = ctx.createLinearGradient(0, 0, 0, 300);
          gradient.addColorStop(0, "rgba(56, 189, 248, 0.6)");
          gradient.addColorStop(1, "rgba(56, 189, 248, 0.05)");
          return gradient;
        },
        pointBackgroundColor: "rgba(94, 234, 212, 1)",
        pointBorderColor: "#fff",
        pointHoverBackgroundColor: "#fff",
        pointHoverBorderColor: "rgba(56, 189, 248, 1)",
        pointRadius: 4,
        pointHoverRadius: 7,
        tension: 0.4,
        fill: true,
      },
    ],
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    animation: {
      duration: 2000,
      easing: "easeOutQuart",
    },
    plugins: {
      legend: { display: false },
      title: {
        display: true,
        text: "Tide Pattern Today",
        color: "rgba(94, 234, 212, 1)",
        font: { size: 18, weight: "bold" },
      },
      tooltip: {
        backgroundColor: "rgba(15, 23, 42, 0.9)",
        titleColor: "rgba(94, 234, 212, 1)",
        bodyColor: "#fff",
        bodyFont: { size: 14 },
        padding: 12,
        displayColors: false,
        callbacks: {
          title: (tooltipItems) => {
            const time = tooltipItems[0].label;
            return time ? new Date(time).toLocaleTimeString() : "";
          },
          label: (context) => `Height: ${context.raw.toFixed(2)}m`,
        },
      },
    },
    scales: {
      x: {
        grid: {
          color: "rgba(148, 163, 184, 0.1)",
        },
        ticks: {
          color: "rgb(148, 163, 184)",
          callback: function (value, index) {
            const iso = labels[index];
            return iso
              ? new Date(iso).toLocaleTimeString([], {
                  hour: "2-digit",
                  minute: "2-digit",
                })
              : "";
          },
          maxRotation: 45,
          minRotation: 45,
        },
      },
      y: {
        grid: {
          color: "rgba(148, 163, 184, 0.1)",
        },
        ticks: {
          color: "rgb(148, 163, 184)",
          callback: function (value) {
            return `${value}m`;
          },
        },
      },
    },
  };

  try {
    const hasValidLabels = labels && labels.length > 0;
    const hasValidData =
      data.datasets[0].data && data.datasets[0].data.length > 0;

    console.log("TideChart rendering with:", {
      hasValidLabels,
      hasValidData,
      labelsLength: labels.length,
      dataLength: data.datasets[0].data.length,
    });

    if (!hasValidLabels || !hasValidData) {
      throw new Error("Missing valid data for chart");
    }

    const updatedOptions = {
      ...options,

      responsive: true,
      maintainAspectRatio: false,
      normalized: true,
      parsing: false,
    };

    return (
      <div className="bg-gradient-to-r from-slate-800 to-slate-900 rounded-xl shadow-xl p-6 mb-6">
        <h3 className="text-xl font-bold text-center text-blue-300 mb-2">
          Tide Chart
        </h3>
        <div className="h-[300px]">
          <Line data={data} options={updatedOptions} />
        </div>
      </div>
    );
  } catch (error) {
    console.error("Error rendering TideChart:", error);

    return (
      <div className="bg-gradient-to-r from-slate-800 to-slate-900 rounded-xl shadow-xl p-6 mb-6">
        <h3 className="text-xl font-bold text-center text-blue-300 mb-2">
          Tide Chart
        </h3>
        <div className="h-60 flex flex-col items-center justify-center text-slate-300">
          <p>Unable to display chart data</p>
          <p className="text-sm text-slate-400 mt-2">{error.message}</p>
        </div>
      </div>
    );
  }
};

export default TideChart;
