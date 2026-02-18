import React, { useState } from 'react';

const StaffRegistration = () => {
    const [formData, setFormData] = useState({
        name: '',
        role: 'nurse',
        email: '',
        phone: '',
        address: '',
        joining_date: '',
        salary: '',
        emergency_contact_name: '',
        emergency_contact_phone: '',
        department: '',
        specialization: '',
        schedule: '',
        status: 'Active'
    });
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState(null);

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setMessage(null);

        try {
            const response = await fetch('http://localhost:5003/api/staff/register', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(formData)
            });
            const data = await response.json();

            if (response.ok) {
                setMessage({ type: 'success', text: 'Staff registered successfully!' });
                setFormData({
                    name: '', role: 'nurse', email: '', phone: '', address: '',
                    joining_date: '', salary: '', emergency_contact_name: '',
                    emergency_contact_phone: '', department: '', status: 'Active',
                    specialization: '', schedule: ''
                });
            } else {
                setMessage({ type: 'error', text: data.error || 'Registration failed' });
            }
        } catch (err) {
            setMessage({ type: 'error', text: 'Server error: ' + err.message });
        } finally {
            setLoading(false);
        }
    };

    return (
        <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
            <div className="card">
                <div className="card-header">
                    <div className="card-title">
                        <span className="material-icons text-primary">person_add</span>
                        New Staff Registration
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

                <form onSubmit={handleSubmit}>

                    {/* Section: Personal Info */}
                    <div style={{ marginBottom: '32px' }}>
                        <h4 style={{ color: 'var(--primary)', marginBottom: '16px', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '8px' }}>
                            <span className="material-icons" style={{ fontSize: '18px' }}>badge</span> Personal Information
                        </h4>
                        <div className="grid-2">
                            <div className="form-group">
                                <label>Full Name *</label>
                                <input type="text" name="name" required value={formData.name} onChange={handleChange} className="form-control" placeholder="Enter full name" />
                            </div>
                            <div className="form-group">
                                <label>Role *</label>
                                <select name="role" value={formData.role} onChange={handleChange} className="form-control">
                                    <option value="doctor">Doctor</option>
                                    <option value="nurse">Nurse</option>
                                    <option value="receptionist">Receptionist</option>
                                    <option value="pharmacist">Pharmacist</option>
                                    <option value="admin">Admin</option>
                                    <option value="other">Other</option>
                                </select>
                            </div>
                        </div>
                    </div>

                    {/* Section: Professional Info */}
                    <div style={{ marginBottom: '32px', background: 'var(--bg-main)', padding: '20px', borderRadius: 'var(--radius-md)' }}>
                        <h4 style={{ color: 'var(--primary)', marginBottom: '16px', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '8px' }}>
                            <span className="material-icons" style={{ fontSize: '18px' }}>work</span> Professional Details
                        </h4>
                        <div className="grid-2">
                            {formData.role === 'doctor' && (
                                <>
                                    <div className="form-group">
                                        <label>Specialization *</label>
                                        <input type="text" name="specialization" required value={formData.specialization} onChange={handleChange} className="form-control" placeholder="e.g. Retina Specialist" />
                                    </div>
                                    <div className="form-group">
                                        <label>Schedule/Timings *</label>
                                        <input type="text" name="schedule" required value={formData.schedule} onChange={handleChange} className="form-control" placeholder="e.g. 10:00 AM - 04:00 PM" />
                                    </div>
                                </>
                            )}
                            <div className="form-group">
                                <label>Department</label>
                                <select name="department" value={formData.department} onChange={handleChange} className="form-control">
                                    <option value="">Select Department</option>
                                    <option value="OPD">OPD</option>
                                    <option value="OT">OT</option>
                                    <option value="Pharmacy">Pharmacy</option>
                                    <option value="Front Desk">Front Desk</option>
                                    <option value="Housekeeping">Housekeeping</option>
                                    <option value="Administration">Administration</option>
                                </select>
                            </div>
                            <div className="form-group">
                                <label>Employment Status</label>
                                <select name="status" value={formData.status} onChange={handleChange} className="form-control">
                                    <option value="Active">Active</option>
                                    <option value="Inactive">Inactive</option>
                                    <option value="On Leave">On Leave</option>
                                </select>
                            </div>
                            <div className="form-group">
                                <label>Date of Joining</label>
                                <input type="date" name="joining_date" value={formData.joining_date} onChange={handleChange} className="form-control" />
                            </div>
                            <div className="form-group">
                                <label>Salary Information</label>
                                <div style={{ position: 'relative' }}>
                                    <span style={{ position: 'absolute', left: '12px', top: '10px', color: 'var(--text-muted)' }}>₹</span>
                                    <input type="number" name="salary" value={formData.salary} onChange={handleChange} className="form-control" style={{ paddingLeft: '28px' }} placeholder="0.00" />
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Section: Contact Info */}
                    <div style={{ marginBottom: '32px' }}>
                        <h4 style={{ color: 'var(--primary)', marginBottom: '16px', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '8px' }}>
                            <span className="material-icons" style={{ fontSize: '18px' }}>contact_phone</span> Contact Information
                        </h4>
                        <div className="grid-2">
                            <div className="form-group">
                                <label>Email Address</label>
                                <input type="email" name="email" value={formData.email} onChange={handleChange} className="form-control" placeholder="staff@hospital.com" />
                            </div>
                            <div className="form-group">
                                <label>Phone Number *</label>
                                <input type="tel" name="phone" required value={formData.phone} onChange={handleChange} className="form-control" placeholder="Enter mobile number" />
                            </div>
                            <div className="form-group" style={{ gridColumn: '1 / -1' }}>
                                <label>Residential Address</label>
                                <textarea name="address" rows="3" value={formData.address} onChange={handleChange} className="form-control" placeholder="Enter full address"></textarea>
                            </div>
                        </div>
                    </div>

                    {/* Section: Emergency Contact */}
                    <div style={{ marginBottom: '32px' }}>
                        <h4 style={{ color: 'var(--danger)', marginBottom: '16px', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '8px' }}>
                            <span className="material-icons" style={{ fontSize: '18px' }}>emergency</span> Emergency Contact
                        </h4>
                        <div className="grid-2">
                            <div className="form-group">
                                <label>Contact Person Name</label>
                                <input type="text" name="emergency_contact_name" value={formData.emergency_contact_name} onChange={handleChange} className="form-control" />
                            </div>
                            <div className="form-group">
                                <label>Emergency Phone</label>
                                <input type="tel" name="emergency_contact_phone" value={formData.emergency_contact_phone} onChange={handleChange} className="form-control" />
                            </div>
                        </div>
                    </div>

                    <div className="flex-between" style={{ marginTop: '40px', paddingTop: '20px', borderTop: '1px solid var(--border)' }}>
                        <button type="button" onClick={() => setFormData({ ...formData, name: '' })} className="btn btn-secondary">
                            Clear Form
                        </button>
                        <button type="submit" disabled={loading} className="btn btn-primary" style={{ minWidth: '160px' }}>
                            {loading ? (
                                <>
                                    <span className="material-icons spinning">sync</span> Processing...
                                </>
                            ) : (
                                <>
                                    <span className="material-icons">save</span> Register Staff
                                </>
                            )}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default StaffRegistration;
