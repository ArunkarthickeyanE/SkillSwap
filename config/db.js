const mysql = require('mysql2');
require('dotenv').config();

// Use DATABASE_URL if available (common in cloud providers), otherwise use individual variables
const dbConfig = process.env.DATABASE_URL || {
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    port: process.env.DB_PORT || 3306,
    ssl: process.env.DB_SSL === 'true' ? { rejectUnauthorized: false } : null
};

const pool = mysql.createPool(dbConfig);

// Convert pool to use promises
const promisePool = pool.promise();

// Test connection (only in development)
if (process.env.NODE_ENV !== 'production') {
    pool.getConnection((err, connection) => {
        if (err) {
            console.error('Database connection failed:', err.message);
        } else {
            console.log('Connected to MySQL Database');
            connection.release();
        }
    });
}

module.exports = promisePool;

