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

async function migrateStaffTables() {
    const client = await pool.connect();
    try {
        console.log('Starting Staff Tables Migration...');

        const staffTable = `
            CREATE TABLE IF NOT EXISTS staff (
                id SERIAL PRIMARY KEY,
                name VARCHAR(100) NOT NULL,
                role VARCHAR(50) NOT NULL,
                email VARCHAR(100) UNIQUE,
                phone VARCHAR(20),
                address TEXT,
                joining_date DATE,
                salary DECIMAL(10, 2),
                emergency_contact_name VARCHAR(100),
                emergency_contact_phone VARCHAR(20),
                department VARCHAR(50),
                status VARCHAR(20) DEFAULT 'Active',
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            );
        `;

        const attendanceTable = `
            CREATE TABLE IF NOT EXISTS attendance (
                id SERIAL PRIMARY KEY,
                staff_id INTEGER REFERENCES staff(id),
                date DATE DEFAULT CURRENT_DATE,
                check_in_time TIMESTAMP,
                check_out_time TIMESTAMP,
                status VARCHAR(20) DEFAULT 'Present',
                notes TEXT,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            );
        `;

        const leavesTable = `
            CREATE TABLE IF NOT EXISTS leaves (
                id SERIAL PRIMARY KEY,
                staff_id INTEGER REFERENCES staff(id),
                leave_type VARCHAR(50),
                start_date DATE NOT NULL,
                end_date DATE NOT NULL,
                reason TEXT,
                status VARCHAR(20) DEFAULT 'Pending',
                approved_by INTEGER,
                applied_on TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            );
        `;

        await client.query(staffTable);
        console.log('✓ Staff table ensured.');

        await client.query(attendanceTable);
        console.log('✓ Attendance table ensured.');

        await client.query(leavesTable);
        console.log('✓ Leaves table ensured.');

        console.log('Migration complete.');

    } catch (err) {
        console.error('Migration Failed:', err);
    } finally {
        client.release();
        pool.end();
    }
}

migrateStaffTables();
