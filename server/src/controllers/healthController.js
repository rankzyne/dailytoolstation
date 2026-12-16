const { getDBStatus } = require('../config/db');

const getHealth = (req, res) => {
  const dbStatus = getDBStatus();

  res.status(200).json({
    status: 'ok',
    service: 'ToolNest API',
    environment: process.env.NODE_ENV || 'development',
    timestamp: new Date().toISOString(),
    database: {
      connected: dbStatus.connected,
      state: dbStatus.state,
    },
  });
};

module.exports = { getHealth };
