import React, { useState, useEffect } from 'react';

const Reports = () => {
    // State
    const [activeTab, setActiveTab] = useState('overview');
    const [dateRange, setDateRange] = useState({
        startDate: new Date().toISOString().split('T')[0],
        endDate: new Date().toISOString().split('T')[0]
    });
    const [loading, setLoading] = useState(false);

    // Data
    const [stats, setStats] = useState({});
    const [financials, setFinancials] = useState([]);
    const [demographics, setDemographics] = useState({ ageData: [], genderData: [] });
    const [doctors, setDoctors] = useState([]);

    // Effects
    useEffect(() => {
        fetchData();
    }, [dateRange]);

    const fetchData = async () => {
        setLoading(true);
        const query = `?startDate=${dateRange.startDate}&endDate=${dateRange.endDate}`;

        try {
            // Parallel Fetch
            const [statsRes, finRes, demoRes, docRes] = await Promise.all([
                fetch(`http://localhost:5003/api/reports/stats${query}`).then(res => res.json()),
                fetch(`http://localhost:5003/api/reports/financial${query}`).then(res => res.json()),
                fetch(`http://localhost:5003/api/reports/demographics${query}`).then(res => res.json()),
                fetch(`http://localhost:5003/api/reports/doctors${query}`).then(res => res.json())
            ]);

            if (statsRes.success) setStats(statsRes.data);
            if (finRes.success) setFinancials(finRes.data);
            if (demoRes.success) setDemographics(demoRes);
            if (docRes.success) setDoctors(docRes.data);

        } catch (err) {
            console.error('Failed to load reports:', err);
        } finally {
            setLoading(false);
        }
    };

    const handlePrint = () => {
        window.print();
    };

    return (
        <div className="fade-in" style={{ paddingBottom: '40px' }}>

            {/* Header & Controls */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
                <div>
                    <h1 style={{ fontSize: '1.5rem', fontWeight: 'bold', color: 'var(--text-main)', margin: 0 }}>Reports Dashboard</h1>
                    <p style={{ color: 'var(--text-muted)', margin: 0 }}>Analytics and insights for {dateRange.startDate === dateRange.endDate ? 'Today' : 'selected period'}</p>
                </div>

                <div style={{ display: 'flex', gap: '12px', alignItems: 'center', background: 'white', padding: '8px', borderRadius: '12px', boxShadow: 'var(--shadow-sm)', border: '1px solid var(--border)' }}>
                    <input
                        type="date"
                        className="form-control"
                        style={{ width: 'auto', border: 'none', background: 'transparent', fontWeight: 600 }}
                        value={dateRange.startDate}
                        onChange={(e) => setDateRange(prev => ({ ...prev, startDate: e.target.value }))}
                    />
                    <span style={{ color: 'var(--text-muted)' }}>to</span>
                    <input
                        type="date"
                        className="form-control"
                        style={{ width: 'auto', border: 'none', background: 'transparent', fontWeight: 600 }}
                        value={dateRange.endDate}
                        onChange={(e) => setDateRange(prev => ({ ...prev, endDate: e.target.value }))}
                    />
                    <button onClick={handlePrint} className="btn btn-secondary" style={{ marginLeft: '12px', padding: '8px 12px' }} title="Print Report">
                        <span className="material-icons">print</span>
                    </button>
                </div>
            </div>

            {/* Navigation Tabs */}
            <div style={{ display: 'flex', gap: '4px', marginBottom: '24px', background: 'var(--bg-main)', padding: '4px', borderRadius: '12px', width: 'fit-content' }}>
                {[
                    { id: 'overview', icon: 'dashboard', label: 'Overview' },
                    { id: 'financial', icon: 'payments', label: 'Financial' },
                    { id: 'demographics', icon: 'people', label: 'Patients' },
                    { id: 'doctors', icon: 'local_hospital', label: 'Doctors' }
                ].map(tab => (
                    <button
                        key={tab.id}
                        onClick={() => setActiveTab(tab.id)}
                        style={{
                            display: 'flex', alignItems: 'center', gap: '8px', padding: '10px 20px',
                            border: 'none', background: activeTab === tab.id ? 'white' : 'transparent',
                            color: activeTab === tab.id ? 'var(--primary)' : 'var(--text-muted)',
                            fontWeight: 600, borderRadius: '8px', cursor: 'pointer',
                            boxShadow: activeTab === tab.id ? 'var(--shadow-sm)' : 'none',
                            transition: 'all 0.2s'
                        }}
                    >
                        <span className="material-icons" style={{ fontSize: '18px' }}>{tab.icon}</span>
                        {tab.label}
                    </button>
                ))}
            </div>

            {loading ? (
                <div style={{ textAlign: 'center', padding: '60px', color: 'var(--text-muted)' }}>
                    <span className="material-icons spin" style={{ fontSize: '48px', marginBottom: '16px' }}>sync</span>
                    <p>Loading Data...</p>
                </div>
            ) : (
                <>
                    {/* OVERVIEW TAB */}
                    {activeTab === 'overview' && (
                        <div className="fade-in">
                            {/* Key Stats Cards */}
                            <div className="grid-4" style={{ marginBottom: '24px' }}>
                                <div className="card" style={{ borderLeft: '4px solid var(--primary)' }}>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                                        <span style={{ color: 'var(--text-muted)', fontWeight: 600, fontSize: '0.9rem' }}>TOTAL VISITS</span>
                                        <span className="material-icons" style={{ color: 'var(--primary)', opacity: 0.7 }}>groups</span>
                                    </div>
                                    <div style={{ fontSize: '2rem', fontWeight: 800 }}>{stats.total_visits || 0}</div>
                                </div>
                                <div className="card" style={{ borderLeft: '4px solid var(--success)' }}>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                                        <span style={{ color: 'var(--text-muted)', fontWeight: 600, fontSize: '0.9rem' }}>TOTAL REVENUE</span>
                                        <span className="material-icons" style={{ color: 'var(--success)', opacity: 0.7 }}>currency_rupee</span>
                                    </div>
                                    <div style={{ fontSize: '2rem', fontWeight: 800 }}>₹{parseFloat(stats.total_revenue || 0).toLocaleString()}</div>
                                </div>
                                <div className="card" style={{ borderLeft: '4px solid var(--secondary)' }}>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                                        <span style={{ color: 'var(--text-muted)', fontWeight: 600, fontSize: '0.9rem' }}>NEW PATIENTS</span>
                                        <span className="material-icons" style={{ color: 'var(--secondary)', opacity: 0.7 }}>person_add</span>
                                    </div>
                                    <div style={{ fontSize: '2rem', fontWeight: 800 }}>{stats.new_patients || 0}</div>
                                </div>
                                <div className="card" style={{ borderLeft: '4px solid var(--warning)' }}>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                                        <span style={{ color: 'var(--text-muted)', fontWeight: 600, fontSize: '0.9rem' }}>FOLLOW-UPS</span>
                                        <span className="material-icons" style={{ color: 'var(--warning)', opacity: 0.7 }}>replay</span>
                                    </div>
                                    <div style={{ fontSize: '2rem', fontWeight: 800 }}>{stats.followups || 0}</div>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* FINANCIAL TAB */}
                    {activeTab === 'financial' && (
                        <div className="card fade-in">
                            <div className="card-header">
                                <h3 className="card-title">Revenue by Payment Mode</h3>
                            </div>
                            <div className="modern-table-container">
                                <table className="modern-table">
                                    <thead>
                                        <tr>
                                            <th>Payment Mode</th>
                                            <th>Transaction Count</th>
                                            <th style={{ textAlign: 'right' }}>Total Collected</th>
                                            <th style={{ textAlign: 'right' }}>% of Total</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {financials.map((item, idx) => {
                                            const totalRev = stats.total_revenue || 1;
                                            const percent = ((item.total / totalRev) * 100).toFixed(1);
                                            return (
                                                <tr key={idx}>
                                                    <td style={{ fontWeight: 600 }}>{item.payment_mode}</td>
                                                    <td>{item.count}</td>
                                                    <td style={{ textAlign: 'right', fontWeight: 700, color: 'var(--success)' }}>₹{parseFloat(item.total).toLocaleString()}</td>
                                                    <td style={{ textAlign: 'right' }}>{isNaN(percent) ? '0' : percent}%</td>
                                                </tr>
                                            );
                                        })}
                                        {financials.length === 0 && <tr><td colSpan="4" style={{ textAlign: 'center', padding: '20px' }}>No financial data found</td></tr>}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    )}

                    {/* DEMOGRAPHICS TAB */}
                    {activeTab === 'demographics' && (
                        <div className="grid-2 fade-in">
                            <div className="card">
                                <div className="card-header"><h3 className="card-title">Gender Distribution</h3></div>
                                <div className="card-body">
                                    {demographics.genderData?.map((item, idx) => (
                                        <div key={idx} style={{ marginBottom: '16px' }}>
                                            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
                                                <span style={{ fontWeight: 600 }}>{item.gender || 'Unknown'}</span>
                                                <span>{item.count}</span>
                                            </div>
                                            <div style={{ height: '8px', background: 'var(--bg-main)', borderRadius: '4px', overflow: 'hidden' }}>
                                                <div style={{ width: `${(item.count / stats.total_visits) * 100}%`, height: '100%', background: 'var(--primary)' }}></div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>

                            <div className="card">
                                <div className="card-header"><h3 className="card-title">Age Groups</h3></div>
                                <div className="card-body">
                                    {demographics.ageData?.map((item, idx) => (
                                        <div key={idx} style={{ marginBottom: '16px' }}>
                                            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
                                                <span style={{ fontWeight: 600 }}>{item.age_group}</span>
                                                <span>{item.count}</span>
                                            </div>
                                            <div style={{ height: '8px', background: 'var(--bg-main)', borderRadius: '4px', overflow: 'hidden' }}>
                                                <div style={{ width: `${(item.count / stats.total_visits) * 100}%`, height: '100%', background: 'var(--secondary)' }}></div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>
                    )}

                    {/* DOCTORS TAB */}
                    {activeTab === 'doctors' && (
                        <div className="card fade-in">
                            <div className="card-header"><h3 className="card-title">Doctor Performance</h3></div>
                            <div className="modern-table-container">
                                <table className="modern-table">
                                    <thead>
                                        <tr>
                                            <th>Doctor Name</th>
                                            <th>Visits Attended</th>
                                            <th>Status</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {doctors.map((doc, idx) => (
                                            <tr key={idx}>
                                                <td style={{ fontWeight: 600 }}>{doc.doctor_name}</td>
                                                <td>
                                                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                                        <span style={{ fontWeight: 700 }}>{doc.visits_count}</span>
                                                        <div style={{ width: '100px', height: '6px', background: 'var(--bg-main)', borderRadius: '4px' }}>
                                                            <div style={{ width: `${Math.min(doc.visits_count * 5, 100)}%`, background: 'var(--primary)', height: '100%', borderRadius: '4px' }}></div>
                                                        </div>
                                                    </div>
                                                </td>
                                                <td><span className="badge" style={{ background: 'var(--success-light)', color: 'var(--success)' }}>Active</span></td>
                                            </tr>
                                        ))}
                                        {doctors.length === 0 && <tr><td colSpan="3" style={{ textAlign: 'center', padding: '20px' }}>No doctor data available</td></tr>}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    )}
                </>
            )}
        </div>
    );
};

export default Reports;
