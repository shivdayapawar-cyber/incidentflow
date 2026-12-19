const express = require("express");
const cors = require("cors");
require("dotenv").config();

const connectDB = require("./config/db");
const authRoutes = require("./routes/authRoutes");
const userRoutes = require("./routes/userRoutes");
const serviceRoutes = require("./routes/serviceRoutes");
const incidentRoutes = require("./routes/incidentRoutes");
const Service = require("./models/Service");
const { startMonitoring } = require("./services/monitoringService");
const { notFound } = require("./middleware/404Handler");
const { errorHandler } = require("./middleware/errorMiddleware");

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Routes
app.use("/api/auth", authRoutes);
app.use("/api/users", userRoutes);
app.use("/api/services", serviceRoutes);
app.use("/api/incidents", incidentRoutes);

// 404 handler for unmatched routes
app.use(notFound);

// Error handling middleware
app.use(errorHandler);

// Start server after database connection
const startServer = async () => {
  try {
    await connectDB();
    
    // Configure existing services for the initial demo.
    const defaultUrl = process.env.MONITOR_DEFAULT_URL;

    if (defaultUrl) {
      const result = await Service.updateMany(
        {
          $or: [
            { healthCheckUrl: { $exists: false } },
            { healthCheckUrl: "" },
          ],
        },
        {
          $set: {
            healthCheckUrl: defaultUrl,
            monitoringEnabled: true,
          },
        }
      );

      console.log(
        `[MONITOR] Configured ${result.modifiedCount} existing services.`
      );
    }

    const PORT = process.env.PORT || 5000;

    app.listen(PORT, () => {
      console.log(`IncidentFlow server running on port ${PORT}`);
      
      // Start automatic monitoring after the server starts.
      startMonitoring();
    });
  } catch (error) {
    console.error("Server startup failed:", error.message);
    process.exit(1);
  }
};

startServer();