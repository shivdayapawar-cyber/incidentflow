const validate = (schema) => (req, res, next) => {
  try {
    const { error, value } = schema.validate(req.body, {
      abortEarly: false,
      stripUnknown: true,
      convert: true,
    });
    
    if (error) {
      return res.status(400).json({
        success: false,
        message: error.details.map(detail => detail.message).join(', '),
      });
    }
    
    req.body = value;
    next();
  } catch (err) {
    next(err);
  }
};

module.exports = { validate };