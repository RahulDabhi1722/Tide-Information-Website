const express = require("express");
const router = express.Router();
const mongoose = require("mongoose");
const axios = require("axios");

/**
 * @route   GET /api/health
 * @desc    Health check endpoint
 * @access  Public
 */
router.get("/", async (req, res) => {
  const components = {
    api: { status: "up" },
    database: { status: process.env.MONGO_URI ? "unknown" : "disabled" },
    worldTidesApi: { status: "unknown" },
  };

  if (process.env.MONGO_URI) {
    components.database.status =
      mongoose.connection.readyState === 1 ? "up" : "down";
  }

  if (!process.env.WORLDTIDES_API_KEY) {
    components.worldTidesApi.status = "misconfigured";
    components.worldTidesApi.message = "API key not configured";
  }

  const overallStatus = Object.values(components).some(
    (c) => c.status === "down"
  )
    ? "degraded"
    : "up";

  res.status(200).json({
    status: overallStatus,
    message:
      overallStatus === "up"
        ? "Service is fully operational"
        : "Service is operating with some components degraded",
    timestamp: new Date().toISOString(),
    version: "1.0.0",
    components: components,
  });
});

module.exports = router;
