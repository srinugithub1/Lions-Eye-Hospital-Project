-- Database Initialization Script
-- Run this in your PostgreSQL tool (e.g., pgAdmin or psql)

-- 1. Create Database (Run this separately if needed, or unsure)
-- CREATE DATABASE eye_hospital_project;

-- 2. Connect to the database
-- \c eye_hospital_project

-- 3. Create Tables
-- Roles: admin, reception, screening1, screening2, doctor, pharmacy
CREATE TABLE IF NOT EXISTS users (
  id SERIAL PRIMARY KEY,
  username VARCHAR(50) UNIQUE NOT NULL,
  password_hash TEXT NOT NULL,
  role VARCHAR(20) NOT NULL, 
  full_name VARCHAR(100),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS patients (
  id SERIAL PRIMARY KEY,
  mr_number VARCHAR(20) UNIQUE, -- Medical Record Number
  name VARCHAR(100) NOT NULL,
  age INTEGER,
  gender VARCHAR(10),
  contact VARCHAR(20),
  city VARCHAR(50),
  address TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Workflow Stages: reception, screening1, screening2, doctor, pharmacy, completed
CREATE TABLE IF NOT EXISTS visits (
  id SERIAL PRIMARY KEY,
  patient_id INTEGER REFERENCES patients(id),
  visit_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  current_stage VARCHAR(20) DEFAULT 'reception', 
  status VARCHAR(20) DEFAULT 'active', -- 'active', 'completed', 'cancelled'
  doctor_name VARCHAR(100),
  notes TEXT
);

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
  other_exams JSONB, -- Retinoscopy, IOP, etc.
  diagnosis TEXT,
  optometrist_name VARCHAR(100),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS screening_two_records (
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
);

CREATE TABLE IF NOT EXISTS doctor_records (
  id SERIAL PRIMARY KEY,
  visit_id INTEGER REFERENCES visits(id),
  patient_id INTEGER REFERENCES patients(id),
  diagnosis TEXT,
  prescription JSONB,
  advice TEXT,
  follow_up DATE,
  doctor_name VARCHAR(100),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 4. Insert Mock Users for Testing
INSERT INTO users (username, password_hash, role, full_name) VALUES 
('admin', 'admin123', 'admin', 'System Administrator'),
('reception', 'reception123', 'reception', 'Reception Desk'),
('screen1', 'screen123', 'screening1', 'Screening Room 1'),
('screen2', 'screen123', 'screening2', 'Screening Room 2'),
('doctor', 'doctor123', 'doctor', 'Dr. Smith'),
('pharmacy', 'pharmacy123', 'pharmacy', 'Pharmacy Staff')
ON CONFLICT (username) DO NOTHING;

-- 5. Staff Management Tables

CREATE TABLE IF NOT EXISTS staff (
  id SERIAL PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  role VARCHAR(50) NOT NULL, -- 'doctor', 'nurse', 'receptionist', 'pharmacist', 'admin', 'other'
  email VARCHAR(100) UNIQUE,
  phone VARCHAR(20),
  address TEXT,
  joining_date DATE,
  salary DECIMAL(10, 2),
  emergency_contact_name VARCHAR(100),
  emergency_contact_phone VARCHAR(20),
  department VARCHAR(50),
  status VARCHAR(20) DEFAULT 'Active', -- 'Active', 'Inactive', 'On Leave'
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS attendance (
  id SERIAL PRIMARY KEY,
  staff_id INTEGER REFERENCES staff(id),
  date DATE DEFAULT CURRENT_DATE,
  check_in_time TIMESTAMP,
  check_out_time TIMESTAMP,
  status VARCHAR(20) DEFAULT 'Present', -- 'Present', 'Absent', 'Half Day'
  notes TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS leaves (
  id SERIAL PRIMARY KEY,
  staff_id INTEGER REFERENCES staff(id),
  leave_type VARCHAR(50), -- 'Sick', 'Casual', 'Vacation', 'Unpaid'
  start_date DATE NOT NULL,
  end_date DATE NOT NULL,
  reason TEXT,
  status VARCHAR(20) DEFAULT 'Pending', -- 'Pending', 'Approved', 'Rejected'
  approved_by INTEGER, -- ID of the admin/manager who approved
  applied_on TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
