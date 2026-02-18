import React, { useState, useEffect } from 'react';

import { useLocation } from 'react-router-dom';

const Registration = () => {
    const location = useLocation();
    const [consultationType, setConsultationType] = useState('new');
    const [mrType, setMrType] = useState('paid'); // 'paid' or 'non-paid'
    const [currentDate] = useState(new Date().toISOString().split('T')[0]);
    const [currentTime] = useState(new Date().toTimeString().slice(0, 5));

    // Counters
    const [opCount, setOpCount] = useState(7);
    const [paidCount, setPaidCount] = useState(5);
    const [nonPaidCount, setNonPaidCount] = useState(2);

    // Form Data
    const [formData, setFormData] = useState({
        name: '',
        age: '',
        gender: '',
        phone: '',
        address: '',
        email: ''
    });

    const [assignedDoctor, setAssignedDoctor] = useState('');
    const [doctorsList, setDoctorsList] = useState([]);
    const [paymentMode, setPaymentMode] = useState('Cash');

    useEffect(() => {
        // Fetch Doctors
        fetch('http://localhost:5003/api/doctors')
            .then(res => res.json())
            .then(data => {
                if (data.success) {
                    setDoctorsList(data.doctors);
                    // Default to first available
                    const firstAvail = data.doctors.find(d => d.status === 'Available');
                    if (firstAvail) setAssignedDoctor(firstAvail.name);
                }
            })
            .catch(err => console.error("Failed to load doctors", err));

        // Check for navigation state (New Visit for Existing Patient)
        if (location.state?.existingPatient) {
            const p = location.state.existingPatient;
            setConsultationType('followup');
            setExistingMrNo(p.mr_number);
            setFormData({
                name: p.name,
                age: p.age.toString(),
                gender: p.gender,
                phone: p.contact,
                address: p.address,
                email: p.email || ''
            });
            if (p.mr_number.startsWith('P-')) setMrType('paid');
            else setMrType('non-paid');
        }
    }, [location.state]);

    // Search State for Follow-up
    const [searchQuery, setSearchQuery] = useState('');
    const [searchResults, setSearchResults] = useState([]);
    const [existingMrNo, setExistingMrNo] = useState(null);

    // Derived State
    const generatedMrNumber = mrType === 'paid' ? `P-${paidCount + 1}` : `NP-${nonPaidCount + 1}`;
    const displayMrNumber = consultationType === 'followup' && existingMrNo ? existingMrNo : generatedMrNumber;
    const opNumber = `OP-${opCount + 1}`;

    let consultationFee = 0;
    if (mrType === 'paid') {
        consultationFee = consultationType === 'emergency' ? 500 : 300;
        if (consultationType === 'followup') consultationFee = 200;
    }

    const handleSearch = async () => {
        if (!searchQuery) return;
        try {
            const res = await fetch(`http://localhost:5003/api/search-patient?query=${searchQuery}`);
            const data = await res.json();
            if (data.success) {
                setSearchResults(data.patients);
            }
        } catch (err) {
            console.error(err);
        }
    };

    const selectPatient = (patient) => {
        setFormData({
            name: patient.name,
            age: patient.age.toString(),
            gender: patient.gender,
            phone: patient.contact,
            address: patient.address,
            email: patient.email || ''
        });
        setExistingMrNo(patient.mr_number);
        setSearchResults([]);
        setSearchQuery('');

        if (patient.mr_number.startsWith('P-')) setMrType('paid');
        else if (patient.mr_number.startsWith('NP-')) setMrType('non-paid');
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            const response = await fetch('http://localhost:5003/api/register', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    mrNo: consultationType === 'followup' ? existingMrNo : null,
                    name: formData.name,
                    age: formData.age,
                    gender: formData.gender,
                    phone: formData.phone,
                    email: formData.email,
                    address: formData.address,
                    type: consultationType,
                    fee: consultationFee,
                    mrType: mrType,
                    assignedDoctor: assignedDoctor,
                    paymentMode: paymentMode
                }),
            });

            const data = await response.json();

            if (data.success) {
                alert(`Registered Successfully!\nOP No: ${data.opNumber}\nFees: ₹${consultationFee}\nAssigned To: ${assignedDoctor}\nMode: ${paymentMode}`);
                setFormData({ name: '', age: '', gender: '', phone: '', address: '', email: '' });
                setConsultationType('new');
                setExistingMrNo(null);
                setOpCount(prev => prev + 1);
                if (consultationType !== 'followup') {
                    if (mrType === 'paid') setPaidCount(prev => prev + 1);
                    else setNonPaidCount(prev => prev + 1);
                }
            } else {
                alert('Registration Failed: ' + data.message);
            }
        } catch (err) {
            console.error(err);
            alert('Error connecting to server.');
        }
    };

    // Style Helpers
    const getCardStyle = (type) => ({
        flex: 1,
        padding: '16px',
        borderRadius: '12px',
        border: consultationType === type ? '2px solid #2563eb' : '1px solid #e2e8f0',
        background: consultationType === type ? '#eff6ff' : 'white',
        cursor: 'pointer',
        display: 'flex',
        alignItems: 'center',
        gap: '12px',
        transition: 'all 0.2s',
        boxShadow: consultationType === type ? '0 4px 6px -1px rgba(37, 99, 235, 0.1)' : 'none'
    });

    return (
        <div style={{ maxWidth: '1600px', margin: '0 auto', minHeight: 'calc(100vh - 100px)', display: 'flex', flexDirection: 'column', gap: '24px', paddingBottom: '32px' }}>

            {/* 1. TOP NAVIGATION: SERVICE TYPE */}
            <div className="grid-3" style={{ gridTemplateColumns: 'repeat(3, 1fr)', gap: '24px' }}>
                <div
                    className={`card ${consultationType === 'new' ? 'active-service-card' : ''}`}
                    onClick={() => { setConsultationType('new'); setFormData({ name: '', age: '', gender: '', phone: '', address: '', email: '' }); setExistingMrNo(null); }}
                    style={{
                        cursor: 'pointer',
                        border: consultationType === 'new' ? '2px solid var(--primary)' : '1px solid var(--border)',
                        background: consultationType === 'new' ? 'var(--primary-light)' : 'var(--surface)',
                        transition: 'all 0.3s ease'
                    }}
                >
                    <div className="card-body" style={{ display: 'flex', alignItems: 'center', gap: '16px', padding: '20px' }}>
                        <div style={{ background: 'var(--primary-light)', padding: '12px', borderRadius: '50%', color: 'var(--primary)' }}>
                            <span className="material-icons">person_add</span>
                        </div>
                        <div>
                            <div style={{ fontWeight: 700, fontSize: '1.1rem', color: 'var(--text-main)' }}>New Registration</div>
                            <div style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>Create new patient record</div>
                        </div>
                    </div>
                </div>

                <div
                    className={`card ${consultationType === 'followup' ? 'active-service-card' : ''}`}
                    onClick={() => setConsultationType('followup')}
                    style={{
                        cursor: 'pointer',
                        border: consultationType === 'followup' ? '2px solid var(--success)' : '1px solid var(--border)',
                        background: consultationType === 'followup' ? 'var(--success-light)' : 'var(--surface)',
                        transition: 'all 0.3s ease'
                    }}
                >
                    <div className="card-body" style={{ display: 'flex', alignItems: 'center', gap: '16px', padding: '20px' }}>
                        <div style={{ background: 'var(--success-light)', padding: '12px', borderRadius: '50%', color: 'var(--success)' }}>
                            <span className="material-icons">history</span>
                        </div>
                        <div>
                            <div style={{ fontWeight: 700, fontSize: '1.1rem', color: 'var(--text-main)' }}>Follow-up Visit</div>
                            <div style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>Search existing patient</div>
                        </div>
                    </div>
                </div>

                <div
                    className={`card ${consultationType === 'emergency' ? 'active-service-card' : ''}`}
                    onClick={() => { setConsultationType('emergency'); setExistingMrNo(null); }}
                    style={{
                        cursor: 'pointer',
                        border: consultationType === 'emergency' ? '2px solid var(--danger)' : '1px solid var(--border)',
                        background: consultationType === 'emergency' ? 'var(--danger-light)' : 'var(--surface)',
                        transition: 'all 0.3s ease'
                    }}
                >
                    <div className="card-body" style={{ display: 'flex', alignItems: 'center', gap: '16px', padding: '20px' }}>
                        <div style={{ background: 'var(--danger-light)', padding: '12px', borderRadius: '50%', color: 'var(--danger)' }}>
                            <span className="material-icons">emergency</span>
                        </div>
                        <div>
                            <div style={{ fontWeight: 700, fontSize: '1.1rem', color: 'var(--text-main)' }}>Emergency</div>
                            <div style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>Urgent priority case</div>
                        </div>
                    </div>
                </div>
            </div>

            {/* MAIN CONTENT SPLIT */}
            <div style={{ display: 'flex', gap: '32px', flex: 1, alignItems: 'flex-start' }}>

                {/* 2. CENTER: DATA ENTRY FORM */}
                <form onSubmit={handleSubmit} className="card" style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
                    <div className="card-header flex-between" style={{ padding: '20px 24px', borderBottom: '1px solid var(--border)' }}>
                        <div className="card-title">
                            <span className="material-icons text-primary">assignment_ind</span>
                            Patient Information
                        </div>
                        <div style={{ display: 'flex', gap: '16px', fontSize: '0.9rem', color: 'var(--text-muted)', background: 'var(--bg-main)', padding: '8px 16px', borderRadius: '20px' }}>
                            <strong>Date: {currentDate}</strong>
                            <span style={{ color: 'var(--border)' }}>|</span>
                            <strong>Time: {currentTime}</strong>
                        </div>
                    </div>

                    <div className="card-body" style={{ padding: '24px' }}>

                        {/* Search Mockup for Followup */}
                        {consultationType === 'followup' && (
                            <div style={{ marginBottom: '24px', position: 'relative' }}>
                                <div style={{ display: 'flex', gap: '12px' }}>
                                    <div style={{ position: 'relative', flex: 1 }}>
                                        <span className="material-icons" style={{ position: 'absolute', left: '12px', top: '12px', color: 'var(--text-muted)' }}>search</span>
                                        <input
                                            type="text"
                                            placeholder="Search by Patient MR Number, Name or Mobile..."
                                            value={searchQuery}
                                            onChange={(e) => setSearchQuery(e.target.value)}
                                            className="form-control"
                                            style={{ paddingLeft: '40px' }}
                                        />
                                    </div>
                                    <button type="button" onClick={handleSearch} className="btn btn-primary">Search</button>
                                </div>
                                {searchResults.length > 0 && (
                                    <div className="card" style={{ position: 'absolute', top: '100%', left: 0, right: 0, zIndex: 10, marginTop: '8px', maxHeight: '300px', overflowY: 'auto', boxShadow: 'var(--shadow-lg)' }}>
                                        {searchResults.map(p => (
                                            <div key={p.id} onClick={() => selectPatient(p)} style={{ padding: '12px 16px', cursor: 'pointer', borderBottom: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', hover: { background: 'var(--bg-main)' } }}>
                                                <div>
                                                    <strong>{p.name}</strong> <span style={{ color: 'var(--text-muted)' }}>({p.gender}, {p.age})</span>
                                                </div>
                                                <div style={{ color: 'var(--primary)' }}>{p.contact}</div>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>
                        )}

                        <div className="grid-2">
                            {/* DOCTOR SELECTION CARDS */}
                            <div className="form-group" style={{ gridColumn: '1 / -1' }}>
                                <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 700, textTransform: 'uppercase', color: 'var(--text-muted)', marginBottom: '12px' }}>Select Consulting Doctor</label>
                                <div className="grid-3" style={{ gap: '16px' }}>
                                    {doctorsList.map(doc => (
                                        <div
                                            key={doc.id}
                                            onClick={() => doc.status === 'Available' && setAssignedDoctor(doc.name)}
                                            style={{
                                                border: assignedDoctor === doc.name ? '2px solid var(--primary)' : '1px solid var(--border)',
                                                background: assignedDoctor === doc.name ? 'var(--primary-light)' : (doc.status === 'Available' ? 'var(--surface)' : 'var(--bg-main)'),
                                                padding: '16px',
                                                borderRadius: 'var(--radius-md)',
                                                cursor: doc.status === 'Available' ? 'pointer' : 'not-allowed',
                                                display: 'flex',
                                                flexDirection: 'column',
                                                gap: '8px',
                                                opacity: doc.status === 'Available' ? 1 : 0.6,
                                                transition: 'all 0.2s ease',
                                                position: 'relative'
                                            }}
                                        >
                                            {assignedDoctor === doc.name && <span className="material-icons" style={{ color: 'var(--primary)', position: 'absolute', top: '12px', right: '12px' }}>check_circle</span>}
                                            <div style={{ fontWeight: 700, color: 'var(--text-main)' }}>{doc.name}</div>
                                            <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>{doc.role}</div>
                                            <div style={{ fontSize: '0.8rem', fontWeight: 500, color: 'var(--success)', display: 'flex', alignItems: 'center', gap: '4px' }}>
                                                <span className="material-icons" style={{ fontSize: '14px' }}>schedule</span> {doc.schedule}
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>

                            {/* Form Fields */}
                            <div className="form-group">
                                <label>Full Name <span className="text-danger">*</span></label>
                                <input type="text" value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })} required readOnly={consultationType === 'followup'} className="form-control" placeholder="e.g. Rahul Sharma" />
                            </div>
                            <div className="form-group">
                                <label>Mobile Number <span className="text-danger">*</span></label>
                                <input type="tel" value={formData.phone} onChange={(e) => setFormData({ ...formData, phone: e.target.value })} required className="form-control" placeholder="+91" />
                            </div>

                            <div className="grid-2">
                                <div className="form-group">
                                    <label>Age <span className="text-danger">*</span></label>
                                    <input type="number" value={formData.age} onChange={(e) => setFormData({ ...formData, age: e.target.value })} required className="form-control" />
                                </div>
                                <div className="form-group">
                                    <label>Gender <span className="text-danger">*</span></label>
                                    <select value={formData.gender} onChange={(e) => setFormData({ ...formData, gender: e.target.value })} required className="form-control">
                                        <option value="">Select</option>
                                        <option value="male">Male</option>
                                        <option value="female">Female</option>
                                        <option value="other">Other</option>
                                    </select>
                                </div>
                            </div>

                            <div className="form-group">
                                <label>Email ID</label>
                                <input type="email" value={formData.email} onChange={(e) => setFormData({ ...formData, email: e.target.value })} className="form-control" placeholder="Optional" />
                            </div>

                            <div className="form-group" style={{ gridColumn: '1 / -1' }}>
                                <label>Full Address <span className="text-danger">*</span></label>
                                <textarea rows="2" value={formData.address} onChange={(e) => setFormData({ ...formData, address: e.target.value })} required className="form-control" placeholder="House No, Street, City"></textarea>
                            </div>
                        </div>
                    </div>

                    {/* ACTION AREA */}
                    <div style={{ background: 'var(--bg-main)', padding: '24px', borderTop: '1px solid var(--border)', display: 'flex', justifyContent: 'flex-end', gap: '16px', alignItems: 'center' }}>
                        <button type="button" onClick={() => setFormData({ name: '', age: '', gender: '', phone: '', address: '', email: '' })} className="btn btn-secondary">
                            Clear
                        </button>
                        <button type="button" className="btn btn-secondary" style={{ background: 'var(--primary-light)', color: 'var(--primary)', border: '1px solid var(--primary)' }}>
                            <span className="material-icons">print</span> Print Token
                        </button>
                        <button type="submit" className="btn btn-primary" style={{ padding: '12px 32px' }}>
                            <span className="material-icons">check_circle</span> Register & Send
                        </button>
                    </div>
                </form>

                {/* 3. RIGHT SIDEBAR: RECEIPT & ACTIONS */}
                <div style={{ width: '320px', display: 'flex', flexDirection: 'column', gap: '24px' }}>

                    {/* Identification Card */}
                    <div className="card" style={{ background: 'var(--text-main)', color: 'white', border: 'none' }}>
                        <div className="card-body">
                            <div style={{ fontSize: '0.8rem', opacity: 0.7, marginBottom: '4px', letterSpacing: '1px' }}>GENERATED MR NUMBER</div>
                            <div style={{ fontSize: '2rem', fontWeight: 700, letterSpacing: '2px', marginBottom: '24px', color: 'var(--secondary)' }}>{displayMrNumber}</div>

                            <div style={{ height: '1px', background: 'rgba(255,255,255,0.1)', marginBottom: '24px' }}></div>

                            <div style={{ fontSize: '0.8rem', opacity: 0.7, marginBottom: '4px', letterSpacing: '1px' }}>OP QUEUE NUMBER</div>
                            <div style={{ fontSize: '1.8rem', fontWeight: 700, color: '#4ade80' }}>{opNumber}</div>
                        </div>
                    </div>

                    {/* Payment & Status */}
                    <div className="card" style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
                        <div className="card-header">
                            <div className="card-title" style={{ fontSize: '1rem' }}>Payment Details</div>
                        </div>
                        <div className="card-body" style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
                            <label style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--text-muted)', marginBottom: '8px' }}>BILLING TYPE</label>
                            <div style={{ display: 'flex', gap: '8px', marginBottom: '24px' }}>
                                <button type="button" onClick={() => consultationType !== 'followup' && setMrType('paid')}
                                    className={`btn ${mrType === 'paid' ? 'btn-primary' : 'btn-secondary'}`}
                                    style={{ flex: 1, background: mrType === 'paid' ? 'var(--text-main)' : 'var(--bg-main)', borderColor: mrType === 'paid' ? 'var(--text-main)' : 'var(--border)', color: mrType === 'paid' ? 'white' : 'var(--text-muted)' }}
                                >PAID</button>
                                <button type="button" onClick={() => consultationType !== 'followup' && setMrType('non-paid')}
                                    className={`btn ${mrType === 'non-paid' ? 'btn-primary' : 'btn-secondary'}`}
                                    style={{ flex: 1, background: mrType === 'non-paid' ? 'var(--warning)' : 'var(--bg-main)', borderColor: mrType === 'non-paid' ? 'var(--warning)' : 'var(--border)', color: mrType === 'non-paid' ? 'white' : 'var(--text-muted)' }}
                                >FREE</button>
                            </div>

                            <label style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--text-muted)', marginBottom: '8px' }}>MODE OF PAYMENT</label>
                            <div className="grid-2" style={{ gap: '8px', marginBottom: 'auto' }}>
                                {['Cash', 'UPI', 'Card', 'NetBanking'].map(mode => (
                                    <button
                                        key={mode}
                                        type="button"
                                        onClick={() => setPaymentMode(mode)}
                                        style={{
                                            padding: '8px',
                                            fontSize: '0.85rem',
                                            fontWeight: 600,
                                            borderRadius: '6px',
                                            border: paymentMode === mode ? '1px solid var(--success)' : '1px solid var(--border)',
                                            background: paymentMode === mode ? 'var(--success-light)' : 'var(--surface)',
                                            color: paymentMode === mode ? 'var(--success)' : 'var(--text-muted)',
                                            cursor: 'pointer',
                                            transition: 'all 0.2s'
                                        }}
                                    >
                                        {mode}
                                    </button>
                                ))}
                            </div>

                            <div style={{ textAlign: 'center', padding: '24px', background: 'var(--bg-main)', borderRadius: 'var(--radius-md)', marginTop: '24px' }}>
                                <span style={{ display: 'block', fontSize: '0.9rem', color: 'var(--text-muted)', marginBottom: '4px' }}>Total Amount</span>
                                <span style={{ fontSize: '2.5rem', fontWeight: 800, color: 'var(--text-main)' }}>₹{consultationFee}</span>
                            </div>
                        </div>
                    </div>

                </div>
            </div>
        </div>
    );
};

export default Registration;
