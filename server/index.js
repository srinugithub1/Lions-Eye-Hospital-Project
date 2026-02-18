const express = require('express');
const cors = require('cors');
const { Pool } = require('pg');
const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '.env') });

const app = express();
const port = process.env.PORT || 5000;

// Middleware
app.use(cors({ origin: '*' })); // Allow all origins
app.use((req, res, next) => {
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.url}`);
  next();
});
app.use(express.json());

// Database Connection
const pool = new Pool({
  user: process.env.DB_USER || 'postgres',
  host: process.env.DB_HOST || 'localhost',
  database: process.env.DB_NAME || 'eye_hospital_db',
  password: process.env.DB_PASSWORD || 'password',
  port: process.env.DB_PORT || 5432,
});

// Test DB Connection
pool.connect((err, client, release) => {
  if (err) {
    return console.error('Error acquiring client', err.stack);
  }
  client.query('SELECT NOW()', (err, result) => {
    release();
    if (err) {
      return console.error('Error executing query', err.stack);
    }
    console.log('Connected to Database');

    // Auto-migration for new columns
    const migrateSql = `
      ALTER TABLE visits ADD COLUMN IF NOT EXISTS doctor_name VARCHAR(100);
      ALTER TABLE visits ADD COLUMN IF NOT EXISTS payment_mode VARCHAR(50) DEFAULT 'Cash';
    `;
    pool.query(migrateSql).catch(e => console.error("Migration Error:", e));
  });
});

// Routes
const staffRoutes = require('./routes/staff');
const reportsRoutes = require('./routes/reports');

app.use('/api/staff', staffRoutes);
app.use('/api/reports', reportsRoutes);

app.get('/', (req, res) => {
  res.send('Eye Hospital Management System API');
});

// Health Check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date() });
});

// Login Endpoint
app.post('/api/login', async (req, res) => {
  const { username, password } = req.body;

  try {
    const result = await pool.query('SELECT * FROM users WHERE username = $1', [username]);

    if (result.rows.length === 0) {
      return res.json({ success: false, message: 'User not found' });
    }

    const user = result.rows[0];

    // Simple password check (PSA: In production, use bcrypt)
    if (user.password_hash === password) {
      res.json({
        success: true,
        user: {
          id: user.id,
          username: user.username,
          role: user.role,
          full_name: user.full_name
        }
      });
    } else {
      res.json({ success: false, message: 'Invalid credentials' });
    }
  } catch (err) {
    console.error('LOGIN ERROR:', err);
    res.status(500).json({ success: false, message: 'Server error: ' + err.message });
  }
});

// Get Available Doctors
app.get('/api/doctors', async (req, res) => {
  try {
    const result = await pool.query("SELECT * FROM staff WHERE role = 'doctor' AND status = 'Active'");
    const doctors = result.rows.map(doc => ({
      id: doc.id,
      name: doc.name,
      role: doc.specialization || 'General Ophthalmology', // Fallback
      schedule: doc.schedule || '09:00 AM - 05:00 PM', // Fallback
      status: 'Available' // Assuming active staff are available
    }));
    res.json({ success: true, doctors });
  } catch (err) {
    console.error('FETCH DOCTORS ERROR:', err);
    res.status(500).json({ success: false, message: 'Failed to fetch doctors' });
  }
});

// Search Patient Endpoint
app.get('/api/search-patient', async (req, res) => {
  try {
    const { query } = req.query;
    if (!query) return res.json({ success: false, message: 'Query required' });

    const sql = `
            SELECT * FROM patients 
            WHERE mr_number ILIKE $1 OR contact ILIKE $1 OR name ILIKE $1
            LIMIT 5
        `;
    const result = await pool.query(sql, [`%${query}%`]);
    res.json({ success: true, patients: result.rows });
  } catch (err) {
    console.error('SEARCH ERROR:', err);
    res.status(500).json({ success: false, message: 'Search failed' });
  }
});

// Get Patient Visit History
app.get('/api/patients/:id/visits', async (req, res) => {
  try {
    const { id } = req.params;
    const query = `
            SELECT v.id as "visitId", v.visit_date, v.visit_type, v.doctor_name, v.diagnosis, v.status, v.fee
            FROM visits v
            WHERE v.patient_id = $1
            ORDER BY v.visit_date DESC
        `;
    const result = await pool.query(query, [id]);
    res.json({ success: true, visits: result.rows });
  } catch (err) {
    console.error('FETCH VISITS ERROR:', err);
    res.status(500).json({ success: false, message: 'Failed to fetch visits' });
  }
});

// Register Patient Endpoint
app.post('/api/register', async (req, res) => {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    const { name, age, gender, phone, address, email, type, fee, mrType, assignedDoctor, paymentMode } = req.body;
    let { mrNo } = req.body; // Can be empty if new

    // 1. Generate MR Number if not provided
    if (!mrNo) {
      // Count existing patients to generate next P-X or NP-X
      // Ideally this should use a sequence, but for simplicity:
      const prefix = mrType === 'paid' ? 'P-' : 'NP-';
      const countRes = await client.query("SELECT COUNT(*) FROM patients WHERE mr_number LIKE $1", [prefix + '%']);
      const count = parseInt(countRes.rows[0].count, 10) + 1;
      mrNo = `${prefix}${count}`;
    }

    // 2. Insert/Update Patient
    let patientId;
    const checkPatient = await client.query('SELECT id FROM patients WHERE mr_number = $1', [mrNo]);

    if (checkPatient.rows.length > 0) {
      patientId = checkPatient.rows[0].id;
      // Update details if needed (optional)
      await client.query(
        'UPDATE patients SET name=$2, age=$3, gender=$4, contact=$5, address=$6, email=$7 WHERE id=$1',
        [patientId, name, age, gender, phone, address, email]
      );
    } else {
      const insertPatient = await client.query(
        'INSERT INTO patients (mr_number, name, age, gender, contact, address, city, email) VALUES ($1, $2, $3, $4, $5, $6, $7, $8) RETURNING id',
        [mrNo, name, age, gender, phone, address, 'Hyderabad', email]
      );
      patientId = insertPatient.rows[0].id;
    }

    // 3. Generate OP Number (Daily Reset Logic ideally, but continuous for now or simple count)
    // Get count of visits today for OP number
    const today = new Date().toISOString().split('T')[0];
    const opCountRes = await client.query("SELECT COUNT(*) FROM visits WHERE date(visit_date) = $1", [today]);
    const opCount = parseInt(opCountRes.rows[0].count, 10) + 1;
    const opNumber = `OP-${opCount}`;

    // 4. Create Visit
    await client.query(
      'INSERT INTO visits (patient_id, op_number, visit_type, fee, current_stage, status, doctor_name, payment_mode) VALUES ($1, $2, $3, $4, $5, $6, $7, $8)',
      [patientId, opNumber, type, fee, 'screening1', 'active', assignedDoctor, paymentMode]
    );

    await client.query('COMMIT');

    res.json({ success: true, opNumber, mrNo, patientId });

  } catch (err) {
    await client.query('ROLLBACK');
    console.error('REGISTRATION ERROR:', err);
    res.status(500).json({ success: false, message: 'Registration failed: ' + err.message });
  } finally {
    client.release();
  }
});

// Dashboard Endpoint
app.get('/api/dashboard', async (req, res) => {
  try {
    const today = new Date().toISOString().split('T')[0];

    // Get Stats
    const statsQuery = `
      SELECT 
        COUNT(*) as total,
        COUNT(CASE WHEN p.mr_number LIKE 'P-%' THEN 1 END) as paid,
        COUNT(CASE WHEN p.mr_number LIKE 'NP-%' THEN 1 END) as non_paid,
        COALESCE(SUM(v.fee), 0) as revenue
      FROM visits v
      JOIN patients p ON v.patient_id = p.id
      WHERE date(v.visit_date) = $1
    `;
    const statsRes = await pool.query(statsQuery, [today]);

    // Get Patient List
    const listQuery = `
      SELECT v.id as "visitId", p.id as "patientId", v.op_number as "opNo", p.name, p.mr_number as "mrNo", 
      v.visit_type as type, v.fee, v.status,
      v.current_stage,
      p.age, p.gender, p.contact as "phone",
      to_char(v.visit_date, 'HH12:MI AM') as time
      FROM visits v
      JOIN patients p ON v.patient_id = p.id
      WHERE date(v.visit_date) = $1
      ORDER BY v.id DESC
    `;
    const listRes = await pool.query(listQuery, [today]);
    console.log('Dashboard Params:', today);
    console.log('Dashboard Rows:', listRes.rows.length);
    if (listRes.rows.length > 0) console.log('First Row Stage:', listRes.rows[0].current_stage);

    res.json({
      success: true,
      stats: {
        total: parseInt(statsRes.rows[0].total),
        paid: parseInt(statsRes.rows[0].paid),
        nonPaid: parseInt(statsRes.rows[0].non_paid),
        revenue: parseFloat(statsRes.rows[0].revenue)
      },
      registrations: listRes.rows
    });
  } catch (err) {
    console.error('DASHBOARD ERROR:', err);
    res.status(500).json({ success: false, message: 'Dashboard load failed: ' + err.message });
  }
});

// Screening Queue Endpoint
app.get('/api/screening/queue', async (req, res) => {
  try {
    const today = new Date().toISOString().split('T')[0];
    const query = `
      SELECT v.id as "visitId", v.op_number as "opNo", p.mr_number as "mrNo", p.name,
      p.age, p.gender, p.contact as phone, v.visit_type as type, v.status
      FROM visits v
      JOIN patients p ON v.patient_id = p.id
      WHERE date(v.visit_date) = $1 AND v.current_stage = 'screening1'
      ORDER BY v.id ASC
      `;
    const result = await pool.query(query, [today]);
    res.json({ success: true, queue: result.rows });
  } catch (err) {
    console.error('SCREENING QUEUE ERROR:', err);
    res.status(500).json({ success: false, message: 'Queue load failed' });
  }
});

// Submit Screening Data Endpoint
app.post('/api/screening/submit', async (req, res) => {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const { visitId, patientId, formData } = req.body;

    // 1. Insert Clinical Record
    // We store structured data as JSONB for flexibility with the complex form provided
    const query = `
      INSERT INTO clinical_records
      (visit_id, patient_id, history, chief_complaint, surgeries_performed, visual_acuity_data, drawing_od, drawing_os, other_exams, diagnosis, optometrist_name)
    VALUES($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)
      `;

    // Extracting parts from the flat formData to structured JSONs
    const history = {
      htn: formData.htn, dm: formData.dm, asthma: formData.asthma,
      tb: formData.tb, thyroid: formData.thyroid, cad: formData.cad, allergy: formData.allergy
    };

    const visualAcuity = {
      od: {
        unaidedDistance: formData.unaidedDistanceOD, unaidedNear: formData.unaidedNearOD,
        withGlassesDistance: formData.withGlassesDistanceOD, withGlassesNear: formData.withGlassesNearOD,
        pinHole: formData.withPinHoleOD
      },
      os: {
        unaidedDistance: formData.unaidedDistanceOS, unaidedNear: formData.unaidedNearOS,
        withGlassesDistance: formData.withGlassesDistanceOS, withGlassesNear: formData.withGlassesNearOS,
        pinHole: formData.withPinHoleOS
      }
    };

    const otherExams = {
      retinoscopyDry: formData.retinoscopyDry, cycloplegic: formData.cycloplegic,
      acceptanceDistance: formData.acceptanceDistance, acceptanceNear: formData.acceptanceNear,
      diplopia: formData.diplopia, iopTime: formData.iopTime,
      lacrimal: {
        od: { watering: formData.wateringOD, regurgitation: formData.regurgitationOD, discharge: formData.dischargeOD },
        os: { watering: formData.wateringOS, regurgitation: formData.regurgitationOS, discharge: formData.dischargeOS }
      },
      syringing: { od: formData.syringingOD, os: formData.syringingOS },
      gonioscopy: formData.gonioscopy, pam: formData.pam, colourVision: formData.colourVision,
      amsler: formData.amsler, lagophthalmos: formData.lagophthalmos, others: formData.others
    };

    await client.query(query, [
      visitId, patientId,
      JSON.stringify(history),
      formData.chiefComplaint,
      formData.surgeriesPerformed,
      JSON.stringify(visualAcuity),
      formData.drawingOD, // Expecting Base64
      formData.drawingOS, // Expecting Base64
      JSON.stringify(otherExams),
      formData.diagnosis,
      formData.optometristName
    ]);

    // 2. Update Visit Status -> Move to Screening 2
    await client.query("UPDATE visits SET current_stage = 'screening2', status = 'waiting_screening2' WHERE id = $1", [visitId]);

    await client.query('COMMIT');
    res.json({ success: true });

  } catch (err) {
    await client.query('ROLLBACK');
    console.error('SCREENING SUBMIT ERROR:', err);
    res.status(500).json({ success: false, message: 'Submission failed' });
  } finally {
    client.release();
  }
});

// Get Screening 1 Data for a Visit
app.get('/api/screening/visit/:visitId', async (req, res) => {
  try {
    const { visitId } = req.params;
    const query = `
    SELECT * FROM clinical_records WHERE visit_id = $1
      `;
    const result = await pool.query(query, [visitId]);

    if (result.rows.length === 0) {
      return res.json({ success: false, message: 'No screening records found' });
    }

    res.json({ success: true, data: result.rows[0] });
  } catch (err) {
    console.error('FETCH SCREENING 1 ERROR:', err);
    res.status(500).json({ success: false, message: 'Fetch failed' });
  }
});

// --- SCREENING 2 ENDPOINTS ---

// Screening 2 Queue
app.get('/api/screening-two/queue', async (req, res) => {
  try {
    const today = new Date().toISOString().split('T')[0];
    const query = `
      SELECT v.id as "visitId", v.op_number as "opNo", p.mr_number as "mrNo", p.name,
      p.age, p.gender, p.contact as phone, v.visit_type as type, v.status, p.id as "patientId"
      FROM visits v
      JOIN patients p ON v.patient_id = p.id
      WHERE date(v.visit_date) = $1 AND v.current_stage = 'screening2'
      ORDER BY v.id ASC
      `;
    const result = await pool.query(query, [today]);
    res.json({ success: true, queue: result.rows });
  } catch (err) {
    console.error('SCREENING 2 QUEUE ERROR:', err);
    res.status(500).json({ success: false, message: 'Queue load failed' });
  }
});

// Submit Screening 2 Data
app.post('/api/screening-two/submit', async (req, res) => {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const { visitId, patientId, formData } = req.body;

    // Structured JSONs from flat formData
    const externalExam = {
      ocularMotility: formData.ocularMotility, lids: formData.lids, otherAdnexae: formData.otherAdnexae,
      sclera: formData.sclera, conjunctiva: formData.conjunctiva, cornea: formData.cornea,
      anteriorChamber: formData.anteriorChamber, iris: formData.iris, pupilRapd: formData.pupilRapd,
      pupilOthers: formData.pupilOthers, lens: { cataract: formData.lensCataract, subluxated: formData.lensSubluxated, dislocated: formData.lensDislocated, others: formData.lensOthers },
      posteriorCapsule: formData.posteriorCapsule
    };

    const diagrams = {
      lidsOD: formData.lidsOD, lidsOS: formData.lidsOS,
      corneaOD: formData.corneaOD, corneaOS: formData.corneaOS,
      lensOD: formData.lensOD, lensOS: formData.lensOS,
      fundusOD: formData.fundusOD, fundusOS: formData.fundusOS,
      opticDiscOD: formData.opticDiscOD, opticDiscOS: formData.opticDiscOS,
      diagnosisOD: formData.diagnosisOD, diagnosisOS: formData.diagnosisOS
    };

    const fundusExam = {
      media: formData.fundusMedia, vessels: formData.fundusVessels, macula: formData.fundusMacula,
      periphery: formData.fundusPeriphery, others: formData.fundusOthers,
      slBiomicroscopy: formData.slBiomicroscopy, vitreousHaze: formData.vitreousHaze, opticDisc: formData.opticDisc
    };

    const diagnosisDetails = {
      diagnosis: formData.diagnosis, differential: formData.differentialDiagnosis, treatment: formData.treatmentAdvised
    };

    const investigations = {
      plan: formData.planOfManagement,
      bp: formData.bloodPressure, rbs: formData.diabeticRbs, urine: formData.urineSugar,
      keratometry: { res: formData.keratometry, re: formData.keratometryRE, le: formData.keratometryLE },
      ascan: { al: formData.ascanAL, pciol: formData.ascanPCIOL, aciol: formData.ascanACIOL }
    };

    const financial = {
      followUp: formData.followUp, prognosis: formData.prognosis,
      package: formData.packageAmount, advance: formData.advanceAmount, balance: formData.balanceAmount,
      accountant: formData.accountant
    };

    const query = `
      INSERT INTO screening_two_records
      (visit_id, patient_id, external_exam, diagrams, fundus_exam, diagnosis_details, investigations, financial_details, technician_name)
    VALUES($1, $2, $3, $4, $5, $6, $7, $8, $9)
      `;

    await client.query(query, [
      visitId, patientId,
      JSON.stringify(externalExam),
      JSON.stringify(diagrams),
      JSON.stringify(fundusExam),
      JSON.stringify(diagnosisDetails),
      JSON.stringify(investigations),
      JSON.stringify(financial),
      formData.doctorName
    ]);

    // 2. Update Visit Status -> Move to Doctor
    await client.query("UPDATE visits SET current_stage = 'doctor', status = 'waiting_doctor' WHERE id = $1", [visitId]);

    await client.query('COMMIT');
    res.json({ success: true });

  } catch (err) {
    await client.query('ROLLBACK');
    console.error('SCREENING 2 SUBMIT ERROR:', err);
    res.status(500).json({ success: false, message: 'Submission failed' });
  } finally {
    client.release();
  }
});

// --- DOCTOR ENDPOINTS ---

// Doctor Queue
app.get('/api/doctor/queue', async (req, res) => {
  try {
    const today = new Date().toISOString().split('T')[0];
    const query = `
      SELECT v.id as "visitId", v.op_number as "opNo", p.mr_number as "mrNo", p.name,
      p.age, p.gender, p.contact as phone, v.visit_type as type, v.status, p.id as "patientId"
      FROM visits v
      JOIN patients p ON v.patient_id = p.id
      WHERE date(v.visit_date) = $1 AND v.current_stage = 'doctor'
      ORDER BY v.id ASC
    `;
    const result = await pool.query(query, [today]);
    res.json({ success: true, queue: result.rows });
  } catch (err) {
    console.error('DOCTOR QUEUE ERROR:', err);
    res.status(500).json({ success: false, message: 'Queue load failed' });
  }
});

// Get Full Patient History (Screening 1 + Screening 2)
app.get('/api/doctor/full-history/:visitId', async (req, res) => {
  try {
    const { visitId } = req.params;

    // Fetch Screening 1
    const s1Query = `SELECT * FROM clinical_records WHERE visit_id = $1`;
    const s1Result = await pool.query(s1Query, [visitId]); // Changed 'client' to 'pool'

    // Fetch Screening 2
    const s2Query = `SELECT * FROM screening_two_records WHERE visit_id = $1`;
    const s2Result = await pool.query(s2Query, [visitId]); // Changed 'client' to 'pool'

    res.json({
      success: true,
      screening1: s1Result.rows[0] || null,
      screening2: s2Result.rows[0] || null
    });

  } catch (err) {
    console.error('FULL HISTORY ERROR:', err);
    res.status(500).json({ success: false, message: 'History fetch failed' });
  }
});

// Submit Doctor Diagnosis & Prescription
app.post('/api/doctor/submit', async (req, res) => {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const { visitId, patientId, diagnosis, prescription, advice, followUp, doctorName } = req.body;

    const query = `
      INSERT INTO doctor_records
      (visit_id, patient_id, diagnosis, prescription, advice, follow_up, doctor_name)
    VALUES($1, $2, $3, $4, $5, $6, $7)
    `;

    await client.query(query, [
      visitId, patientId, diagnosis,
      JSON.stringify(prescription), // Array of meds
      advice, followUp, doctorName
    ]);

    // 3. Update Visit Status -> Completed
    // 3. Update Visit Status -> Pharmacy
    await client.query("UPDATE visits SET current_stage = 'pharmacy', status = 'waiting_pharmacy' WHERE id = $1", [visitId]);

    await client.query('COMMIT');
    res.json({ success: true });

  } catch (err) {
    await client.query('ROLLBACK');
    console.error('DOCTOR SUBMIT ERROR:', err);
    res.status(500).json({ success: false, message: 'Make sure all fields are valid' });
  } finally {
    client.release();
  }
});

// --- PHARMACY ENDPOINTS ---

// Get Vendors
app.get('/api/pharmacy/vendors', async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM vendors ORDER BY name');
    res.json({ success: true, data: result.rows });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// Add Vendor
app.post('/api/pharmacy/vendors', async (req, res) => {
  try {
    const { name, contact, address } = req.body;
    await pool.query('INSERT INTO vendors (name, contact, address) VALUES ($1, $2, $3)', [name, contact, address]);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// Get Inventory
app.get('/api/pharmacy/inventory', async (req, res) => {
  try {
    const { low_stock, expiring } = req.query;
    let query = 'SELECT i.*, v.name as vendor_name FROM inventory i LEFT JOIN vendors v ON i.vendor_id = v.id WHERE 1=1';

    if (low_stock) query += ' AND stock_quantity <= min_stock_alert';
    if (expiring) query += " AND expiry_date <= CURRENT_DATE + INTERVAL '30 days'";

    query += ' ORDER BY i.name';
    const result = await pool.query(query);
    res.json({ success: true, data: result.rows });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// Add Inventory Item
app.post('/api/pharmacy/inventory/add', async (req, res) => {
  try {
    const { name, generic_name, type, dosage, batch_no, expiry_date, stock_quantity, price_per_unit, min_stock_alert, vendor_id, tax_rate } = req.body;

    // Validate/Sanitize numeric fields
    const safeStock = stock_quantity || 0;
    const safePrice = price_per_unit || 0;
    const safeAlert = min_stock_alert || 0;
    const safeTax = tax_rate || 0;
    const safeVendor = (vendor_id && vendor_id !== '') ? vendor_id : null;

    const query = `
      INSERT INTO inventory (name, generic_name, type, dosage, batch_no, expiry_date, stock_quantity, price_per_unit, min_stock_alert, vendor_id, tax_rate)
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)
    `;
    await pool.query(query, [name, generic_name, type, dosage, batch_no, expiry_date, safeStock, safePrice, safeAlert, safeVendor, safeTax]);
    res.json({ success: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: err.message });
  }
});

// Search Medicine (for Doctor)
app.get('/api/pharmacy/search', async (req, res) => {
  try {
    const { q } = req.query;
    // Added space before LIMIT
    const result = await pool.query("SELECT * FROM inventory WHERE name ILIKE $1 OR generic_name ILIKE $1 LIMIT 20", [`%${q}%`]);
    res.json({ success: true, data: result.rows });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// Pharmacy Billing Queue
app.get('/api/pharmacy/pending', async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT v.id as "visitId", v.op_number as "opNo", p.name, p.age, p.gender, v.status, dr.prescription
      FROM visits v
      JOIN patients p ON v.patient_id = p.id
      JOIN doctor_records dr ON dr.visit_id = v.id
      WHERE v.current_stage = 'pharmacy'
    `);
    res.json({ success: true, queue: result.rows });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// Submit Bill
app.post('/api/pharmacy/bill', async (req, res) => {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const { visitId, patientId, items, totalAmount, discount, taxAmount, paymentMode } = req.body;

    // 1. Create Transaction
    const transRes = await client.query(`
      INSERT INTO pharmacy_transactions (visit_id, patient_id, items, total_amount, discount, tax_amount, payment_mode)
      VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING id
    `, [visitId, patientId, JSON.stringify(items), totalAmount, discount, taxAmount, paymentMode]);

    // 2. Deduct Stock
    for (const item of items) {
      if (item.inventory_id) {
        await client.query('UPDATE inventory SET stock_quantity = stock_quantity - $1 WHERE id = $2', [item.quantity, item.inventory_id]);
      }
    }

    // 3. Complete Visit
    await client.query("UPDATE visits SET current_stage = 'completed', status = 'completed' WHERE id = $1", [visitId]);

    await client.query('COMMIT');
    res.json({ success: true, transactionId: transRes.rows[0].id });
  } catch (err) {
    await client.query('ROLLBACK');
    res.status(500).json({ success: false, message: err.message });
  } finally {
    client.release();
  }
});

app.listen(port, () => {
  console.log(`Server running on port ${port} `);
});
