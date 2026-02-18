const express = require('express');
const router = express.Router();
const { Pool } = require('pg');
const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '../.env') });

const pool = new Pool({
    user: process.env.DB_USER || 'postgres',
    host: process.env.DB_HOST || 'localhost',
    database: process.env.DB_NAME || 'eye_hospital_db',
    password: process.env.DB_PASSWORD || 'password',
    port: process.env.DB_PORT || 5432,
});

// Helper for date ranges
const getDateRange = (period) => {
    const end = new Date(); // Current date/time
    const start = new Date();
    start.setHours(0, 0, 0, 0); // Start of today by default

    // Note: In a real app, 'period' would adjust 'start'
    // For this MVP, we might default to "Today" or accept 'startDate'/'endDate' query params
    // Let's rely on query params from the frontend for flexibility
    return { start, end };
};

// GET /api/reports/stats - Overall Dashboard Stats
router.get('/stats', async (req, res) => {
    try {
        const { startDate, endDate } = req.query;
        // Default to today if not provided
        const safeStart = startDate || new Date().toISOString().split('T')[0];
        const safeEnd = endDate || new Date().toISOString().split('T')[0];

        const query = `
            SELECT 
                COUNT(*) as total_visits,
                COUNT(CASE WHEN visit_type = 'new' THEN 1 END) as new_patients,
                COUNT(CASE WHEN visit_type = 'followup' THEN 1 END) as followups,
                COALESCE(SUM(fee), 0) as total_revenue
            FROM visits 
            WHERE date(visit_date) >= $1 AND date(visit_date) <= $2
        `;

        const result = await pool.query(query, [safeStart, safeEnd]);
        res.json({ success: true, data: result.rows[0] });
    } catch (err) {
        console.error(err);
        res.status(500).json({ success: false, message: 'Server error' });
    }
});

// GET /api/reports/financial - Revenue by Payment Mode
router.get('/financial', async (req, res) => {
    try {
        const { startDate, endDate } = req.query;
        const safeStart = startDate || new Date().toISOString().split('T')[0];
        const safeEnd = endDate || new Date().toISOString().split('T')[0];

        // Including Pharmacy revenue would require joining pharmacy_transactions
        // For now, let's aggregate visit fees by mode
        const query = `
            SELECT 
                payment_mode,
                COUNT(*) as count,
                SUM(fee) as total
            FROM visits
            WHERE date(visit_date) >= $1 AND date(visit_date) <= $2
            GROUP BY payment_mode
        `;
        const result = await pool.query(query, [safeStart, safeEnd]);
        res.json({ success: true, data: result.rows });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
});

// GET /api/reports/demographics - Age/Gender Distribution
router.get('/demographics', async (req, res) => {
    try {
        const { startDate, endDate } = req.query;
        const safeStart = startDate || new Date().toISOString().split('T')[0];
        const safeEnd = endDate || new Date().toISOString().split('T')[0];

        // Gender Distribution
        const genderQuery = `
            SELECT p.gender, COUNT(*) as count 
            FROM visits v
            JOIN patients p ON v.patient_id = p.id
            WHERE date(v.visit_date) >= $1 AND date(v.visit_date) <= $2
            GROUP BY p.gender
        `;
        const genderRes = await pool.query(genderQuery, [safeStart, safeEnd]);

        // Age Groups (Simple buckets)
        const ageQuery = `
            SELECT 
                CASE 
                    WHEN p.age < 18 THEN 'Child (0-17)'
                    WHEN p.age BETWEEN 18 AND 40 THEN 'Adult (18-40)'
                    WHEN p.age BETWEEN 41 AND 60 THEN 'Middle Age (41-60)'
                    ELSE 'Senior (60+)'
                END as age_group,
                COUNT(*) as count
            FROM visits v
            JOIN patients p ON v.patient_id = p.id
            WHERE date(v.visit_date) >= $1 AND date(v.visit_date) <= $2
            GROUP BY age_group
            ORDER BY age_group
        `;
        const ageRes = await pool.query(ageQuery, [safeStart, safeEnd]);

        res.json({
            success: true,
            genderData: genderRes.rows,
            ageData: ageRes.rows
        });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
});

// GET /api/reports/doctors - Doctor Performance
router.get('/doctors', async (req, res) => {
    try {
        const { startDate, endDate } = req.query;
        const safeStart = startDate || new Date().toISOString().split('T')[0];
        const safeEnd = endDate || new Date().toISOString().split('T')[0];

        const query = `
            SELECT 
                doctor_name,
                COUNT(*) as visits_count
            FROM visits
            WHERE date(visit_date) >= $1 AND date(visit_date) <= $2 
            AND doctor_name IS NOT NULL
            GROUP BY doctor_name
            ORDER BY visits_count DESC
        `;
        const result = await pool.query(query, [safeStart, safeEnd]);
        res.json({ success: true, data: result.rows });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
});

module.exports = router;
