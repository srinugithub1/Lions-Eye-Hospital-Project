const { Pool } = require('pg');
require('dotenv').config();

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
        console.log('Starting Schema Repair...');

        const columnsToAdd = [
            // Patients Table
            { table: 'patients', col: 'mr_number', type: 'VARCHAR(20) UNIQUE' },
            { table: 'patients', col: 'email', type: 'VARCHAR(100)' },
            { table: 'patients', col: 'city', type: 'VARCHAR(50)' },

            // Visits Table
            { table: 'visits', col: 'op_number', type: 'VARCHAR(20)' },
            { table: 'visits', col: 'visit_type', type: 'VARCHAR(50)' },
            { table: 'visits', col: 'fee', type: 'DECIMAL(10,2)' },
            { table: 'visits', col: 'current_stage', type: "VARCHAR(20) DEFAULT 'reception'" },
            { table: 'visits', col: 'status', type: "VARCHAR(20) DEFAULT 'active'" },
            { table: 'visits', col: 'doctor_name', type: "VARCHAR(100)" },
            { table: 'visits', col: 'payment_mode', type: "VARCHAR(50)" }
        ];

        for (const item of columnsToAdd) {
            try {
                const check = await client.query(`
                    SELECT column_name 
                    FROM information_schema.columns 
                    WHERE table_name = '${item.table}' AND column_name = '${item.col}';
                `);

                if (check.rows.length === 0) {
                    await client.query(`ALTER TABLE ${item.table} ADD COLUMN ${item.col} ${item.type};`);
                    console.log(`✓ Added '${item.col}' column to ${item.table}.`);
                } else {
                    console.log(`✓ '${item.col}' column already exists in ${item.table}.`);
                }
            } catch (e) {
                console.error(`X Failed to add ${item.col} to ${item.table}:`, e.message);
            }
        }
        console.log('Schema repair complete.');
    } catch (err) {
        console.error('Repair Failed:', err);
    } finally {
        client.release();
        pool.end();
    }
}

repairDatabase();
