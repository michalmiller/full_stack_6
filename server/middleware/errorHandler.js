function notFound(req, res) {
  return res.status(404).json({ message: 'Route not found' });
}

function errorHandler(error, req, res, next) {
  // eslint-disable-next-line no-unused-vars
  const _unused = next;
  console.error(error);
  return res.status(error.status || 500).json({
    message: error.message || 'Server error',
  });
}

module.exports = { notFound, errorHandler };
