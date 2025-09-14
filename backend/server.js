require("dotenv").config();
const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const connectDB = require("./config/db");
const tideRoutes = require("./routes/tideRoutes");
const healthRoutes = require("./routes/healthRoutes");

const app = express();

app.use(helmet());

app.use(cors());

app.use(express.json());

app.use(express.static("public"));

const { apiLimiter } = require("./middleware/rateLimiter");
app.use("/api", apiLimiter);

let mongoConnected = false;
if (process.env.MONGO_URI) {
  connectDB()
    .then((result) => {
      mongoConnected = result;
    })
    .catch((err) => {
      console.error("Failed to initialize MongoDB connection:", err);
      mongoConnected = false;
    });
} else {
  console.log("No MongoDB URI provided, running without database caching");
}

app.use("/api/tides", tideRoutes);
app.use("/api/health", healthRoutes);

app.get("/", (req, res, next) => {
  res.sendFile("index.html", { root: "public" }, (err) => {
    if (err) {
      res
        .type("text")
        .send(
          "Tides Information API - Use /api/tides endpoint with lat and lon parameters"
        );
    }
  });
});

app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ error: "Something went wrong!" });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});

module.exports = app;
