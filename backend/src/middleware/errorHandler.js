// Catches any errors passed via next(err) and returns clean JSON.
function errorHandler(err, req, res, next) {
  console.error(err.stack || err);
  const status = err.status || 500;
  res.status(status).json({
    success: false,
    message: err.message || 'Internal server error.',
  });
}

module.exports = errorHandler;
