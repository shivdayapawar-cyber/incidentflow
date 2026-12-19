const express = require("express");
const mongoose = require("mongoose");
const Service = require("../models/Service");
const Incident = require("../models/Incident");
const { protect } = require("../middleware/authMiddleware");
const { validate } = require("../middleware/validate");
const { serviceSchema, serviceStatusPatchSchema, validUrl } = require("../schemas");

const router = express.Router();

router.get("/", protect, async (req, res) => {
  try {
    const services = await Service.find().sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: services.length,
      services,
    });
  } catch (error) {
    console.error("Fetch services:", error.message);
    res.status(500).json({
      success: false,
      message: "Failed to fetch services",
    });
  }
});

// POST /api/services
router.post("/", protect, validate(serviceSchema), async (req, res) => {
  try {
    const { name, description, healthCheckUrl } = req.body;

    if (!name || !name.trim()) {
      return res.status(400).json({
        success: false,
        message: "Service name is required",
      });
    }

    const existingService = await Service.findOne({
      name: name.trim(),
    });

    if (existingService) {
      return res.status(409).json({
        success: false,
        message: "Service already exists",
      });
    }

    const checkUrl = healthCheckUrl || "";

    if (checkUrl && !validUrl(checkUrl)) {
      return res.status(400).json({
        success: false,
        message: "A valid HTTP or HTTPS health-check URL is required",
      });
    }

    const service = await Service.create({
      name: name.trim(),
      description: description || null,
      healthCheckUrl: checkUrl || null,
      monitoringEnabled: Boolean(checkUrl),
    });

    res.status(201).json({
      success: true,
      message: "Service created successfully",
      service,
    });
  } catch (error) {
    console.error("Create service:", error.message);
    res.status(500).json({
      success: false,
      message: "Failed to create service",
    });
  }
});

// GET /api/services/monitoring
router.get("/monitoring", protect, async (req, res) => {
  try {
    const services = await Service.find();

    const totalServices = services.length;
    const operational = services.filter(
      (s) => s.status === "Operational"
    ).length;
    const degraded = services.filter(
      (s) => s.status === "Degraded"
    ).length;
    const down = services.filter(
      (s) => s.status === "Down"
    ).length;
    const maintenance = services.filter(
      (s) => s.status === "Maintenance"
    ).length;

    res.status(200).json({
      success: true,
      monitoring: {
        totalServices,
        operational,
        degraded,
        down,
        maintenance,
        healthPercentage: totalServices
          ? Number(
              ((operational / totalServices) * 100).toFixed(2)
            )
          : 0,
        averageResponseTime: totalServices
          ? Math.round(
              services.reduce(
                (sum, s) => sum + s.responseTime,
                0
              ) / totalServices
            )
          : 0,
        averageErrorRate: totalServices
          ? Number(
              (services.reduce(
                (sum, s) => sum + s.errorRate,
                0
              ) / totalServices)
                .toFixed(2)
            )
          : 0,
      },
      services,
    });
  } catch (error) {
    console.error("Monitoring overview:", error.message);
    res.status(500).json({
      success: false,
      message: "Failed to fetch monitoring data",
    });
  }
});

// PATCH /api/services/:id/status
router.patch("/:id/status", protect, validate(serviceStatusPatchSchema), async (req, res) => {
  try {
    const { status } = req.body;

    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid service ID",
      });
    }

    const allowedStatuses = [
      "Operational",
      "Degraded",
      "Down",
      "Maintenance",
    ];

    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid service status",
      });
    }

    const service = await Service.findById(req.params.id);

    if (!service) {
      return res.status(404).json({
        success: false,
        message: "Service not found",
      });
    }

    const previousStatus = service.status;

    service.status = status;
    service.lastChecked = new Date();

    service.monitoringHistory.push({
      status,
      responseTime: service.responseTime,
      errorRate: service.errorRate,
      recordedAt: new Date(),
    });

    if (service.monitoringHistory.length > 50) {
      service.monitoringHistory = service.monitoringHistory.slice(-50);
    }

    await service.save();

    let generatedIncident = null;

    if (status === "Down" && previousStatus !== "Down") {
      const existingIncident = await Incident.findOne({
        service: service._id,
        status: {
          $in: ["Open", "Investigating", "Monitoring"],
        },
      });

      if (!existingIncident) {
        generatedIncident = await Incident.create({
          title: `${service.name} Service Down`,
          description:
            `Automatic incident generated because ${service.name} ` +
            `changed from ${previousStatus} to Down. ` +
            `Service description: ${service.description || "Not provided"}.`,
          service: service._id,
          severity: "Critical",
          status: "Open",
          createdBy: req.user._id,
          activityLog: [
            {
              user: req.user._id,
              action: "Auto Generated",
              details: `Incident automatically generated after ${service.name} went Down.`,
            },
          ],
        });
      }
    }

    res.status(200).json({
      success: true,
      message: "Service status updated successfully",
      service,
      incidentGenerated: Boolean(generatedIncident),
      incident: generatedIncident,
    });
  } catch (error) {
    console.error("Update service status:", error.message);
    res.status(500).json({
      success: false,
      message: "Failed to update service status",
    });
  }
});

// GET /api/services/:id
router.get("/:id", protect, async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid service ID",
      });
    }

    const service = await Service.findById(req.params.id);

    if (!service) {
      return res.status(404).json({
        success: false,
        message: "Service not found",
      });
    }

    res.status(200).json({
      success: true,
      service,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to fetch service",
    });
  }
});

module.exports = router;