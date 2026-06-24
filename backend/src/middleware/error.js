// Centralised error handler
module.exports = function errorHandler(err, req, res, next) { // eslint-disable-line
  console.error(err);
  if (err.code === 'P2002') {
    return res.status(409).json({ message: 'A record with that unique value already exists', field: err.meta?.target });
  }
  if (err.code === 'P2025') {
    return res.status(404).json({ message: 'Record not found' });
  }
  const status = err.status || 500;
  res.status(status).json({ message: err.message || 'Internal server error' });
};
