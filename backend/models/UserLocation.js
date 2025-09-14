const mongoose = require("mongoose");

const UserLocationSchema = new mongoose.Schema({
  userId: String,
  coastName: String,
  lat: Number,
  lon: Number,
  lastTideData: Object,
  favorites: [String],
  createdAt: { type: Date, default: Date.now },
});

module.exports = mongoose.model("UserLocation", UserLocationSchema);
