const { Pool } = require('../server/node_modules/pg');
const path = require('path');
require('../server/node_modules/dotenv').config({ path: path.resolve(__dirname, '../server/.env') });

const pool = new Pool({
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    host: process.env.DB_HOST,
    port: process.env.DB_PORT,
    database: process.env.DB_NAME,
});

async function checkData() {
    try {
        const client = await pool.connect();

        const countRes = await client.query('SELECT COUNT(*) FROM inventory');
        console.log('Inventory Count:', countRes.rows[0].count);

        const rowsRes = await client.query('SELECT * FROM inventory LIMIT 5');
        console.log('Sample Inventory:', rowsRes.rows);

        const vendorRes = await client.query('SELECT * FROM vendors');
        console.log('Vendors:', vendorRes.rows);

        client.release();
    } catch (err) {
        console.error('Error:', err);
    } finally {
        pool.end();
    }
}

checkData();
