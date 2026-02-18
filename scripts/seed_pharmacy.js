const { Pool } = require('../server/node_modules/pg');
const path = require('path');
require('../server/node_modules/dotenv').config({ path: path.resolve(__dirname, '../server/.env') });

const pool = new Pool({
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    host: process.env.DB_HOST,
    port: process.env.DB_PORT,
    database: process.env.DB_NAME,
});

async function seed() {
    try {
        const client = await pool.connect();
        console.log('Seeding Pharmacy Data...');

        // 1. Vendors
        const vendors = [
            { name: 'Apollo Pharmacy Supplies', contact: '9876543210', address: 'Hyderabad, TG' },
            { name: 'MedPlus Distributors', contact: '9988776655', address: 'Secunderabad, TG' },
            { name: 'Hetero Drugs', contact: '8877665544', address: 'Balanagar, TG' }
        ];

        for (const v of vendors) {
            await client.query(
                'INSERT INTO vendors (name, contact, address) VALUES ($1, $2, $3) ON CONFLICT DO NOTHING',
                [v.name, v.contact, v.address]
            );
        }
        console.log('Vendors added.');

        // Get Vendor IDs
        const vRes = await client.query('SELECT * FROM vendors');
        const vMap = {};
        vRes.rows.forEach(r => vMap[r.name] = r.id);

        // 2. Medicines (Inventory)
        const meds = [
            { name: 'Moxifloxacin Eye Drops', generic: 'Moxifloxacin', type: 'Drops', dosage: '0.5% w/v', stock: 50, price: 120, vendor: 'Apollo Pharmacy Supplies' },
            { name: 'Carboxymethylcellulose', generic: 'Refresh Tears', type: 'Drops', dosage: '0.5%', stock: 100, price: 150, vendor: 'MedPlus Distributors' },
            { name: 'Paracetamol 500mg', generic: 'Paracetamol', type: 'Tablet', dosage: '500mg', stock: 500, price: 2, vendor: 'Hetero Drugs' },
            { name: 'Prednisolone Acetate', generic: 'Pred Forte', type: 'Drops', dosage: '1%', stock: 30, price: 210, vendor: 'Apollo Pharmacy Supplies' },
            { name: 'Timolol Maleate', generic: 'Timolol', type: 'Drops', dosage: '0.5%', stock: 40, price: 90, vendor: 'MedPlus Distributors' },
            { name: 'Ciprofloxacin Eye Ointment', generic: 'Ciprofloxacin', type: 'Ointment', dosage: '0.3%', stock: 25, price: 45, vendor: 'Hetero Drugs' }
        ];

        for (const m of meds) {
            const vendorId = vMap[m.vendor] || vRes.rows[0].id;
            await client.query(`
            INSERT INTO inventory (name, generic_name, type, dosage, batch_no, expiry_date, stock_quantity, price_per_unit, min_stock_alert, vendor_id, tax_rate)
            VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)
        `, [m.name, m.generic, m.type, m.dosage, 'BATCH-' + Math.floor(Math.random() * 1000), '2026-12-31', m.stock, m.price, 10, vendorId, 18.0]);
        }

        console.log('Medicines added.');
        client.release();
    } catch (err) {
        console.error(err);
    } finally {
        pool.end();
    }
}

seed();
