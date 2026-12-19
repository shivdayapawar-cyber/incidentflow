const logger = {
  error: (data) => {
    console.error("[ERROR]", data);
  },

  info: (data) => {
    console.log("[INFO]", data);
  },

  warn: (data) => {
    console.warn("[WARN]", data);
  }
};

module.exports = { logger };