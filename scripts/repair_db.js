const { Pool } = require('pg');
require('dotenv').config({ path: './server/.env' });

const pool = new Pool({
    user: process.env.DB_USER || 'postgres',
    host: process.env.DB_HOST || '127.0.0.1',
    database: process.env.DB_NAME || 'eye_hospital_db',
    password: process.env.DB_PASSWORD || 'password',
    port: parseInt(process.env.DB_PORT || '5432'),
});

async function repairDatabase() {
    const client = await pool.connect();
    try {
        console.log('Starting Database Repair on Port ' + (process.env.DB_PORT || 5432));

        const columnsToAdd = [
            { table: 'patients', col: 'email', type: 'VARCHAR(100)' },
            { table: 'patients', col: 'city', type: 'VARCHAR(50)' },
            { table: 'patients', col: 'mr_number', type: 'VARCHAR(20) UNIQUE' }
        ];

        for (const item of columnsToAdd) {
            try {
                await client.query(`ALTER TABLE ${item.table} ADD COLUMN ${item.col} ${item.type};`);
                console.log(`✓ Added '${item.col}' column to ${item.table}.`);
            } catch (e) {
                if (e.code === '42701') {
                    console.log(`✓ '${item.col}' column already exists.`);
                } else {
                    console.error(`X Failed to add ${item.col}:`, e.message);
                }
            }
        }

        console.log('Database verification complete.');

    } catch (err) {
        console.error('Repair Script Failed:', err);
    } finally {
        client.release();
        pool.end();
    }
}

repairDatabase();
