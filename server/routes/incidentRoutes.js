const express = require("express");
const mongoose = require("mongoose");
const Incident = require("../models/Incident");
const Service = require("../models/Service");
const User = require("../models/User");
const { protect, adminOnly } = require("../middleware/authMiddleware");
const { validate } = require("../middleware/validate");
const { incidentSchema, commentSchema } = require("../schemas");
const router = express.Router();

const serializeIncident = (incident) => {
  if (!incident) return null;
  return {
    ...incident.toObject({ virtuals: false }),
    sla: incident.sla,
  };
};

// GET /api/incidents - Get all incidents with filters
router.get("/", protect, async (req, res) => {
  try {
    const { status, severity, service } = req.query;
    const filter = {};

    if (status) filter.status = status;
    if (severity) filter.severity = severity;
    if (service) filter.service = service;

    const incidents = await Incident.find(filter)
      .populate("service", "name status")
      .populate("assignedTo", "name email")
      .populate("createdBy", "name email")
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: incidents.length,
      incidents: incidents.map(serializeIncident),
    });
  } catch (error) {
    console.error("Fetch incidents error:", error.message);
    res.status(500).json({
      success: false,
      message: "Failed to fetch incidents",
    });
  }
});

// POST /api/incidents - Create a new incident
router.post("/", protect, validate(incidentSchema), async (req, res) => {
  try {
    const { title, description, service, severity } = req.body;

    if (!title || !description || !service) {
      return res.status(400).json({
        success: false,
        message: "Title, description and service are required",
      });
    }
    const allowedSeverities = ["Low", "Medium", "High", "Critical"];

    if (severity && !allowedSeverities.includes(severity)) {
      return res.status(400).json({
        success: false,
        message: "Invalid incident severity",
      });
    }
    if (!mongoose.isValidObjectId(service)) {
      return res.status(400).json({
        success: false,
        message: "Invalid service ID",
      });
    }

    const existingService = await Service.findById(service);

    if (!existingService) {
      return res.status(404).json({
        success: false,
        message: "Service not found",
      });
    }

    const incident = await Incident.create({
      title,
      description,
      service,
      severity: severity || "Medium",
      createdBy: req.user._id,
      activityLog: [
        {
          user: req.user._id,
          action: "Created",
          details: "Incident was created",
        },
      ],
    });

    const populatedIncident = await Incident.findById(incident._id)
      .populate("service", "name status")
      .populate("assignedTo", "name email")
      .populate("createdBy", "name email")
      .populate("activityLog.user", "name email");

    res.status(201).json({
      success: true,
      message: "Incident created successfully",
      incident: serializeIncident(populatedIncident),
    });
  } catch (error) {
    console.error("Create incident error:", error.message);
    res.status(400).json({
      success: false,
      message: "Failed to create incident",
    });
  }
});

// GET /api/incidents/:id - Get a single incident
router.get("/:id", protect, async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid incident ID",
      });
    }

    const incident = await Incident.findById(req.params.id)
      .populate("service", "name status")
      .populate("assignedTo", "name email")
      .populate("createdBy", "name email")
      .populate("comments.user", "name email")
      .populate("rca.updatedBy", "name email");

    if (!incident) {
      return res.status(404).json({
        success: false,
        message: "Incident not found",
      });
    }

    res.status(200).json({
      success: true,
      incident: serializeIncident(incident),
    });
  } catch (error) {
    console.error("Fetch incident error:", error.message);
    res.status(500).json({
      success: false,
      message: "Failed to fetch incident",
    });
  }
});

// PATCH /api/incidents/:id - Update incident
router.patch("/:id", protect, async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid incident ID",
      });
    }

    const isAdmin = req.user.role === "Admin";

    const allowedUpdates = isAdmin
      ? ["title", "description", "severity", "status"]
      : ["status"];

    const requestedFields = Object.keys(req.body);

    const restrictedFields = requestedFields.filter(
      (key) => !allowedUpdates.includes(key)
    );

    if (restrictedFields.length > 0) {
      return res.status(403).json({
        success: false,
        message: "You do not have permission to update these fields.",
      });
    }

    const updates = {};

    for (const key of allowedUpdates) {
      if (req.body[key] !== undefined) {
        updates[key] = req.body[key];
      }
    }

    if (Object.keys(updates).length === 0) {
      return res.status(400).json({
        success: false,
        message: "No valid fields provided for update",
      });
    }

    if (
      updates.status &&
      !["Open", "Investigating", "Monitoring", "Resolved"].includes(updates.status)
    ) {
      if (
  updates.severity &&
  !["Low", "Medium", "High", "Critical"].includes(updates.severity)
) {
  return res.status(400).json({
    success: false,
    message: "Invalid incident severity",
  });
}
      return res.status(400).json({
        success: false,
        message: "Invalid incident status",
      });
    }

    const incident = await Incident.findById(req.params.id);

    if (!incident) {
      return res.status(404).json({
        success: false,
        message: "Incident not found",
      });
    }

    const oldStatus = incident.status;
    if (
      updates.status &&
      oldStatus === "Open" &&
      updates.status !== "Open" &&
      !incident.firstRespondedAt
    ) {
      incident.firstRespondedAt = new Date();
    }
    const oldSeverity = incident.severity;

    if (updates.status === "Resolved" && oldStatus !== "Resolved") {
      updates.resolvedAt = new Date();
    }

    if (updates.status && updates.status !== "Resolved") {
      updates.resolvedAt = null;
    }

    Object.assign(incident, updates);

    if (
      updates.status &&
      updates.status !== "Open" &&
      !incident.firstRespondedAt
    ) {
      incident.firstRespondedAt = new Date();
    }

    if (oldStatus !== incident.status) {
      incident.activityLog.push({
        user: req.user._id,
        action: "Status Changed",
        details: `Status changed from ${oldStatus} to ${incident.status}`,
      });
    }

    if (oldSeverity !== incident.severity) {
      incident.activityLog.push({
        user: req.user._id,
        action: "Severity Changed",
        details: `Severity changed from ${oldSeverity} to ${incident.severity}. SLA deadlines were recalculated.`,
      });
    }

    await incident.save();

    const updatedIncident = await Incident.findById(incident._id)
      .populate("service", "name status")
      .populate("assignedTo", "name email")
      .populate("createdBy", "name email")
      .populate("activityLog.user", "name email");

    res.status(200).json({
      success: true,
      message: "Incident updated successfully",
      incident: serializeIncident(updatedIncident),
    });
  } catch (error) {
    console.error("Update incident error:", error.message);
    res.status(500).json({
      success: false,
      message: "Failed to update incident",
    });
  }
});

// PATCH /api/incidents/:id/assign - Assign an engineer
router.patch("/:id/assign", protect, adminOnly, async (req, res) => {
  try {
    const { assignedTo } = req.body;

    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid incident ID",
      });
    }

    const incident = await Incident.findById(req.params.id);

    if (!incident) {
      return res.status(404).json({
        success: false,
        message: "Incident not found",
      });
    }

    let activityDetails = "";

    if (assignedTo !== null) {
      if (!mongoose.isValidObjectId(assignedTo)) {
        return res.status(400).json({
          success: false,
          message: "Invalid user ID",
        });
      }

      const engineer = await User.findById(assignedTo);

      if (!engineer) {
        return res.status(404).json({
          success: false,
          message: "User not found",
        });
      }

      if (incident.assignedTo?.toString() === engineer._id.toString()) {
        return res.status(200).json({
          success: true,
          message: "Engineer is already assigned",
          incident,
        });
      }

      incident.assignedTo = engineer._id;
      activityDetails = `Incident assigned to ${engineer.name}`;
    } else {
      if (!incident.assignedTo) {
        return res.status(200).json({
          success: true,
          message: "Incident is already unassigned",
          incident,
        });
      }

      incident.assignedTo = null;
      activityDetails = "Engineer assignment removed";
    }

    incident.activityLog.push({
      user: req.user._id,
      action: assignedTo ? "Assigned" : "Unassigned",
      details: activityDetails,
    });

    await incident.save();

    const updatedIncident = await Incident.findById(incident._id)
      .populate("service", "name status")
      .populate("assignedTo", "name email")
      .populate("createdBy", "name email")
      .populate("activityLog.user", "name email");

    res.status(200).json({
      success: true,
      message: "Engineer assignment updated successfully",
      incident: serializeIncident(updatedIncident),
    });
  } catch (error) {
    console.error("Assignment error:", error.message);
    res.status(500).json({
      success: false,
      message: "Failed to assign engineer",
    });
  }
});

// POST /api/incidents/:id/comments - Add a comment
router.post("/:id/comments", protect, validate(commentSchema), async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
  return res.status(400).json({
    success: false,
    message: "Invalid incident ID",
  });
}
    const { message } = req.body;

    if (!message || !message.trim()) {
      return res.status(400).json({
        success: false,
        message: "Comment message is required",
      });
    }

    const incident = await Incident.findById(req.params.id);

    if (!incident) {
      return res.status(404).json({
        success: false,
        message: "Incident not found",
      });
    }

    incident.comments.push({
      user: req.user._id,
      message: message.trim(),
    });

    // The first investigation comment counts as the first response.
    if (!incident.firstRespondedAt) {
      incident.firstRespondedAt = new Date();
    }

    incident.activityLog.push({
      user: req.user._id,
      action: "Comment Added",
      details: "A comment was added to the incident",
    });

    await incident.save();

    const updatedIncident = await Incident.findById(incident._id)
      .populate("comments.user", "name email")
      .populate("activityLog.user", "name email");

    res.status(201).json({
      success: true,
      message: "Comment added successfully",
      comments: updatedIncident.comments,
      activityLog: updatedIncident.activityLog,
    });
  } catch (error) {
    console.error("Add comment error:", error.message);
    res.status(500).json({
      success: false,
      message: "Failed to add comment",
    });
  }
});

// PUT /api/incidents/:id/rca - Create or update RCA report
router.put("/:id/rca", protect, async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid incident ID",
      });
    }

    const allowedFields = [
      "summary",
      "rootCause",
      "impact",
      "findings",
      "resolution",
      "preventiveActions",
      "lessonsLearned",
    ];

    const updates = {};

    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        if (typeof req.body[field] !== "string") {
          return res.status(400).json({
            success: false,
            message: `${field} must be text`,
          });
        }
        updates[`rca.${field}`] = req.body[field].trim();
      }
    }

    if (Object.keys(updates).length === 0) {
      return res.status(400).json({
        success: false,
        message: "Please provide at least one RCA field",
      });
    }

    const incident = await Incident.findById(req.params.id);

    if (!incident) {
      return res.status(404).json({
        success: false,
        message: "Incident not found",
      });
    }

    for (const [key, value] of Object.entries(updates)) {
      const field = key.split(".")[1];
      incident.rca[field] = value;
    }

    incident.rca.updatedBy = req.user._id;
    incident.rca.updatedAt = new Date();

    incident.activityLog.push({
      user: req.user._id,
      action: "RCA Updated",
      details: "Root Cause Analysis report was updated",
    });

    await incident.save();

    const updatedIncident = await Incident.findById(incident._id)
      .populate("service", "name status")
      .populate("createdBy", "name email")
      .populate("rca.updatedBy", "name email")
      .populate("activityLog.user", "name email");

    res.status(200).json({
      success: true,
      message: "RCA report saved successfully",
      rca: updatedIncident.rca,
    });
  } catch (error) {
    console.error("RCA update error:", error.message);
    res.status(500).json({
      success: false,
      message: "Failed to save RCA report",
    });
  }
});

module.exports = router;