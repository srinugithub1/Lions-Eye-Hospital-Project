import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

const QueueList = ({ stage, title, nextPath }) => {
    const [patients, setPatients] = useState([]);
    const [loading, setLoading] = useState(true);
    const navigate = useNavigate();

    useEffect(() => {
        fetchQueue();
    }, [stage]);

    const fetchQueue = async () => {
        try {
            // Reusing dashboard API or creating a new specific queue API would be better.
            // For now, we utilize the dashboard/registrations endpoint or search endpoint if available.
            // Since we don't have a specific filtered queue endpoint, we might need to filter client side 
            // from a general fetch or add a backend endpoint.
            // Let's try to fetch all active visits.
            // Ideally: GET /api/queue?stage={stage}

            // For this quick implementation, I'll simulate it by fetching the dashboard data 
            // which seems to return 'registrations' (latest visits).
            const res = await fetch('http://localhost:5003/api/dashboard');
            const data = await res.json();

            if (data.success) {
                // Filter based on stage. 
                // Stages mapping: 'screening1', 'screening2', 'doctor' (based on current_stage in DB?)
                // Let's assume the backend 'current_stage' column aligns.
                // Filter based on stage. 
                // Stages mapping: 'screening1', 'screening2', 'doctor' matches keys passed in App.jsx
                const filtered = data.registrations.filter(p => p.current_stage === stage && p.status !== 'cancelled' && p.status !== 'completed');
                setPatients(filtered);
            }
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div style={{ padding: '24px', maxWidth: '1200px', margin: '0 auto' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
                <div>
                    <h2 style={{ fontSize: '24px', color: '#1e293b', marginBottom: '8px' }}>{title}</h2>
                    <p style={{ color: '#64748b' }}>Manage patients waiting for {title}</p>
                </div>
                <button onClick={fetchQueue} style={{ padding: '8px 16px', background: 'white', border: '1px solid #e2e8f0', borderRadius: '8px', cursor: 'pointer' }}>
                    <span className="material-icons" style={{ verticalAlign: 'middle' }}>refresh</span> Refresh
                </button>
            </div>

            {loading ? (
                <div>Loading Queue...</div>
            ) : (
                <div style={{ background: 'white', borderRadius: '12px', overflow: 'hidden', boxShadow: '0 1px 3px rgba(0,0,0,0.1)' }}>
                    <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '14px' }}>
                        <thead style={{ background: '#f8fafc', borderBottom: '1px solid #e2e8f0' }}>
                            <tr>
                                <th style={{ padding: '16px', textAlign: 'left', color: '#475569' }}>OP No</th>
                                <th style={{ padding: '16px', textAlign: 'left', color: '#475569' }}>Patient Name</th>
                                <th style={{ padding: '16px', textAlign: 'left', color: '#475569' }}>Time</th>
                                <th style={{ padding: '16px', textAlign: 'left', color: '#475569' }}>Type</th>
                                <th style={{ padding: '16px', textAlign: 'left', color: '#475569' }}>Action</th>
                            </tr>
                        </thead>
                        <tbody>
                            {patients.length === 0 ? (
                                <tr>
                                    <td colSpan="5" style={{ padding: '32px', textAlign: 'center', color: '#94a3b8' }}>No patients in queue</td>
                                </tr>
                            ) : (
                                patients.map((p, idx) => (
                                    <tr key={idx} style={{ borderBottom: '1px solid #f1f5f9' }}>
                                        <td style={{ padding: '16px', fontWeight: '600', color: '#2563eb' }}>{p.opNo}</td>
                                        <td style={{ padding: '16px' }}>{p.name} <br /> <span style={{ fontSize: '12px', color: '#64748b' }}>{p.mrNo}</span></td>
                                        <td style={{ padding: '16px' }}>{p.time}</td>
                                        <td style={{ padding: '16px' }}>
                                            <span style={{ padding: '4px 8px', borderRadius: '4px', background: '#eff6ff', color: '#1e40af', fontSize: '12px', fontWeight: '500' }}>
                                                {p.type || 'General'}
                                            </span>
                                        </td>
                                        <td style={{ padding: '16px' }}>
                                            <button
                                                onClick={() => navigate(nextPath, { state: { patient: p } })}
                                                style={{ padding: '6px 12px', background: '#22c55e', color: 'white', border: 'none', borderRadius: '6px', cursor: 'pointer', fontWeight: '500' }}
                                            >
                                                Start {title}
                                            </button>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            )}
        </div>
    );
};

export default QueueList;
