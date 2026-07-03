// Wraps async route/controller functions so rejected promises are
// forwarded to the Express error-handling middleware instead of crashing.
const asyncHandler = (fn) => (req, res, next) => {
  Promise.resolve(fn(req, res, next)).catch(next);
};

module.exports = asyncHandler;
