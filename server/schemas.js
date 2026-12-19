const Joi = require("joi");

const objectIdPattern = /^[0-9a-fA-F]{24}$/;

// User registration schema
const registerSchema = Joi.object({
  name: Joi.string().required().trim().min(2).max(100),
  email: Joi.string().required().email(),
  password: Joi.string().required().min(8),
});

// Login payload
const loginSchema = Joi.object({
  email: Joi.string().required().email(),
  password: Joi.string().required(),
});

// Incident creation schema
const incidentSchema = Joi.object({
  title: Joi.string().required().min(3).max(100),
  description: Joi.string().required().min(10),
  service: Joi.string().required().pattern(objectIdPattern),
  severity: Joi.string()
    .valid("Low", "Medium", "High", "Critical")
    .default("Medium"),
});

// Service creation schema
const serviceSchema = Joi.object({
  name: Joi.string().required().trim().min(2).max(100),
  description: Joi.string().allow(""),
  healthCheckUrl: Joi.string().allow(""),
});

// Service status patch schema
const serviceStatusPatchSchema = Joi.object({
  status: Joi.string()
    .valid("Operational", "Degraded", "Down", "Maintenance")
    .required(),
});

// Comment schema
const commentSchema = Joi.object({
  message: Joi.string().required().trim().min(1),
});

const validUrl = (value) => {
  try {
    const parsed = new URL(value);
    return ["http:", "https:"].includes(parsed.protocol);
  } catch {
    return false;
  }
};

module.exports = {
  registerSchema,
  loginSchema,
  incidentSchema,
  serviceSchema,
  serviceStatusPatchSchema,
  commentSchema,
  validUrl,
};
