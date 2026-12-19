
const mongoose = require("mongoose");

const serviceSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Service name is required"],
      unique: true,
      trim: true,
    },

    description: {
      type: String,
      trim: true,
    },

    status: {
      type: String,
      enum: ["Operational", "Degraded", "Down", "Maintenance"],
      default: "Operational",
    },

    uptime: {
      type: Number,
      default: 100,
      min: 0,
      max: 100,
    },

    responseTime: {
      type: Number,
      default: 100,
      min: 0,
    },

    errorRate: {
      type: Number,
      default: 0,
      min: 0,
      max: 100,
    },

    healthCheckUrl: {
      type: String,
      trim: true,
      default: "",
    },

    monitoringEnabled: {
      type: Boolean,
      default: true,
    },

    lastChecked: {
      type: Date,
      default: Date.now,
    },

    monitoringHistory: [
      {
        status: {
          type: String,
          enum: ["Operational", "Degraded", "Down", "Maintenance"],
        },
        responseTime: Number,
        errorRate: Number,
        recordedAt: {
          type: Date,
          default: Date.now,
        },
      },
    ],
  },
  { timestamps: true }
);

module.exports = mongoose.model("Service", serviceSchema);
