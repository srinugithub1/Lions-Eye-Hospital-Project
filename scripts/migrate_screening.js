const { Pool } = require('pg');
require('dotenv').config({ path: './server/.env' });

const pool = new Pool({
    user: process.env.DB_USER || 'postgres',
    host: process.env.DB_HOST || '127.0.0.1',
    database: process.env.DB_NAME || 'eye_hospital_db',
    password: process.env.DB_PASSWORD || 'password',
    port: process.env.DB_PORT || 5432,
});

async function runMigration() {
    constclient = await pool.connect();
    try {
        console.log('Starting Migration...');

        // 1. Ensure 'email' column exists in patients
        await client.query(`
      DO $$ 
      BEGIN 
        IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='patients' AND column_name='email') THEN 
          ALTER TABLE patients ADD COLUMN email VARCHAR(100); 
        END IF; 
      END $$;
    `);
        console.log("✓ 'email' column check completed.");

        // 2. Create 'clinical_records' table
        await client.query(`
      CREATE TABLE IF NOT EXISTS clinical_records (
        id SERIAL PRIMARY KEY,
        visit_id INTEGER REFERENCES visits(id),
        patient_id INTEGER REFERENCES patients(id),
        
        -- History
        history JSONB, -- Stores { htn: true, dm: false ... }
        chief_complaint TEXT,
        surgeries_performed TEXT,
        
        -- Visual Acuity (JSON for structure)
        visual_acuity READONLY, -- using JSONB for flexibility: { od: {}, os: {} }
        visual_acuity_data JSONB, 

        -- Eye Drawings (Base64 strings)
        drawing_od TEXT,
        drawing_os TEXT,

        -- Other Exams
        other_exams JSONB, -- { iop: '...', lacrimal: '...' }
        diagnosis TEXT,
        
        optometrist_name VARCHAR(100),
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);
        console.log("✓ 'clinical_records' table created.");

    } catch (err) {
        console.error('Migration Failed:', err);
    } finally {
        client.release();
        pool.end();
    }
}

runMigration();
