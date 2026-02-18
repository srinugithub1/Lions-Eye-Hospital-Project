import React, { useState, useEffect } from 'react';

const PharmacyVendors = () => {
    const [vendors, setVendors] = useState([]);
    const [newVendor, setNewVendor] = useState({});
    const [showAddForm, setShowAddForm] = useState(false);

    useEffect(() => {
        fetchVendors();
    }, []);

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
            const res = await fetch('http://localhost:5003/api/pharmacy/vendors', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(newVendor)
            });
            const data = await res.json();
            if (data.success) {
                alert('Vendor Added Successfully!');
                fetchVendors();
                setNewVendor({});
                setShowAddForm(false);
            }
        } catch (err) { console.error(err); }
    };

    const handleChange = (field, value) => {
        setNewVendor(prev => ({ ...prev, [field]: value }));
    };

    return (
        <div className="fade-in">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
                <h2 style={{ fontSize: '1.5rem', fontWeight: 'bold' }}>Vendors ({vendors.length})</h2>
                <button onClick={() => setShowAddForm(!showAddForm)} className={`btn ${showAddForm ? 'btn-secondary' : 'btn-primary'}`}>
                    <span className="material-icons">{showAddForm ? 'close' : 'add'}</span>
                    {showAddForm ? 'Cancel' : 'Add Vendor'}
                </button>
            </div>

            {showAddForm && (
                <div className="card fade-in" style={{ marginBottom: '24px', borderLeft: '4px solid var(--primary)' }}>
                    <div className="card-body">
                        <h3 style={{ marginBottom: '16px' }}>New Vendor Details</h3>
                        <form onSubmit={handleAdd}>
                            <div className="grid-3">
                                <div className="form-group">
                                    <label>Vendor Name</label>
                                    <input type="text" className="form-control" placeholder="e.g. Apollo Pharma" value={newVendor.name || ''} onChange={e => handleChange('name', e.target.value)} required />
                                </div>
                                <div className="form-group">
                                    <label>Contact Person / Phone</label>
                                    <input type="text" className="form-control" placeholder="+91 9876543210" value={newVendor.contact || ''} onChange={e => handleChange('contact', e.target.value)} />
                                </div>
                                <div className="form-group">
                                    <label>Address</label>
                                    <input type="text" className="form-control" placeholder="City, State" value={newVendor.address || ''} onChange={e => handleChange('address', e.target.value)} />
                                </div>
                            </div>
                            <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '16px' }}>
                                <button type="submit" className="btn btn-primary">Save Vendor</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            <div className="grid-3">
                {vendors.map(v => (
                    <div key={v.id} className="card hover-card" style={{ height: '100%' }}>
                        <div className="card-body" style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', marginBottom: '12px' }}>
                                <div style={{ width: '40px', height: '40px', borderRadius: '8px', background: 'var(--bg-main)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-muted)' }}>
                                    <span className="material-icons">store</span>
                                </div>
                                <span className="badge" style={{ background: 'var(--success-light)', color: 'var(--success)' }}>Active</span>
                            </div>

                            <h3 style={{ fontSize: '1.1rem', marginBottom: '8px', color: 'var(--text-main)' }}>{v.name}</h3>

                            <div style={{ marginTop: 'auto' }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.9rem', color: 'var(--text-muted)', marginBottom: '4px' }}>
                                    <span className="material-icons" style={{ fontSize: '16px' }}>phone</span>
                                    {v.contact || 'No Contact'}
                                </div>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.9rem', color: 'var(--text-muted)' }}>
                                    <span className="material-icons" style={{ fontSize: '16px' }}>location_on</span>
                                    {v.address || 'No Address'}
                                </div>
                            </div>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default PharmacyVendors;
