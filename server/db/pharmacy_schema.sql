-- Pharmacy Module Schema

-- 1. Vendors Table
CREATE TABLE IF NOT EXISTS vendors (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    contact VARCHAR(50),
    address TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 2. Inventory Table
CREATE TABLE IF NOT EXISTS inventory (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    generic_name VARCHAR(100),
    type VARCHAR(50), -- Tablet, Syrup, Injection, etc.
    dosage VARCHAR(50), -- 500mg, 10ml
    batch_no VARCHAR(50),
    expiry_date DATE,
    stock_quantity INTEGER DEFAULT 0,
    price_per_unit DECIMAL(10, 2) DEFAULT 0.00,
    min_stock_alert INTEGER DEFAULT 10,
    tax_rate DECIMAL(5, 2) DEFAULT 0.00, -- GST %
    vendor_id INTEGER REFERENCES vendors(id),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 3. Pharmacy Transactions Table
CREATE TABLE IF NOT EXISTS pharmacy_transactions (
    id SERIAL PRIMARY KEY,
    visit_id INTEGER REFERENCES visits(id),
    patient_id INTEGER REFERENCES patients(id),
    items JSONB, -- Array of objects: { inventory_id, name, quantity, price, total }
    total_amount DECIMAL(10, 2) NOT NULL,
    discount DECIMAL(10, 2) DEFAULT 0.00,
    tax_amount DECIMAL(10, 2) DEFAULT 0.00,
    payment_mode VARCHAR(50), -- Cash, Card, UPI
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
