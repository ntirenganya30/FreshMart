
const { Pool } = require("pg");

const pool = new Pool({
    host: process.env.DB_HOST || "localhost",
    port: process.env.DB_PORT || 5432,
    user: process.env.DB_USER || "freshmart_user",
    password: process.env.DB_PASSWORD || "FreshMart_dev_2026!",
    database: process.env.DB_NAME || "freshmart_db"
});

pool.on("error", (err) => {
    console.error("Unexpected database error:", err);
});

module.exports = pool;
