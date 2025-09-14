// MongoDB connection setup (optional)
const mongoose = require("mongoose");

const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
    console.log("MongoDB connected");
    return true;
  } catch (err) {
    console.error("MongoDB connection error:", err);
    console.warn(
      "Server will continue without MongoDB connection - caching disabled"
    );
    return false;
  }
};

module.exports = connectDB;
