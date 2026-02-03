const sql = require('mssql');
const path = require('path');
require('dotenv').config({
  path: path.resolve(__dirname, '..', '.env'),
  override: true
});

const config = {
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  server: process.env.DB_SERVER,
  database: process.env.DB_DATABASE,
  options: {
    encrypt: true,
    trustServerCertificate: true,
    enableArithAbort: true,
    ...(process.env.DB_INSTANCE ? { instanceName: process.env.DB_INSTANCE } : {}),
    ...(process.env.DB_PORT ? { port: Number(process.env.DB_PORT) } : {}),
    connectTimeout: 30000,
    requestTimeout: 30000
  },
  pool: {
    max: 10,
    min: 0,
    idleTimeoutMillis: 30000
  }
};

let poolPromise;

const getPool = async () => {
  if (!poolPromise) {
    try {
      console.log('Creating SQL Server connection pool...');
      poolPromise = sql.connect(config);
      const pool = await poolPromise;
      console.log('SQL Server connection pool created successfully');
      
      // Test the connection
      await pool.request().query('SELECT 1');
      console.log('Database connection test successful');
      
      return pool;
    } catch (err) {
      console.error('Database connection error:', err);
      poolPromise = null;
      throw err;
    }
  }
  return poolPromise;
};

// Handle pool errors
sql.on('error', err => {
  console.error('SQL Server pool error:', err);
  poolPromise = null;
});

module.exports = {
  sql,
  getPool
};
