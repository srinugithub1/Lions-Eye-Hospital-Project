import React, { useState, useEffect } from 'react';

const Dashboard = ({ onCallNextOP }) => {
    // State for dashboard data
    const [stats, setStats] = useState({ total: 0, paid: 0, nonPaid: 0, revenue: 0 });
    const [registrations, setRegistrations] = useState([]);
    const [loading, setLoading] = useState(true);
    const [currentOPIndex, setCurrentOPIndex] = useState(0);

    // Fetch Data from Backend
    const fetchDashboardData = async () => {
        try {
            const res = await fetch('http://localhost:5003/api/dashboard');
            const data = await res.json();
            if (data.success) {
                setStats(data.stats);
                setRegistrations(data.registrations);
            }
        } catch (err) {
            console.error('Failed to load dashboard:', err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchDashboardData();
        // Poll every 30 seconds for updates
        const interval = setInterval(fetchDashboardData, 30000);
        return () => clearInterval(interval);
    }, []);

    // Get today's patients (already filtered by backend, but kept for compatibility)
    const todayPatients = registrations; // Backend sends today's data

    // ... (Rest of logic remains similar, using todayPatients) ...

    // Current and Next OP based on queue index
    const currentOP = todayPatients[todayPatients.length - 1 - currentOPIndex]; // Reverse logic if needed or sort
    // Simplifying for now: Backend returns DESC (latest first). For Queue, we might want ASC (oldest first).
    // Let's re-sort for Queue display to be Oldest First (FIFO)
    const queueList = [...todayPatients].reverse();

    const servingPatient = queueList[currentOPIndex];
    const nextPatient = queueList[currentOPIndex + 1];
    const queueRemaining = queueList.length - currentOPIndex - 1;

    if (loading) return <div style={{ padding: '20px', textAlign: 'center' }}>Loading Dashboard...</div>;

    return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>

            {/* OP Queue Section */}
            <div className="card">
                <div className="card-header">
                    <div className="card-title">
                        <span className="material-icons text-primary">queue_music</span>
                        OP Queue Management
                    </div>
                    <div className="flex-center gap-4">
                        <span className="badge badge-info" style={{ fontSize: '0.9rem', padding: '8px 12px' }}>
                            {queueRemaining > 0 ? queueRemaining : 0} Waiting
                        </span>
                        <button
                            className="btn btn-primary"
                            onClick={() => setCurrentOPIndex(prev => prev + 1)}
                            disabled={!nextPatient}
                            style={{ opacity: nextPatient ? 1 : 0.5 }}
                        >
                            <span className="material-icons">arrow_forward</span>
                            Call Next OP
                        </button>
                    </div>
                </div>

                <div className="grid-2">
                    {/* Current Patient */}
                    <div style={{
                        background: servingPatient ? 'linear-gradient(135deg, var(--success) 0%, #059669 100%)' : 'var(--bg-main)',
                        borderRadius: 'var(--radius-md)',
                        padding: '24px',
                        color: servingPatient ? 'white' : 'var(--text-muted)',
                        textAlign: 'center',
                        position: 'relative',
                        border: servingPatient ? 'none' : '1px dashed var(--border)'
                    }}>
                        <div style={{ fontSize: '0.8rem', fontWeight: 700, opacity: 0.8, marginBottom: '8px', letterSpacing: '1px' }}>
                            CURRENTLY SERVING
                        </div>
                        <div style={{ fontSize: '3rem', fontWeight: 800, marginBottom: '4px' }}>
                            {servingPatient ? servingPatient.opNo : '--'}
                        </div>
                        <div style={{ fontSize: '1.2rem', fontWeight: 600 }}>
                            {servingPatient ? servingPatient.name : 'Counter Closed'}
                        </div>
                    </div>

                    {/* Next Patient */}
                    <div style={{
                        background: nextPatient ? 'linear-gradient(135deg, var(--warning) 0%, #d97706 100%)' : 'var(--bg-main)',
                        borderRadius: 'var(--radius-md)',
                        padding: '24px',
                        color: nextPatient ? 'white' : 'var(--text-muted)',
                        textAlign: 'center',
                        position: 'relative',
                        border: nextPatient ? 'none' : '1px dashed var(--border)'
                    }}>
                        <div style={{ fontSize: '0.8rem', fontWeight: 700, opacity: 0.8, marginBottom: '8px', letterSpacing: '1px' }}>
                            UP NEXT
                        </div>
                        <div style={{ fontSize: '3rem', fontWeight: 800, marginBottom: '4px' }}>
                            {nextPatient ? nextPatient.opNo : '--'}
                        </div>
                        <div style={{ fontSize: '1.2rem', fontWeight: 600 }}>
                            {nextPatient ? nextPatient.name : 'No one waiting'}
                        </div>
                    </div>
                </div>
            </div>

            {/* Stats Grid */}
            <div className="grid-4">
                <div className="card flex-between">
                    <div>
                        <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)', fontWeight: 600 }}>Total Patients</div>
                        <div style={{ fontSize: '1.8rem', fontWeight: 800, color: 'var(--primary)' }}>{stats.total}</div>
                    </div>
                    <div style={{ background: 'var(--primary-light)', padding: '12px', borderRadius: '50%', color: 'var(--primary)' }}>
                        <span className="material-icons">people</span>
                    </div>
                </div>
                <div className="card flex-between">
                    <div>
                        <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)', fontWeight: 600 }}>Paid Cases</div>
                        <div style={{ fontSize: '1.8rem', fontWeight: 800, color: 'var(--success)' }}>{stats.paid}</div>
                    </div>
                    <div style={{ background: 'var(--success-bg)', padding: '12px', borderRadius: '50%', color: 'var(--success)' }}>
                        <span className="material-icons">payments</span>
                    </div>
                </div>
                <div className="card flex-between">
                    <div>
                        <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)', fontWeight: 600 }}>Free Cases</div>
                        <div style={{ fontSize: '1.8rem', fontWeight: 800, color: 'var(--warning)' }}>{stats.nonPaid}</div>
                    </div>
                    <div style={{ background: 'var(--warning-bg)', padding: '12px', borderRadius: '50%', color: 'var(--warning)' }}>
                        <span className="material-icons">volunteer_activism</span>
                    </div>
                </div>
                <div className="card flex-between">
                    <div>
                        <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)', fontWeight: 600 }}>Todays Revenue</div>
                        <div style={{ fontSize: '1.8rem', fontWeight: 800, color: 'var(--text-main)' }}>₹{stats.revenue}</div>
                    </div>
                    <div style={{ background: 'var(--secondary-light)', padding: '12px', borderRadius: '50%', color: 'var(--secondary)' }}>
                        <span className="material-icons">account_balance_wallet</span>
                    </div>
                </div>
            </div>

            {/* List Table */}
            <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
                <div style={{ padding: '20px', borderBottom: '1px solid var(--border)' }}>
                    <div className="card-title">
                        <span className="material-icons text-primary">list_alt</span>
                        Today's Registrations
                    </div>
                </div>
                <div className="modern-table-container" style={{ border: 'none', borderRadius: 0 }}>
                    <table className="modern-table">
                        <thead>
                            <tr>
                                <th>OP No</th>
                                <th>MR No</th>
                                <th>Time</th>
                                <th>Patient Name</th>
                                <th>Type</th>
                                <th>Fee</th>
                                <th>Status</th>
                            </tr>
                        </thead>
                        <tbody>
                            {registrations.map((reg) => (
                                <tr key={reg.opNo}>
                                    <td><span style={{ fontWeight: 700, color: 'var(--primary)' }}>{reg.opNo}</span></td>
                                    <td>{reg.mrNo}</td>
                                    <td>{reg.time}</td>
                                    <td><strong>{reg.name}</strong></td>
                                    <td>
                                        <span className={`badge badge-${reg.type === 'new' ? 'success' : 'info'}`}>
                                            {reg.type || 'New'}
                                        </span>
                                    </td>
                                    <td>₹{reg.fee}</td>
                                    <td>
                                        <span className="badge badge-warning">{reg.status}</span>
                                    </td>
                                </tr>
                            ))}
                            {registrations.length === 0 && (
                                <tr>
                                    <td colSpan="7" className="text-center" style={{ padding: '40px', color: 'var(--text-muted)' }}>
                                        No registrations yet today.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

export default Dashboard;
