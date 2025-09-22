const mysql = require('mysql2/promise');
const PropertiesReader = require('properties-reader');

const dbProperties = PropertiesReader('./db.properties');

const pool = mysql.createPool({
    host: dbProperties.get('db.host'),
    user: dbProperties.get('db.user'),
    password: dbProperties.get('db.password'),
    database: dbProperties.get('db.database'),
    port: dbProperties.get('db.port'),
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0
});

async function initDB() {
    const createTableQuery = `
        CREATE TABLE IF NOT EXISTS otp_store (
            id INT AUTO_INCREMENT PRIMARY KEY,
            phone_number VARCHAR(15) NOT NULL UNIQUE,
            ucid VARCHAR(50),
            otp VARCHAR(10) NOT NULL,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
    `;
    await pool.query(createTableQuery);
    console.log("✅ [DB] otp_store table ready");
}

initDB();

module.exports = pool;
