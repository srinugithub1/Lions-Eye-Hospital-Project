const { Pool } = require('../server/node_modules/pg');
const fs = require('fs');
const path = require('path');
require('../server/node_modules/dotenv').config({ path: path.resolve(__dirname, '../server/.env') });

const pool = new Pool({
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    host: process.env.DB_HOST,
    port: process.env.DB_PORT,
    database: process.env.DB_NAME,
});

async function initPharmacyDB() {
    try {
        const schemaPath = path.resolve(__dirname, '../server/db/pharmacy_schema.sql');
        const schemaSql = fs.readFileSync(schemaPath, 'utf8');

        console.log('Connecting to database...');
        const client = await pool.connect();

        console.log('Running Pharmacy Schema...');
        await client.query(schemaSql);

        console.log('Pharmacy tables created successfully!');
        client.release();
    } catch (err) {
        console.error('Error initializing Pharmacy DB:', err);
    } finally {
        pool.end();
    }
}

initPharmacyDB();
