import React, { useState, useEffect } from 'react';

const TodaysAppointments = () => {
    const [appointments, setAppointments] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');

    useEffect(() => {
        fetchAppointments();
    }, []);

    const fetchAppointments = async () => {
        try {
            const res = await fetch('http://localhost:5003/api/dashboard');
            const data = await res.json();
            if (data.success) {
                setAppointments(data.registrations || []);
            }
        } catch (err) {
            console.error('Failed to fetch appointments:', err);
        } finally {
            setLoading(false);
        }
    };

    const getStatusBadge = (status) => {
        const styles = {
            'waiting': { bg: 'var(--warning-bg)', color: 'var(--warning)' },
            'active': { bg: 'var(--primary-light)', color: 'var(--primary)' },
            'completed': { bg: 'var(--success-bg)', color: 'var(--success)' },
            'cancelled': { bg: 'var(--danger-bg)', color: 'var(--danger)' }
        };
        // Normalize status
        let key = 'waiting';
        if (status?.toLowerCase().includes('completed')) key = 'completed';
        else if (status?.toLowerCase().includes('active') || status?.toLowerCase().includes('consultation')) key = 'active';

        const style = styles[key] || styles['waiting'];

        return (
            <span className="badge" style={{ background: style.bg, color: style.color }}>
                {status || 'Pending'}
            </span>
        );
    };

    const filteredAppointments = appointments.filter(app =>
        app.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        app.mrNo.toLowerCase().includes(searchTerm.toLowerCase()) ||
        app.opNo.toLowerCase().includes(searchTerm.toLowerCase()) ||
        app.phone.includes(searchTerm)
    );

    return (
        <div className="fade-in">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
                <div>
                    <h2 style={{ fontSize: '1.5rem', fontWeight: 'bold', color: 'var(--text-main)', margin: 0 }}>Today's Appointments</h2>
                    <p style={{ color: 'var(--text-muted)', margin: 0 }}>Manage and view all patient visits for today</p>
                </div>
                <div style={{ display: 'flex', gap: '12px' }}>
                    <div style={{ position: 'relative' }}>
                        <span className="material-icons" style={{ position: 'absolute', left: '10px', top: '10px', color: 'var(--text-muted)', fontSize: '20px' }}>search</span>
                        <input
                            type="text"
                            placeholder="Search Patient..."
                            className="form-control"
                            style={{ paddingLeft: '36px', width: '250px' }}
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                    </div>
                    <button onClick={fetchAppointments} className="btn btn-secondary">
                        <span className="material-icons">refresh</span> Refresh
                    </button>
                </div>
            </div>

            <div className="card">
                <div className="modern-table-container">
                    <table className="modern-table">
                        <thead>
                            <tr>
                                <th>OP No</th>
                                <th>Patient Name</th>
                                <th>MR No</th>
                                <th>Type</th>
                                <th>Stage</th>
                                <th>Status</th>
                                <th>Amount</th>
                                <th>Time</th>
                            </tr>
                        </thead>
                        <tbody>
                            {loading ? (
                                <tr><td colSpan="8" style={{ textAlign: 'center', padding: '40px' }}>Loading Appointments...</td></tr>
                            ) : filteredAppointments.length === 0 ? (
                                <tr><td colSpan="8" style={{ textAlign: 'center', padding: '40px', color: 'var(--text-muted)' }}>No appointments found for today.</td></tr>
                            ) : (
                                filteredAppointments.map((app) => (
                                    <tr key={app.visitId}>
                                        <td style={{ fontWeight: 'bold', color: 'var(--primary)' }}>{app.opNo}</td>
                                        <td>
                                            <div style={{ fontWeight: 600 }}>{app.name}</div>
                                            <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{app.age}Y / {app.gender} • {app.phone}</div>
                                        </td>
                                        <td>{app.mrNo}</td>
                                        <td>
                                            <span style={{
                                                textTransform: 'capitalize',
                                                color: app.type === 'emergency' ? 'var(--danger)' : 'inherit',
                                                fontWeight: app.type === 'emergency' ? 'bold' : 'normal'
                                            }}>
                                                {app.type}
                                                {app.type === 'emergency' && <span className="material-icons" style={{ fontSize: '14px', verticalAlign: 'middle', marginLeft: '4px' }}>emergency</span>}
                                            </span>
                                        </td>
                                        <td style={{ textTransform: 'capitalize' }}>{app.current_stage || 'Registration'}</td>
                                        <td>{getStatusBadge(app.status)}</td>
                                        <td style={{ fontWeight: 600 }}>₹{app.fee}</td>
                                        <td style={{ color: 'var(--text-muted)' }}>{app.time}</td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

export default TodaysAppointments;
