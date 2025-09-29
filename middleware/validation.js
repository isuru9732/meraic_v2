const ApiResponse = require('../utils/response');

const validation = (schema) => {
  return (req, res, next) => {
    const { error } = schema.validate(req.body, { abortEarly: false });
    
    if (error) {
      const errors = error.details.map(detail => ({
        field: detail.path.join('.'),
        message: detail.message
      }));
      
      return ApiResponse.validation(res, errors);
    }
    
    next();
  };
};

module.exports = validation;
