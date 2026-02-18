import React, { useState, useEffect } from 'react';

const StaffLeave = () => {
    const [staffList, setStaffList] = useState([]);
    const [selectedStaff, setSelectedStaff] = useState('');
    const [leaves, setLeaves] = useState([]);
    const [formData, setFormData] = useState({
        leave_type: 'Casual',
        start_date: '',
        end_date: '',
        reason: ''
    });
    const [message, setMessage] = useState(null);

    useEffect(() => {
        fetchStaff();
    }, []);

    useEffect(() => {
        if (selectedStaff) {
            fetchLeaves(selectedStaff);
        }
    }, [selectedStaff]);

    const fetchStaff = async () => {
        const res = await fetch('http://localhost:5003/api/staff');
        const data = await res.json();
        setStaffList(data);
    };

    const fetchLeaves = async (id) => {
        const res = await fetch(`http://localhost:5003/api/staff/leave/${id}`);
        const data = await res.json();
        setLeaves(data);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!selectedStaff) {
            setMessage({ type: 'error', text: 'Please select a staff member' });
            return;
        }

        try {
            const res = await fetch('http://localhost:5003/api/staff/leave/apply', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ ...formData, staff_id: selectedStaff })
            });
            const data = await res.json();

            if (res.ok) {
                setMessage({ type: 'success', text: 'Leave application submitted successfully' });
                fetchLeaves(selectedStaff);
                setFormData({ leave_type: 'Casual', start_date: '', end_date: '', reason: '' });
            } else {
                setMessage({ type: 'error', text: data.error || 'Submission failed' });
            }
        } catch (err) {
            setMessage({ type: 'error', text: 'Error submitting leave' });
        }
    };

    return (
        <div style={{ maxWidth: '1400px', margin: '0 auto' }}>
            <div className="grid-2">

                {/* Apply Form - Column 1 */}
                <div className="card">
                    <div className="card-header">
                        <div className="card-title">
                            <span className="material-icons text-primary">event_note</span>
                            Apply for Leave
                        </div>
                    </div>

                    <div style={{ marginBottom: '24px' }}>
                        <label className="form-group" style={{ fontWeight: 600 }}>Select Staff Member:</label>
                        <select
                            value={selectedStaff}
                            onChange={(e) => { setSelectedStaff(e.target.value); setMessage(null); }}
                            className="form-control"
                            style={{ width: '100%', padding: '12px', fontSize: '1rem' }}
                        >
                            <option value="">-- Start by Selecting Yourself --</option>
                            {staffList.map(s => (
                                <option key={s.id} value={s.id}>{s.name} ({s.role})</option>
                            ))}
                        </select>
                    </div>

                    <form onSubmit={handleSubmit} style={{ opacity: selectedStaff ? 1 : 0.5, pointerEvents: selectedStaff ? 'auto' : 'none', transition: 'opacity 0.3s' }}>
                        <div className="grid-2">
                            <div className="form-group">
                                <label>Leave Type</label>
                                <select
                                    className="form-control"
                                    value={formData.leave_type}
                                    onChange={e => setFormData({ ...formData, leave_type: e.target.value })}
                                >
                                    <option>Casual</option>
                                    <option>Sick</option>
                                    <option>Vacation</option>
                                    <option>Unpaid</option>
                                </select>
                            </div>
                            <div className="form-group">
                                <label>Reason / Note</label>
                                <input
                                    type="text"
                                    className="form-control"
                                    placeholder="Brief reason (optional)"
                                    value={formData.reason}
                                    onChange={e => setFormData({ ...formData, reason: e.target.value })}
                                />
                            </div>
                        </div>

                        <div className="grid-2">
                            <div className="form-group">
                                <label>Start Date</label>
                                <input
                                    type="date"
                                    className="form-control"
                                    required
                                    value={formData.start_date}
                                    onChange={e => setFormData({ ...formData, start_date: e.target.value })}
                                />
                            </div>
                            <div className="form-group">
                                <label>End Date</label>
                                <input
                                    type="date"
                                    className="form-control"
                                    required
                                    value={formData.end_date}
                                    onChange={e => setFormData({ ...formData, end_date: e.target.value })}
                                />
                            </div>
                        </div>

                        {/* Note: TextArea moved up or simplified for better flow if needed, currently using input for brief reason above or we can keep textarea below */}
                        <div className="form-group">
                            <label>Detailed Reason</label>
                            <textarea
                                className="form-control"
                                rows="3"
                                value={formData.reason}
                                onChange={e => setFormData({ ...formData, reason: e.target.value })}
                                placeholder="Provide more details if necessary..."
                            ></textarea>
                        </div>

                        <button type="submit" className="btn btn-primary" style={{ width: '100%', justifyContent: 'center', marginTop: '16px', padding: '12px' }}>
                            <span className="material-icons">send</span> Submit Leave Application
                        </button>
                    </form>

                    {message && (
                        <div style={{
                            marginTop: '24px',
                            padding: '12px',
                            borderRadius: 'var(--radius-md)',
                            background: message.type === 'success' ? 'var(--success-bg)' : 'var(--danger-bg)',
                            color: message.type === 'success' ? 'var(--success)' : 'var(--danger)',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '8px',
                            fontWeight: 600
                        }}>
                            <span className="material-icons">{message.type === 'success' ? 'check_circle' : 'error'}</span>
                            {message.text}
                        </div>
                    )}
                </div>

                {/* History View - Column 2 */}
                <div className="card" style={{ height: 'fit-content' }}>
                    <div className="card-header">
                        <div className="card-title">
                            <span className="material-icons text-primary">history</span>
                            Leave History
                        </div>
                    </div>

                    {selectedStaff ? (
                        <div className="list" style={{ maxHeight: '600px', overflowY: 'auto' }}>
                            {leaves.length === 0 && (
                                <div style={{ textAlign: 'center', padding: '40px', color: 'var(--text-muted)' }}>
                                    No leaves applied yet.
                                </div>
                            )}
                            {leaves.map(leave => (
                                <div key={leave.id} style={{
                                    background: 'var(--bg-main)',
                                    padding: '16px',
                                    borderRadius: 'var(--radius-md)',
                                    marginBottom: '16px',
                                    borderLeft: `4px solid ${leave.status === 'Approved' ? 'var(--success)' : leave.status === 'Pending' ? 'var(--warning)' : 'var(--danger)'}`
                                }}>
                                    <div className="flex-between" style={{ marginBottom: '8px' }}>
                                        <div style={{ fontWeight: 700, fontSize: '1rem', color: 'var(--text-main)' }}>{leave.leave_type} Leave</div>
                                        <span className={`badge badge-${leave.status === 'Approved' ? 'success' : leave.status === 'Pending' ? 'warning' : 'danger'}`}>
                                            {leave.status}
                                        </span>
                                    </div>
                                    <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '8px' }}>
                                        <span className="material-icons" style={{ fontSize: '16px' }}>date_range</span>
                                        {new Date(leave.start_date).toLocaleDateString()} - {new Date(leave.end_date).toLocaleDateString()}
                                    </div>
                                    <div style={{ fontSize: '0.9rem', color: 'var(--text-main)', fontStyle: 'italic' }}>
                                        "{leave.reason}"
                                    </div>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <div style={{ textAlign: 'center', padding: '60px 20px', color: 'var(--text-muted)' }}>
                            <span className="material-icons" style={{ fontSize: '48px', opacity: 0.3, marginBottom: '16px' }}>folder_off</span>
                            <p>Select a staff member to view their leave history.</p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default StaffLeave;
