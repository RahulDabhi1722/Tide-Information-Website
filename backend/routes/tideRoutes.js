const express = require("express");
const router = express.Router();
const { getTideData } = require("../controllers/tideController");
const { tideLimiter } = require("../middleware/rateLimiter");

/**
 * @route   GET /api/tides?lat=xx&lon=yy
 * @desc    Get tide data for a specific location
 * @access  Public
 */
router.get("/", tideLimiter, getTideData);

module.exports = router;
