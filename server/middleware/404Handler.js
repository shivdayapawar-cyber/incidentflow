
const express = require("express");

// Simple 404 handler for unmatched routes
const notFound = (req, res) => {
  res.status(404).json({
    success: false,
    error: "NOT_FOUND",
    message: "The requested resource was not found.",
    path: req.path
  });
};

module.exports = { notFound };
