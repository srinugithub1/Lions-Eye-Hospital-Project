const { Pool } = require('pg');
require('dotenv').config();

const pool = new Pool({
    user: process.env.DB_USER || 'postgres',
    host: process.env.DB_HOST || '127.0.0.1',
    database: process.env.DB_NAME || 'eye_hospital_db',
    password: process.env.DB_PASSWORD || 'password',
    port: parseInt(process.env.DB_PORT || '5002'),
});

async function createTable() {
    const client = await pool.connect();
    try {
        console.log('Creating clinical_records table on Port ' + (process.env.DB_PORT || 5002));

        // Drop logic not needed unless we want clean slate, let's just CREATE IF NOT EXISTS
        const createTableQuery = `
      CREATE TABLE IF NOT EXISTS clinical_records (
        id SERIAL PRIMARY KEY,
        visit_id INTEGER REFERENCES visits(id),
        patient_id INTEGER REFERENCES patients(id),
        history JSONB, 
        chief_complaint TEXT,
        surgeries_performed TEXT,
        visual_acuity_data JSONB,
        drawing_od TEXT, 
        drawing_os TEXT,
        other_exams JSONB,
        diagnosis TEXT,
        optometrist_name VARCHAR(100),
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `;

        await client.query(createTableQuery);
        console.log("✓ Table 'clinical_records' created successfully.");

    } catch (err) {
        console.error('Table Creation Failed:', err);
    } finally {
        client.release();
        pool.end();
    }
}

createTable();
