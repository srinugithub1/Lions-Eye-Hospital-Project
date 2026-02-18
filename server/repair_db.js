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

async function repairDatabase() {
    const client = await pool.connect();
    try {
        console.log('Starting Database Repair on Port ' + (process.env.DB_PORT || 5432));


        const tablesToCreate = [
            {
                name: 'users',
                query: `CREATE TABLE IF NOT EXISTS users (
                  id SERIAL PRIMARY KEY,
                  username VARCHAR(50) UNIQUE NOT NULL,
                  password_hash TEXT NOT NULL,
                  role VARCHAR(20) NOT NULL, 
                  full_name VARCHAR(100),
                  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
                )`
            },
            {
                name: 'patients',
                query: `CREATE TABLE IF NOT EXISTS patients (
                  id SERIAL PRIMARY KEY,
                  mr_number VARCHAR(20) UNIQUE,
                  name VARCHAR(100) NOT NULL,
                  age INTEGER,
                  gender VARCHAR(10),
                  contact VARCHAR(20),
                  city VARCHAR(50),
                  address TEXT,
                  email VARCHAR(100),
                  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
                )`
            },
            {
                name: 'visits',
                query: `CREATE TABLE IF NOT EXISTS visits (
                  id SERIAL PRIMARY KEY,
                  patient_id INTEGER REFERENCES patients(id),
                  visit_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                  current_stage VARCHAR(20) DEFAULT 'reception', 
                  status VARCHAR(20) DEFAULT 'active',
                  op_number VARCHAR(20),
                  visit_type VARCHAR(20),
                  fee NUMERIC,
                  doctor_name VARCHAR(100),
                  notes TEXT
                )`
            },
            // ... dependent tables
            {
                name: 'clinical_records',
                query: `CREATE TABLE IF NOT EXISTS clinical_records (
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
                )`
            },
            {
                name: 'screening_two_records',
                query: `CREATE TABLE IF NOT EXISTS screening_two_records (
                    id SERIAL PRIMARY KEY,
                    visit_id INTEGER REFERENCES visits(id),
                    patient_id INTEGER REFERENCES patients(id),
                    external_exam JSONB,
                    diagrams JSONB,
                    fundus_exam JSONB,
                    diagnosis_details JSONB,
                    investigations JSONB,
                    financial_details JSONB,
                    technician_name VARCHAR(100),
                    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
                )`
            },
            {
                name: 'doctor_records',
                query: `CREATE TABLE IF NOT EXISTS doctor_records (
                    id SERIAL PRIMARY KEY,
                    visit_id INTEGER REFERENCES visits(id),
                    patient_id INTEGER REFERENCES patients(id),
                    diagnosis TEXT,
                    prescription JSONB,
                    advice TEXT,
                    follow_up DATE,
                    doctor_name VARCHAR(100),
                    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
                )`
            }
        ];

        for (const table of tablesToCreate) {
            try {
                await client.query(table.query);
                console.log(`✓ Table '${table.name}' ensured.`);
            } catch (e) {
                console.error(`X Failed to create table ${table.name}:`, e.message);
            }
        }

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
