const express = require('express');
const router = express.Router();
const { Pool } = require('pg');
require('dotenv').config();

const pool = new Pool({
    user: process.env.DB_USER || 'postgres',
    host: process.env.DB_HOST || '127.0.0.1',
    database: process.env.DB_NAME || 'eye_hospital_db',
    password: process.env.DB_PASSWORD || 'password',
    port: parseInt(process.env.DB_PORT || '5432'),
});

// --- STAFF MANAGEMENT ---

// Register New Staff
router.post('/register', async (req, res) => {
    try {
        const { name, role, email, phone, address, joining_date, salary, emergency_contact_name, emergency_contact_phone, department, specialization, schedule } = req.body;

        const result = await pool.query(
            `INSERT INTO staff (name, role, email, phone, address, joining_date, salary, emergency_contact_name, emergency_contact_phone, department, specialization, schedule) 
             VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12) RETURNING *`,
            [name, role, email, phone, address, joining_date, salary, emergency_contact_name, emergency_contact_phone, department, specialization, schedule]
        );
        res.json(result.rows[0]);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: err.message });
    }
});

// Get All Staff
router.get('/', async (req, res) => {
    try {
        const result = await pool.query('SELECT * FROM staff ORDER BY name ASC');
        res.json(result.rows);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: err.message });
    }
});

// --- ATTENDANCE ---

// Check In
router.post('/attendance/checkin', async (req, res) => {
    try {
        const { staff_id } = req.body;
        // Check if already checked in today
        const existing = await pool.query(
            "SELECT * FROM attendance WHERE staff_id = $1 AND date = CURRENT_DATE",
            [staff_id]
        );

        if (existing.rows.length > 0) {
            return res.status(400).json({ error: "Already checked in today." });
        }

        const result = await pool.query(
            `INSERT INTO attendance (staff_id, check_in_time) 
             VALUES ($1, CURRENT_TIMESTAMP) RETURNING *`,
            [staff_id]
        );
        res.json(result.rows[0]);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: err.message });
    }
});

// Check Out
router.post('/attendance/checkout', async (req, res) => {
    try {
        const { staff_id } = req.body;
        const result = await pool.query(
            `UPDATE attendance 
             SET check_out_time = CURRENT_TIMESTAMP 
             WHERE staff_id = $1 AND date = CURRENT_DATE 
             RETURNING *`,
            [staff_id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({ error: "No check-in record found for today." });
        }

        res.json(result.rows[0]);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: err.message });
    }
});

// Get Attendance History
router.get('/attendance/:staff_id', async (req, res) => {
    try {
        const { staff_id } = req.params;
        const result = await pool.query(
            'SELECT * FROM attendance WHERE staff_id = $1 ORDER BY date DESC',
            [staff_id]
        );
        res.json(result.rows);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: err.message });
    }
});


// --- LEAVES ---

// Apply for Leave
router.post('/leave/apply', async (req, res) => {
    try {
        const { staff_id, leave_type, start_date, end_date, reason } = req.body;
        const result = await pool.query(
            `INSERT INTO leaves (staff_id, leave_type, start_date, end_date, reason) 
             VALUES ($1, $2, $3, $4, $5) RETURNING *`,
            [staff_id, leave_type, start_date, end_date, reason]
        );
        res.json(result.rows[0]);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: err.message });
    }
});

// Get Leaves for Staff
router.get('/leave/:staff_id', async (req, res) => {
    try {
        const { staff_id } = req.params;
        const result = await pool.query(
            'SELECT * FROM leaves WHERE staff_id = $1 ORDER BY applied_on DESC',
            [staff_id]
        );
        res.json(result.rows);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: err.message });
    }
});

// Get All Leaves (For Admin)
router.get('/leaves/all', async (req, res) => {
    try {
        const result = await pool.query(
            `SELECT l.*, s.name as staff_name 
             FROM leaves l 
             JOIN staff s ON l.staff_id = s.id 
             ORDER BY l.applied_on DESC`
        );
        res.json(result.rows);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: err.message });
    }
});

// Update Leave Status
router.put('/leave/:id/status', async (req, res) => {
    try {
        const { id } = req.params;
        const { status, approved_by } = req.body;
        const result = await pool.query(
            'UPDATE leaves SET status = $1, approved_by = $2 WHERE id = $3 RETURNING *',
            [status, approved_by, id]
        );
        res.json(result.rows[0]);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: err.message });
    }
});

module.exports = router;
