import React, { useState, useEffect } from 'react';

const StaffAttendance = () => {
    const [staffList, setStaffList] = useState([]);
    const [selectedStaff, setSelectedStaff] = useState('');
    const [history, setHistory] = useState([]);
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState(null);

    useEffect(() => {
        fetchStaff();
    }, []);

    useEffect(() => {
        if (selectedStaff) {
            fetchHistory(selectedStaff);
        }
    }, [selectedStaff]);

    const fetchStaff = async () => {
        try {
            const res = await fetch('http://localhost:5003/api/staff');
            const data = await res.json();
            setStaffList(data);
        } catch (err) {
            console.error(err);
        }
    };

    const fetchHistory = async (id) => {
        try {
            const res = await fetch(`http://localhost:5003/api/staff/attendance/${id}`);
            const data = await res.json();
            setHistory(data);
        } catch (err) {
            console.error(err);
        }
    };

    const handleCheckIn = async () => {
        if (!selectedStaff) return;
        setLoading(true);
        try {
            const res = await fetch('http://localhost:5003/api/staff/attendance/checkin', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ staff_id: selectedStaff })
            });
            const data = await res.json();
            if (res.ok) {
                setMessage({ type: 'success', text: 'Checked In Successfully at ' + new Date().toLocaleTimeString() });
                fetchHistory(selectedStaff);
            } else {
                setMessage({ type: 'error', text: data.error });
            }
        } catch (err) {
            setMessage({ type: 'error', text: 'Check-in failed' });
        } finally {
            setLoading(false);
        }
    };

    const handleCheckOut = async () => {
        if (!selectedStaff) return;
        setLoading(true);
        try {
            const res = await fetch('http://localhost:5003/api/staff/attendance/checkout', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ staff_id: selectedStaff })
            });
            const data = await res.json();
            if (res.ok) {
                setMessage({ type: 'success', text: 'Checked Out Successfully at ' + new Date().toLocaleTimeString() });
                fetchHistory(selectedStaff);
            } else {
                setMessage({ type: 'error', text: data.error });
            }
        } catch (err) {
            setMessage({ type: 'error', text: 'Check-out failed' });
        } finally {
            setLoading(false);
        }
    };

    return (
        <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
            <div className="card">
                <div className="card-header">
                    <div className="card-title">
                        <span className="material-icons text-primary">event_available</span>
                        Daily Attendance Management
                    </div>
                </div>

                <div className="card-body" style={{ paddingTop: '20px' }}>

                    {/* Control Bar */}
                    <div style={{
                        background: 'var(--bg-main)',
                        padding: '24px',
                        borderRadius: 'var(--radius-md)',
                        marginBottom: '32px',
                        display: 'flex',
                        flexWrap: 'wrap',
                        gap: '24px',
                        alignItems: 'flex-end',
                        border: '1px solid var(--border)'
                    }}>
                        <div className="form-group" style={{ flex: 1, minWidth: '250px', marginBottom: 0 }}>
                            <label>Select Staff Member</label>
                            <div style={{ position: 'relative' }}>
                                <span className="material-icons" style={{ position: 'absolute', left: '12px', top: '10px', color: 'var(--text-muted)' }}>search</span>
                                <select
                                    value={selectedStaff}
                                    onChange={(e) => { setSelectedStaff(e.target.value); setMessage(null); }}
                                    className="form-control"
                                    style={{ paddingLeft: '40px' }}
                                >
                                    <option value="">-- Select Employee --</option>
                                    {staffList.map(s => (
                                        <option key={s.id} value={s.id}>{s.name} ({s.role})</option>
                                    ))}
                                </select>
                            </div>
                        </div>

                        <div style={{ display: 'flex', gap: '12px' }}>
                            <button
                                onClick={handleCheckIn}
                                disabled={!selectedStaff || loading}
                                className="btn btn-primary"
                                style={{ background: 'var(--success)', border: 'none' }}
                            >
                                <span className="material-icons">login</span> Check In
                            </button>
                            <button
                                onClick={handleCheckOut}
                                disabled={!selectedStaff || loading}
                                className="btn btn-danger"
                            >
                                <span className="material-icons">logout</span> Check Out
                            </button>
                        </div>
                    </div>

                    {message && (
                        <div style={{
                            padding: '12px 16px',
                            marginBottom: '24px',
                            borderRadius: 'var(--radius-md)',
                            background: message.type === 'success' ? 'var(--success-bg)' : 'var(--danger-bg)',
                            color: message.type === 'success' ? 'var(--success)' : 'var(--danger)',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '12px',
                            fontWeight: 600
                        }}>
                            <span className="material-icons">{message.type === 'success' ? 'check_circle' : 'error'}</span>
                            {message.text}
                        </div>
                    )}

                    {/* History Table */}
                    {selectedStaff ? (
                        <div className="history-section">
                            <h4 style={{ marginBottom: '16px', color: 'var(--text-muted)', fontWeight: 600 }}>Attendance Logs</h4>
                            <div className="modern-table-container">
                                <table className="modern-table">
                                    <thead>
                                        <tr>
                                            <th>Date</th>
                                            <th>Check In Time</th>
                                            <th>Check Out Time</th>
                                            <th>Status</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {history.length === 0 ? (
                                            <tr><td colSpan="4" style={{ padding: '32px', textAlign: 'center', color: 'var(--text-muted)' }}>No attendance records found for this user.</td></tr>
                                        ) : (
                                            history.map(h => (
                                                <tr key={h.id}>
                                                    <td><strong>{new Date(h.date).toLocaleDateString(undefined, { weekday: 'short', year: 'numeric', month: 'short', day: 'numeric' })}</strong></td>
                                                    <td>
                                                        <span style={{ color: h.check_in_time ? 'var(--success)' : 'var(--text-muted)' }}>
                                                            {h.check_in_time ? new Date(h.check_in_time).toLocaleTimeString() : '--:--'}
                                                        </span>
                                                    </td>
                                                    <td>
                                                        <span style={{ color: h.check_out_time ? 'var(--danger)' : 'var(--text-muted)' }}>
                                                            {h.check_out_time ? new Date(h.check_out_time).toLocaleTimeString() : '--:--'}
                                                        </span>
                                                    </td>
                                                    <td>
                                                        <span className={`badge badge-${h.status === 'Present' ? 'success' : 'warning'}`}>
                                                            {h.status}
                                                        </span>
                                                    </td>
                                                </tr>
                                            ))
                                        )}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    ) : (
                        <div style={{ textAlign: 'center', padding: '60px 20px', color: 'var(--text-muted)', background: 'var(--bg-main)', borderRadius: 'var(--radius-md)', border: '1px dashed var(--border)' }}>
                            <span className="material-icons" style={{ fontSize: '48px', opacity: 0.3, marginBottom: '16px' }}>touch_app</span>
                            <p>Please select a staff member above to view their attendance, or perform Check-in/Check-out actions.</p>
                        </div>
                    )}

                </div>
            </div>
        </div>
    );
};

export default StaffAttendance;
