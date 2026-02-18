import React, { useState, useEffect } from 'react';

const PharmacyBilling = () => {
    const [queue, setQueue] = useState([]);
    const [selectedPatient, setSelectedPatient] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchQueue();
    }, []);

    const fetchQueue = async () => {
        setLoading(true);
        try {
            const res = await fetch('http://localhost:5003/api/pharmacy/pending');
            const data = await res.json();
            if (data.success) setQueue(data.queue);
        } catch (err) { console.error(err); } finally { setLoading(false); }
    };

    const processBill = async () => {
        if (!selectedPatient) return;
        const meds = selectedPatient.prescription.medicines || [];
        // In a real app, prices would come from inventory. Here we use placeholders.
        const items = meds.map(p => ({
            name: p.name,
            quantity: 1, // Default to 1 unit pack for now
            price: 100, // Placeholder price
            total: 100
        }));
        const totalAmount = items.reduce((acc, item) => acc + item.total, 0);

        try {
            const res = await fetch('http://localhost:5003/api/pharmacy/bill', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    visitId: selectedPatient.visitId,
                    patientId: selectedPatient.patientId,
                    items,
                    totalAmount,
                    discount: 0,
                    taxAmount: 0,
                    paymentMode: 'Cash'
                })
            });
            const data = await res.json();
            if (data.success) {
                alert('Bill Processed and Stock Updated Successfully!');
                setSelectedPatient(null);
                fetchQueue();
            } else {
                alert('Billing Failed: ' + data.message);
            }
        } catch (err) { console.error(err); alert('Error processing bill'); }
    };

    if (selectedPatient) {
        const meds = selectedPatient.prescription.medicines || [];
        const totalAmount = meds.length * 100; // Placeholder calculation

        return (
            <div className="fade-in" style={{ paddingBottom: '40px' }}>
                <button onClick={() => setSelectedPatient(null)} className="btn btn-secondary" style={{ marginBottom: '24px' }}>
                    <span className="material-icons">arrow_back</span> Back to Queue
                </button>

                <div className="grid-2-1" style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '24px' }}>
                    {/* LEFT PANEL: PATIENT & PRESCRIPTIONS */}
                    <div className="card">
                        <div className="card-header">
                            <h2 className="card-title">Prescription Details</h2>
                            <div style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>
                                Dr. {selectedPatient.doctorName || 'Unknown'} | {new Date().toLocaleDateString()}
                            </div>
                        </div>
                        <div className="card-body">
                            {/* Patient Info Header */}
                            <div style={{ display: 'flex', gap: '16px', padding: '16px', background: 'var(--bg-main)', borderRadius: '8px', marginBottom: '20px' }}>
                                <div style={{ width: '48px', height: '48px', borderRadius: '50%', background: 'var(--primary-light)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--primary)', fontWeight: 'bold' }}>
                                    {selectedPatient.name.charAt(0)}
                                </div>
                                <div>
                                    <h3 style={{ margin: '0 0 4px 0', fontSize: '1.1rem' }}>{selectedPatient.name}</h3>
                                    <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                                        {selectedPatient.age} Y / {selectedPatient.gender} | OP: {selectedPatient.opNo}
                                    </div>
                                </div>
                            </div>

                            {/* Medicine Table */}
                            <div className="modern-table-container">
                                <table className="modern-table">
                                    <thead>
                                        <tr>
                                            <th>Medicine</th>
                                            <th>Dosage</th>
                                            <th>Freq</th>
                                            <th>Duration</th>
                                            <th style={{ textAlign: 'right' }}>Price (Est.)</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {meds.length > 0 ? meds.map((med, idx) => (
                                            <tr key={idx}>
                                                <td style={{ fontWeight: 600 }}>{med.name}</td>
                                                <td>{med.dosage}</td>
                                                <td>{med.frequency}</td>
                                                <td>{med.duration}</td>
                                                <td style={{ textAlign: 'right' }}>₹100.00</td>
                                            </tr>
                                        )) : (
                                            <tr><td colSpan="5" style={{ textAlign: 'center', fontStyle: 'italic' }}>No medicines prescribed.</td></tr>
                                        )}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </div>

                    {/* RIGHT PANEL: BILL SUMMARY */}
                    <div className="card" style={{ height: 'fit-content' }}>
                        <div className="card-header" style={{ background: 'var(--primary-light)', color: 'var(--primary)', borderBottom: '1px solid rgba(0,0,0,0.05)' }}>
                            <h2 className="card-title" style={{ color: 'var(--primary)' }}>Payment Summary</h2>
                        </div>
                        <div className="card-body">
                            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '12px', fontSize: '0.9rem' }}>
                                <span>Subtotal</span>
                                <span>₹{totalAmount}.00</span>
                            </div>
                            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '12px', fontSize: '0.9rem' }}>
                                <span>Tax (0%)</span>
                                <span>₹0.00</span>
                            </div>
                            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '12px', fontSize: '0.9rem', color: 'var(--success)' }}>
                                <span>Discount</span>
                                <span>-₹0.00</span>
                            </div>
                            <hr className="divider" />
                            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '24px', fontSize: '1.25rem', fontWeight: 'bold', color: 'var(--text-main)' }}>
                                <span>Total Payable</span>
                                <span>₹{totalAmount}.00</span>
                            </div>

                            <div className="form-group">
                                <label>Payment Mode</label>
                                <select className="form-control">
                                    <option>Cash</option>
                                    <option>UPI / QR Scan</option>
                                    <option>Card</option>
                                </select>
                            </div>

                            <button onClick={processBill} className="btn btn-primary" style={{ width: '100%', justifyContent: 'center', padding: '14px' }}>
                                <span className="material-icons">receipt</span> Generate Bill & Pay
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="fade-in">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
                <h2 style={{ fontSize: '1.5rem', fontWeight: 'bold' }}>Pharmacy Queue ({queue.length})</h2>
                <button onClick={fetchQueue} className="btn btn-ghost" title="Refresh Queue"><span className="material-icons">refresh</span></button>
            </div>

            {queue.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '60px', color: 'var(--text-muted)', background: 'white', borderRadius: '12px', border: '1px solid var(--border)' }}>
                    <span className="material-icons" style={{ fontSize: '64px', opacity: 0.3, marginBottom: '16px' }}>local_pharmacy</span>
                    <h3>No Pending Prescriptions</h3>
                    <p>Wait for doctors to prescribe medicines.</p>
                </div>
            ) : (
                <div className="grid-3">
                    {queue.map(p => (
                        <div key={p.visitId} onClick={() => setSelectedPatient(p)} className="card hover-card" style={{ cursor: 'pointer', transition: 'transform 0.2s', borderLeft: '4px solid var(--primary)' }}>
                            <div className="card-body">
                                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '12px' }}>
                                    <span style={{ fontWeight: 'bold', color: 'var(--primary)', fontSize: '1.1rem' }}>{p.opNo}</span>
                                    <span className="badge badge-new">Pending</span>
                                </div>
                                <h3 style={{ fontSize: '1.1rem', marginBottom: '8px' }}>{p.name}</h3>
                                <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                                    {p.age} Y / {p.gender}
                                </div>
                                <div style={{ marginTop: '16px', display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.85rem', color: 'var(--success)', fontWeight: '600' }}>
                                    <span className="material-icons" style={{ fontSize: '18px' }}>medication</span>
                                    {(p.prescription && p.prescription.medicines) ? p.prescription.medicines.length : 0} Medicines Prescribed
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

export default PharmacyBilling;
