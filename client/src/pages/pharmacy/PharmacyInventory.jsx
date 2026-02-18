import React, { useState, useEffect } from 'react';

const PharmacyInventory = () => {
    const [inventory, setInventory] = useState([]);
    const [vendors, setVendors] = useState([]);
    const [newItem, setNewItem] = useState({});
    const [showAddForm, setShowAddForm] = useState(false);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchInventory();
        fetchVendors();
    }, []);

    const fetchInventory = async () => {
        setLoading(true);
        try {
            const res = await fetch('http://localhost:5003/api/pharmacy/inventory');
            const data = await res.json();
            if (data.success) setInventory(data.data);
        } catch (err) { console.error(err); } finally { setLoading(false); }
    };

    const fetchVendors = async () => {
        try {
            const res = await fetch('http://localhost:5003/api/pharmacy/vendors');
            const data = await res.json();
            if (data.success) setVendors(data.data);
        } catch (err) { console.error(err); }
    };

    const handleAdd = async (e) => {
        e.preventDefault();
        try {
            const res = await fetch('http://localhost:5003/api/pharmacy/inventory/add', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(newItem)
            });
            const data = await res.json();
            if (data.success) {
                alert('Medicine Added Successfully!');
                fetchInventory();
                setNewItem({});
                setShowAddForm(false);
            } else {
                alert('Failed to add medicine: ' + data.message);
            }
        } catch (err) { console.error(err); }
    };

    const handleChange = (field, value) => {
        setNewItem(prev => ({ ...prev, [field]: value }));
    };

    // Calculate generic stats
    const totalItems = inventory.length;
    const lowStockItems = inventory.filter(i => i.stock_quantity < (i.min_stock_alert || 10)).length;
    const expiredItems = inventory.filter(i => i.expiry_date && new Date(i.expiry_date) < new Date()).length;

    return (
        <div className="fade-in">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
                <h2 style={{ fontSize: '1.5rem', fontWeight: 'bold' }}>Inventory ({totalItems} Items)</h2>
                <div style={{ display: 'flex', gap: '12px' }}>
                    <div className="badge" style={{ background: 'var(--attention-light)', color: 'var(--attention-dark)', fontSize: '0.9rem', display: 'flex', alignItems: 'center', gap: '6px' }}>
                        <span className="material-icons" style={{ fontSize: '16px' }}>warning</span>
                        {lowStockItems} Low Stock
                    </div>
                    <div className="badge" style={{ background: 'var(--danger-light)', color: 'var(--danger)', fontSize: '0.9rem', display: 'flex', alignItems: 'center', gap: '6px' }}>
                        <span className="material-icons" style={{ fontSize: '16px' }}>event_busy</span>
                        {expiredItems} Expired
                    </div>
                </div>
            </div>

            {/* Add New Item Button / Form */}
            <div className="card" style={{ marginBottom: '24px' }}>
                {!showAddForm ? (
                    <div className="card-body" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <div>
                            <h3 style={{ margin: '0 0 4px 0' }}>Add New Medicine</h3>
                            <p style={{ margin: 0, color: 'var(--text-muted)', fontSize: '0.9rem' }}>Record new stock purchases from vendors</p>
                        </div>
                        <button onClick={() => setShowAddForm(true)} className="btn btn-primary">
                            <span className="material-icons">add</span> Add New Item
                        </button>
                    </div>
                ) : (
                    <div className="fade-in">
                        <div className="card-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <h3 className="card-title">New Stock Entry</h3>
                            <button onClick={() => setShowAddForm(false)} className="btn btn-secondary" style={{ padding: '6px 12px' }}>
                                <span className="material-icons">close</span> Cancel
                            </button>
                        </div>
                        <div className="card-body">
                            <form onSubmit={handleAdd}>
                                <div className="grid-3">
                                    <div className="form-group"><label>Medicine Name</label><input type="text" className="form-control" value={newItem.name || ''} onChange={e => handleChange('name', e.target.value)} required /></div>
                                    <div className="form-group"><label>Generic Name</label><input type="text" className="form-control" value={newItem.generic_name || ''} onChange={e => handleChange('generic_name', e.target.value)} /></div>
                                    <div className="form-group"><label>Type</label>
                                        <select className="form-control" value={newItem.type || ''} onChange={e => handleChange('type', e.target.value)}>
                                            <option value="">Select Type</option><option>Tablet</option><option>Syrup</option><option>Injection</option><option>Drops</option><option>Ointment</option><option>Consumable</option>
                                        </select>
                                    </div>
                                    <div className="form-group"><label>Dosage</label><input type="text" className="form-control" value={newItem.dosage || ''} onChange={e => handleChange('dosage', e.target.value)} /></div>
                                    <div className="form-group"><label>Batch No</label><input type="text" className="form-control" value={newItem.batch_no || ''} onChange={e => handleChange('batch_no', e.target.value)} /></div>
                                    <div className="form-group"><label>Expiry Date</label><input type="date" className="form-control" value={newItem.expiry_date || ''} onChange={e => handleChange('expiry_date', e.target.value)} /></div>
                                    <div className="form-group"><label>Stock Quantity</label><input type="number" className="form-control" value={newItem.stock_quantity || ''} onChange={e => handleChange('stock_quantity', e.target.value)} required /></div>
                                    <div className="form-group"><label>Price Per Unit</label><input type="number" className="form-control" value={newItem.price_per_unit || ''} onChange={e => handleChange('price_per_unit', e.target.value)} /></div>
                                    <div className="form-group"><label>Vendor</label>
                                        <select className="form-control" value={newItem.vendor_id || ''} onChange={e => handleChange('vendor_id', e.target.value)}>
                                            <option value="">Select Vendor</option>
                                            {vendors.map(v => <option key={v.id} value={v.id}>{v.name}</option>)}
                                        </select>
                                    </div>
                                </div>
                                <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '16px' }}>
                                    <button type="submit" className="btn btn-primary" style={{ minWidth: '160px' }}>Save to Inventory</button>
                                </div>
                            </form>
                        </div>
                    </div>
                )}
            </div>

            {/* Inventory Table */}
            <div className="card">
                <div className="modern-table-container">
                    <table className="modern-table">
                        <thead>
                            <tr>
                                <th>Medicine Details</th>
                                <th>Batch / Vendor</th>
                                <th>Type</th>
                                <th>Expiry</th>
                                <th>Stock Status</th>
                                <th style={{ textAlign: 'right' }}>Price</th>
                            </tr>
                        </thead>
                        <tbody>
                            {loading ? (
                                <tr><td colSpan="6" style={{ textAlign: 'center', padding: '40px' }}>Loading Inventory...</td></tr>
                            ) : inventory.length === 0 ? (
                                <tr><td colSpan="6" style={{ textAlign: 'center', padding: '40px', fontStyle: 'italic' }}>Inventory is empty. Add items to get started.</td></tr>
                            ) : (
                                inventory.map((item, index) => {
                                    const isLow = item.stock_quantity < (item.min_stock_alert || 10);
                                    const isExpired = item.expiry_date && new Date(item.expiry_date) < new Date();
                                    return (
                                        <tr key={item.id || index}>
                                            <td style={{ fontWeight: 600 }}>
                                                <div style={{ color: 'var(--text-main)' }}>{item.name}</div>
                                                <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{item.generic_name} • {item.dosage}</div>
                                            </td>
                                            <td>
                                                <div style={{ fontSize: '0.85rem' }}>{item.batch_no || '-'}</div>
                                                <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{item.vendor_name || 'Own Stock'}</div>
                                            </td>
                                            <td><span className="badge" style={{ background: 'var(--bg-main)', color: 'var(--text-muted)' }}>{item.type}</span></td>
                                            <td style={{ color: isExpired ? 'var(--danger)' : 'inherit', fontWeight: isExpired ? 'bold' : 'normal' }}>
                                                {item.expiry_date ? new Date(item.expiry_date).toLocaleDateString() : '-'}
                                                {isExpired && <span className="material-icons" style={{ fontSize: '14px', verticalAlign: 'middle', marginLeft: '4px' }}>error</span>}
                                            </td>
                                            <td>
                                                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                                    <div style={{ width: '80px', height: '6px', background: '#e2e8f0', borderRadius: '4px', overflow: 'hidden' }}>
                                                        <div style={{ width: `${Math.min(item.stock_quantity, 100)}%`, height: '100%', background: isLow ? 'var(--danger)' : 'var(--success)' }} />
                                                    </div>
                                                    <span style={{ fontWeight: 'bold', color: isLow ? 'var(--danger)' : 'var(--success)' }}>{item.stock_quantity}</span>
                                                </div>
                                            </td>
                                            <td style={{ textAlign: 'right', fontWeight: 600 }}>₹{item.price_per_unit}</td>
                                        </tr>
                                    );
                                })
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

export default PharmacyInventory;
