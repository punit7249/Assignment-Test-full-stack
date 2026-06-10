const errorHandler = (error, req, res, next) => {
  if (res.headersSent) {
    return next(error);
  }

  console.error(error);
  const status = error.statusCode || 500;
  return res.status(status).json({
    message: error.message || "Something went wrong.",
    details: error.details,
  });
};

module.exports = errorHandler;
