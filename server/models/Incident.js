
const mongoose = require("mongoose");

const incidentSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, "Incident title is required"],
      trim: true,
    },
    description: {
      type: String,
      required: [true, "Incident description is required"],
      trim: true,
    },
    service: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Service",
      required: [true, "Related service is required"],
    },
    severity: {
      type: String,
      enum: ["Low", "Medium", "High", "Critical"],
      default: "Medium",
    },
    status: {
      type: String,
      enum: ["Open", "Investigating", "Monitoring", "Resolved"],
      default: "Open",
    },
    assignedTo: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    resolvedAt: {
      type: Date,
      default: null,
    },
    // SLA targets are stored per incident so deadlines remain visible and auditable.
    responseTargetMinutes: {
      type: Number,
      default: null,
    },
    resolutionTargetMinutes: {
      type: Number,
      default: null,
    },
    responseDueAt: {
      type: Date,
      default: null,
    },
    resolutionDueAt: {
      type: Date,
      default: null,
    },
    firstRespondedAt: {
      type: Date,
      default: null,
    },
    comments: [
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    message: {
      type: String,
      required: true,
      trim: true,
    },
    createdAt: {
      type: Date,
      default: Date.now,
    },
  },
],
activityLog: [
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    action: {
      type: String,
      required: true,
    },
    details: {
      type: String,
      default: "",
    },
    createdAt: {
      type: Date,
      default: Date.now,
    },
  },
],
rca: {
  summary: {
    type: String,
    default: "",
    trim: true,
  },
  rootCause: {
    type: String,
    default: "",
    trim: true,
  },
  impact: {
    type: String,
    default: "",
    trim: true,
  },
  findings: {
    type: String,
    default: "",
    trim: true,
  },
  resolution: {
    type: String,
    default: "",
    trim: true,
  },
  preventiveActions: {
    type: String,
    default: "",
    trim: true,
  },
  lessonsLearned: {
    type: String,
    default: "",
    trim: true,
  },
  updatedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    default: null,
  },
  updatedAt: {
    type: Date,
    default: null,
  },
},
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

// Default SLA targets. These are configurable starting values, not a universal standard.
const SLA_TARGETS = {
  Critical: { response: 15, resolution: 4 * 60 },
  High: { response: 30, resolution: 8 * 60 },
  Medium: { response: 2 * 60, resolution: 24 * 60 },
  Low: { response: 4 * 60, resolution: 72 * 60 },
};

function getLiveSlaStatus(dueAt, targetMinutes, now) {
  const remainingMs = new Date(dueAt).getTime() - now.getTime();

  if (remainingMs < 0) return "Breached";
  if (remainingMs <= targetMinutes * 60 * 1000 * 0.2) return "At Risk";
  return "On Track";
}

// Keep target and due-date fields populated for new incidents and severity changes.
// This also covers incidents automatically created by service monitoring.
incidentSchema.pre("save", function () {
  const targets = SLA_TARGETS[this.severity] || SLA_TARGETS.Medium;

  if (
    this.isNew ||
    this.isModified("severity") ||
    !this.responseDueAt ||
    !this.resolutionDueAt
  ) {
    const start = this.createdAt || new Date();
    this.responseTargetMinutes = targets.response;
    this.resolutionTargetMinutes = targets.resolution;
    this.responseDueAt = new Date(start.getTime() + targets.response * 60 * 1000);
    this.resolutionDueAt = new Date(start.getTime() + targets.resolution * 60 * 1000);
  }
});

// SLA status is calculated when an incident is returned by the API, so active
// incidents naturally move from On Track to At Risk to Breached over time.
incidentSchema.virtual("sla").get(function () {
  const now = new Date();
  const targets = SLA_TARGETS[this.severity] || SLA_TARGETS.Medium;
  const createdAt = this.createdAt || now;
  const responseTargetMinutes = this.responseTargetMinutes || targets.response;
  const resolutionTargetMinutes = this.resolutionTargetMinutes || targets.resolution;
  const responseDueAt =
    this.responseDueAt ||
    new Date(new Date(createdAt).getTime() + responseTargetMinutes * 60 * 1000);
  const resolutionDueAt =
    this.resolutionDueAt ||
    new Date(new Date(createdAt).getTime() + resolutionTargetMinutes * 60 * 1000);

  let responseStatus;
  if (this.firstRespondedAt) {
    responseStatus =
      new Date(this.firstRespondedAt).getTime() <= new Date(responseDueAt).getTime()
        ? "Met"
        : "Breached";
  } else {
    responseStatus = getLiveSlaStatus(responseDueAt, responseTargetMinutes, now);
  }

  let resolutionStatus;
  const completedAt =
    this.resolvedAt ||
    (this.status === "Resolved" ? this.updatedAt : null);

  if (completedAt) {
    resolutionStatus =
      new Date(completedAt).getTime() <= new Date(resolutionDueAt).getTime()
        ? "Met"
        : "Breached";
  } else {
    resolutionStatus = getLiveSlaStatus(resolutionDueAt, resolutionTargetMinutes, now);
  }

  return {
    response: {
      status: responseStatus,
      targetMinutes: responseTargetMinutes,
      dueAt: responseDueAt,
      respondedAt: this.firstRespondedAt || null,
      remainingMs: new Date(responseDueAt).getTime() - now.getTime(),
    },
    resolution: {
      status: resolutionStatus,
      targetMinutes: resolutionTargetMinutes,
      dueAt: resolutionDueAt,
      resolvedAt: completedAt || null,
      remainingMs: new Date(resolutionDueAt).getTime() - now.getTime(),
    },
  };
});

module.exports = mongoose.model("Incident", incidentSchema);
