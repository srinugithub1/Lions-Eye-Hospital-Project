const { Pool } = require('pg');
const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '.env') });

const pool = new Pool({
    user: process.env.DB_USER || 'postgres',
    host: process.env.DB_HOST || '127.0.0.1',
    database: process.env.DB_NAME || 'eye_hospital_db',
    password: process.env.DB_PASSWORD || 'password',
    port: parseInt(process.env.DB_PORT || '5432'),
});

async function migrateDoctorFields() {
    const client = await pool.connect();
    try {
        console.log('Starting Doctor Fields Migration...');

        const columnsToAdd = [
            { col: 'specialization', type: 'VARCHAR(100)' },
            { col: 'schedule', type: 'VARCHAR(100)' }
        ];

        for (const item of columnsToAdd) {
            try {
                await client.query(`ALTER TABLE staff ADD COLUMN ${item.col} ${item.type};`);
                console.log(`✓ Added '${item.col}' column to staff table.`);
            } catch (e) {
                if (e.code === '42701') {
                    console.log(`✓ '${item.col}' column already exists.`);
                } else {
                    console.error(`X Failed to add ${item.col}:`, e.message);
                }
            }
        }

        console.log('Migration complete.');

    } catch (err) {
        console.error('Migration Failed:', err);
    } finally {
        client.release();
        pool.end();
    }
}

migrateDoctorFields();
