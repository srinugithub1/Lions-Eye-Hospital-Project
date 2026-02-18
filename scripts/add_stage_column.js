const { Pool } = require('pg');
require('dotenv').config({ path: '../server/.env' });

const pool = new Pool({
    user: process.env.DB_USER || 'postgres',
    host: process.env.DB_HOST || '127.0.0.1',
    database: process.env.DB_NAME || 'eye_hospital_db',
    password: process.env.DB_PASSWORD || 'password',
    port: parseInt(process.env.DB_PORT || '5432'),
});

async function repairVisitsTable() {
    const client = await pool.connect();
    try {
        console.log('Repairing Visits Table...');

        const columnsToAdd = [
            { table: 'visits', col: 'current_stage', type: "VARCHAR(20) DEFAULT 'reception'" },
            { table: 'visits', col: 'status', type: "VARCHAR(20) DEFAULT 'active'" },
            { table: 'visits', col: 'doctor_name', type: "VARCHAR(100)" },
            { table: 'visits', col: 'payment_mode', type: "VARCHAR(50)" }
        ];

        for (const item of columnsToAdd) {
            try {
                // Check if column exists
                const check = await client.query(`
                    SELECT column_name 
                    FROM information_schema.columns 
                    WHERE table_name = '${item.table}' AND column_name = '${item.col}';
                `);

                if (check.rows.length === 0) {
                    await client.query(`ALTER TABLE ${item.table} ADD COLUMN ${item.col} ${item.type};`);
                    console.log(`✓ Added '${item.col}' column to ${item.table}.`);
                } else {
                    console.log(`✓ '${item.col}' column already exists.`);
                }
            } catch (e) {
                console.error(`X Failed to add ${item.col}:`, e.message);
            }
        }

        console.log('Visits table repair complete.');

    } catch (err) {
        console.error('Script Failed:', err);
    } finally {
        client.release();
        pool.end();
    }
}

repairVisitsTable();
