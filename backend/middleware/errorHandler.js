function errorHandler(err, req, res, next) {
  console.error('[ERREUR SYSTEME GED]:', err.stack || err.message);
  
  const statusCode = res.statusCode === 200 ? 500 : res.statusCode;
  res.status(statusCode).json({
    error: err.message || 'Une erreur interne s est produite au niveau du serveur ministériel.',
    timestamp: new Date().toISOString()
  });
}

module.exports = errorHandler;
