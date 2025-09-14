const mongoose = require("mongoose");

const TideCacheSchema = new mongoose.Schema({
  location: {
    type: {
      type: String,
      enum: ["Point"],
      default: "Point",
    },
    coordinates: {
      type: [Number],
      required: true,
    },
  },
  data: {
    type: Object,
    required: true,
  },
  createdAt: {
    type: Date,
    default: Date.now,
    expires: 3600 * 6,
  },
});

TideCacheSchema.index({ location: "2dsphere" });

module.exports = mongoose.model("TideCache", TideCacheSchema);
