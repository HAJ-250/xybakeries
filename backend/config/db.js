const { Sequelize } = require('sequelize');
const path = require('path');
require('dotenv').config();

let sequelize;

const isMySQLConfigured = 
  process.env.DB_HOST && 
  process.env.DB_NAME && 
  process.env.DB_USER && 
  process.env.DB_HOST.trim() !== '' &&
  process.env.DB_NAME.trim() !== '' &&
  process.env.DB_USER.trim() !== '';

if (isMySQLConfigured) {
  console.log(`[Database] Connecting to MySQL at ${process.env.DB_HOST}:${process.env.DB_PORT || 3306}...`);
  sequelize = new Sequelize(
    process.env.DB_NAME,
    process.env.DB_USER,
    process.env.DB_PASSWORD || '',
    {
      host: process.env.DB_HOST,
      dialect: 'mysql',
      port: parseInt(process.env.DB_PORT || '3306', 10),
      logging: false,
      pool: {
        max: 5,
        min: 0,
        acquire: 30000,
        idle: 10000
      }
    }
  );
} else {
  const sqlitePath = path.join(__dirname, '../database.sqlite');
  console.log(`[Database] MySQL parameters missing. Falling back to SQLite at: ${sqlitePath}`);
  sequelize = new Sequelize({
    dialect: 'sqlite',
    storage: sqlitePath,
    logging: false
  });
}

const testConnection = async () => {
  try {
    await sequelize.authenticate();
    console.log('[Database] Database connection has been established successfully.');
  } catch (error) {
    console.error('[Database] Unable to connect to the database:', error);
    if (isMySQLConfigured) {
      console.log('[Database] MySQL connection failed. Attempting immediate fallback to SQLite for testing consistency...');
      const fallbackPath = path.join(__dirname, '../database.sqlite');
      sequelize = new Sequelize({
        dialect: 'sqlite',
        storage: fallbackPath,
        logging: false
      });
      await sequelize.authenticate();
      console.log(`[Database] Successfully established fallback SQLite connection at: ${fallbackPath}`);
    }
  }
};

module.exports = {
  sequelize,
  testConnection
};
