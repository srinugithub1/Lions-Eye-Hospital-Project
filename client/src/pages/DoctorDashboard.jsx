import React, { useState, useEffect } from 'react';
import MedicineSearch from '../components/MedicineSearch';
import { useLocation, useNavigate } from 'react-router-dom';
import './DoctorDashboard.css';

// --- Shared Components ---

// Eye Diagram Read-Only Component
const EyeDiagram = ({ title, value, diagramType }) => {
    const renderDiagram = () => {
        switch (diagramType) {
            case 'lids': return (<svg viewBox="0 0 200 120" style={{ width: '100%', height: '100%' }}><ellipse cx="100" cy="60" rx="70" ry="35" fill="white" stroke="#2c3e50" strokeWidth="2" /><path d="M 30 60 Q 100 30, 170 60" fill="none" stroke="#2c3e50" strokeWidth="2" /><path d="M 30 60 Q 100 90, 170 60" fill="none" stroke="#2c3e50" strokeWidth="2" /><circle cx="100" cy="60" r="25" fill="#7fb3d5" stroke="#2c3e50" strokeWidth="2" /><circle cx="100" cy="60" r="12" fill="#1a1a1a" /><line x1="30" y1="30" x2="25" y2="20" stroke="#2c3e50" strokeWidth="1" /><line x1="50" y1="35" x2="48" y2="25" stroke="#2c3e50" strokeWidth="1" /><line x1="70" y1="38" x2="70" y2="28" stroke="#2c3e50" strokeWidth="1" /><line x1="90" y1="40" x2="92" y2="30" stroke="#2c3e50" strokeWidth="1" /><line x1="110" y1="40" x2="108" y2="30" stroke="#2c3e50" strokeWidth="1" /><line x1="130" y1="38" x2="130" y2="28" stroke="#2c3e50" strokeWidth="1" /><line x1="150" y1="35" x2="152" y2="25" stroke="#2c3e50" strokeWidth="1" /><line x1="170" y1="30" x2="175" y2="20" stroke="#2c3e50" strokeWidth="1" /><ellipse cx="28" cy="60" rx="6" ry="8" fill="#e8b4b8" stroke="#2c3e50" strokeWidth="1" /></svg>);
            case 'cornea': return (<svg viewBox="0 0 200 200" style={{ width: '100%', height: '100%' }}><circle cx="100" cy="100" r="80" fill="white" stroke="#2c3e50" strokeWidth="2" /><line x1="100" y1="20" x2="100" y2="180" stroke="#95a5a6" strokeWidth="1" strokeDasharray="4,4" /><line x1="20" y1="100" x2="180" y2="100" stroke="#95a5a6" strokeWidth="1" strokeDasharray="4,4" /><line x1="44" y1="44" x2="156" y2="156" stroke="#95a5a6" strokeWidth="1" strokeDasharray="4,4" /><line x1="156" y1="44" x2="44" y2="156" stroke="#95a5a6" strokeWidth="1" strokeDasharray="4,4" /><circle cx="100" cy="100" r="35" fill="none" stroke="#2c3e50" strokeWidth="2" /><circle cx="100" cy="100" r="4" fill="#2c3e50" /></svg>);
            case 'lens': return (<svg viewBox="0 0 200 200" style={{ width: '100%', height: '100%' }}><circle cx="100" cy="100" r="70" fill="white" stroke="#2c3e50" strokeWidth="2" /><ellipse cx="100" cy="100" rx="35" ry="55" fill="none" stroke="#2c3e50" strokeWidth="2" strokeDasharray="4,4" /><circle cx="100" cy="100" r="25" fill="#e8f4f8" stroke="#2c3e50" strokeWidth="2" /><line x1="100" y1="75" x2="100" y2="125" stroke="#7f8c8d" strokeWidth="1.5" /><line x1="78" y1="90" x2="122" y2="110" stroke="#7f8c8d" strokeWidth="1.5" /><line x1="78" y1="110" x2="122" y2="90" stroke="#7f8c8d" strokeWidth="1.5" /></svg>);
            case 'fundus': return (<svg viewBox="0 0 200 200" style={{ width: '100%', height: '100%' }}><circle cx="100" cy="100" r="80" fill="#f9e6d5" stroke="#2c3e50" strokeWidth="2" /><circle cx="70" cy="100" r="18" fill="#ffd7b5" stroke="#c0392b" strokeWidth="2" /><circle cx="120" cy="100" r="12" fill="#f4d6a6" stroke="#95a5a6" strokeWidth="1" /><path d="M 70 82 Q 90 60, 120 50" fill="none" stroke="#c0392b" strokeWidth="2.5" /><path d="M 71 83 Q 88 62, 115 52" fill="none" stroke="#e74c3c" strokeWidth="1.5" /><path d="M 70 118 Q 95 135, 125 145" fill="none" stroke="#c0392b" strokeWidth="2.5" /><path d="M 71 117 Q 93 133, 120 143" fill="none" stroke="#e74c3c" strokeWidth="1.5" /><path d="M 70 82 Q 55 65, 35 55" fill="none" stroke="#c0392b" strokeWidth="2.5" /><path d="M 69 83 Q 57 67, 38 58" fill="none" stroke="#e74c3c" strokeWidth="1.5" /><path d="M 70 118 Q 50 130, 30 145" fill="none" stroke="#c0392b" strokeWidth="2.5" /><path d="M 69 117 Q 52 128, 33 142" fill="none" stroke="#e74c3c" strokeWidth="1.5" /><path d="M 70 80 Q 85 58, 110 48" fill="none" stroke="#8b0000" strokeWidth="2" /><path d="M 70 120 Q 90 137, 118 148" fill="none" stroke="#8b0000" strokeWidth="2" /><path d="M 70 80 Q 58 63, 40 53" fill="none" stroke="#8b0000" strokeWidth="2" /><path d="M 70 120 Q 55 132, 35 148" fill="none" stroke="#8b0000" strokeWidth="2" /></svg>);
            default: return null;
        }
    };
    return (
        <div className="card" style={{ height: '100%', padding: '0', overflow: 'hidden', border: '1px solid var(--border)' }}>
            <div style={{ padding: '8px', background: 'var(--bg-main)', borderBottom: '1px solid var(--border)', fontWeight: '600', color: 'var(--text-main)', textAlign: 'center', fontSize: '0.8rem' }}>
                {title}
            </div>
            <div style={{ height: '120px', display: 'flex', justifyContent: 'center', alignItems: 'center', background: '#f8fafc', padding: '8px' }}>
                {renderDiagram()}
            </div>
            <div style={{ padding: '8px', borderTop: '1px solid var(--border)', fontSize: '0.8rem', color: 'var(--text-main)', minHeight: '40px', background: 'white' }}>
                {value || <span style={{ color: 'var(--text-muted)', fontStyle: 'italic' }}>No findings recorded</span>}
            </div>
        </div>
    );
};

// Collapsible Section (Reused)
const Section = ({ title, icon, children, defaultOpen = false }) => {
    const [isOpen, setIsOpen] = useState(defaultOpen);
    return (
        <div className="card" style={{ marginBottom: '24px', overflow: 'visible' }}>
            <div
                className="card-header"
                onClick={() => setIsOpen(!isOpen)}
                style={{
                    cursor: 'pointer',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    background: isOpen ? 'var(--primary-light)' : 'white',
                    borderBottom: isOpen ? '1px solid var(--border)' : 'none',
                    transition: 'background 0.3s'
                }}
            >
                <div className="card-title" style={{ display: 'flex', alignItems: 'center', gap: '8px', color: isOpen ? 'var(--primary)' : 'var(--text-main)' }}>
                    <span className="material-icons" style={{ color: isOpen ? 'var(--primary)' : 'var(--text-muted)' }}>{icon}</span>
                    {title}
                </div>
                <span className="material-icons" style={{ transform: isOpen ? 'rotate(180deg)' : 'rotate(0deg)', transition: 'transform 0.3s', color: 'var(--text-muted)' }}>expand_more</span>
            </div>
            {isOpen && <div className="card-body fade-in">{children}</div>}
        </div>
    );
};

const ScreeningReports = ({ history }) => {
    const [activeTab, setActiveTab] = useState('s1');

    if (!history) return <div style={{ padding: '20px', textAlign: 'center', color: 'var(--text-muted)' }}>Loading records...</div>;

    const s1 = history.s1 || {};
    const s2 = history.s2 || {};

    return (
        <div className="card" style={{ height: '100%', overflowY: 'auto', borderRight: '1px solid var(--border)', borderRadius: '0', borderLeft: 'none', borderTop: 'none', borderBottom: 'none' }}>
            <div className="card-header" style={{ position: 'sticky', top: 0, zIndex: 10, background: 'white' }}>
                <div className="card-title" style={{ marginBottom: '12px' }}>Patient History</div>
                <div style={{ display: 'flex', gap: '4px', background: 'var(--bg-main)', padding: '4px', borderRadius: '8px' }}>
                    <button
                        type="button"
                        onClick={() => setActiveTab('s1')}
                        style={{
                            flex: 1, padding: '8px', border: 'none', borderRadius: '6px', cursor: 'pointer', fontWeight: 'bold', fontSize: '0.85rem',
                            background: activeTab === 's1' ? 'white' : 'transparent',
                            color: activeTab === 's1' ? 'var(--primary)' : 'var(--text-muted)',
                            boxShadow: activeTab === 's1' ? 'var(--shadow-sm)' : 'none',
                            transition: 'all 0.2s'
                        }}
                    >
                        Screening 1
                    </button>
                    <button
                        type="button"
                        onClick={() => setActiveTab('s2')}
                        style={{
                            flex: 1, padding: '8px', border: 'none', borderRadius: '6px', cursor: 'pointer', fontWeight: 'bold', fontSize: '0.85rem',
                            background: activeTab === 's2' ? 'white' : 'transparent',
                            color: activeTab === 's2' ? 'var(--secondary)' : 'var(--text-muted)',
                            boxShadow: activeTab === 's2' ? 'var(--shadow-sm)' : 'none',
                            transition: 'all 0.2s'
                        }}
                    >
                        Screening 2
                    </button>
                </div>
            </div>

            <div className="card-body" style={{ padding: '16px' }}>
                {/* TAB 1: SCREENING 1 */}
                {activeTab === 's1' && (
                    <div className="fade-in">
                        <div style={{ marginBottom: '20px' }}>
                            <h4 style={{ fontSize: '0.9rem', color: 'var(--text-muted)', marginBottom: '8px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Chief Complaint</h4>
                            <div style={{ fontSize: '0.95rem', color: 'var(--text-main)', background: 'var(--bg-main)', padding: '12px', borderRadius: '6px' }}>{s1.chief_complaint || 'None'}</div>
                        </div>
                        <div style={{ marginBottom: '20px' }}>
                            <h4 style={{ fontSize: '0.9rem', color: 'var(--text-muted)', marginBottom: '8px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Visual Acuity (OD / OS)</h4>
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
                                <div style={{ padding: '8px', border: '1px solid var(--border)', borderRadius: '6px' }}>
                                    <div style={{ textAlign: 'center', fontWeight: 'bold', color: 'var(--primary)', marginBottom: '4px' }}>Right Eye</div>
                                    <div style={{ fontSize: '0.8rem' }}>UA: {s1.visual_acuity_data?.od?.unaidedDistance || '-'}</div>
                                    <div style={{ fontSize: '0.8rem' }}>Gl: {s1.visual_acuity_data?.od?.withGlassesDistance || '-'}</div>
                                    <div style={{ fontSize: '0.8rem' }}>PH: {s1.visual_acuity_data?.od?.pinHole || '-'}</div>
                                </div>
                                <div style={{ padding: '8px', border: '1px solid var(--border)', borderRadius: '6px' }}>
                                    <div style={{ textAlign: 'center', fontWeight: 'bold', color: 'var(--primary)', marginBottom: '4px' }}>Left Eye</div>
                                    <div style={{ fontSize: '0.8rem' }}>UA: {s1.visual_acuity_data?.os?.unaidedDistance || '-'}</div>
                                    <div style={{ fontSize: '0.8rem' }}>Gl: {s1.visual_acuity_data?.os?.withGlassesDistance || '-'}</div>
                                    <div style={{ fontSize: '0.8rem' }}>PH: {s1.visual_acuity_data?.os?.pinHole || '-'}</div>
                                </div>
                            </div>
                        </div>
                        <div style={{ marginBottom: '20px' }}>
                            <h4 style={{ fontSize: '0.9rem', color: 'var(--text-muted)', marginBottom: '8px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Initial Diagnosis</h4>
                            <div style={{ fontSize: '0.95rem', color: 'var(--text-main)', background: 'var(--bg-main)', padding: '12px', borderRadius: '6px' }}>{s1.diagnosis || 'None'}</div>
                        </div>
                        {(s1.drawing_od || s1.drawing_os) && (
                            <div>
                                <h4 style={{ fontSize: '0.9rem', color: 'var(--text-muted)', marginBottom: '8px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Drawings</h4>
                                <div style={{ display: 'flex', gap: '8px' }}>
                                    {s1.drawing_od && <img src={s1.drawing_od} alt="OD" style={{ width: '50%', border: '1px solid var(--border)', borderRadius: '4px' }} />}
                                    {s1.drawing_os && <img src={s1.drawing_os} alt="OS" style={{ width: '50%', border: '1px solid var(--border)', borderRadius: '4px' }} />}
                                </div>
                            </div>
                        )}
                    </div>
                )}

                {/* TAB 2: SCREENING 2 */}
                {activeTab === 's2' && (
                    <div className="fade-in">
                        {s2.technician_name ? (
                            <>
                                <div style={{ marginBottom: '20px' }}>
                                    <h4 style={{ fontSize: '0.9rem', color: 'var(--text-muted)', marginBottom: '8px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Clinical Diagnosis</h4>
                                    <div style={{ fontSize: '0.95rem', color: 'var(--text-main)', background: 'var(--bg-main)', padding: '12px', borderRadius: '6px' }}>{s2.diagnosis_details?.diagnosis || 'None'}</div>
                                </div>
                                <div style={{ marginBottom: '20px' }}>
                                    <h4 style={{ fontSize: '0.9rem', color: 'var(--text-muted)', marginBottom: '8px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Fundus Exam</h4>
                                    <div className="grid-2">
                                        <div style={{ fontSize: '0.8rem' }}>Media: <strong>{s2.fundus_exam?.media || '-'}</strong></div>
                                        <div style={{ fontSize: '0.8rem' }}>Vessels: <strong>{s2.fundus_exam?.vessels || '-'}</strong></div>
                                        <div style={{ fontSize: '0.8rem' }}>Macula: <strong>{s2.fundus_exam?.macula || '-'}</strong></div>
                                        <div style={{ fontSize: '0.8rem' }}>Periphery: <strong>{s2.fundus_exam?.periphery || '-'}</strong></div>
                                    </div>
                                </div>
                                <div style={{ marginBottom: '20px' }}>
                                    <h4 style={{ fontSize: '0.9rem', color: 'var(--text-muted)', marginBottom: '8px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Clinical Diagrams</h4>
                                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
                                        <EyeDiagram title="Lids (OD)" value={s2.diagrams?.lidsOD} diagramType="lids" />
                                        <EyeDiagram title="Cornea (OD)" value={s2.diagrams?.corneaOD} diagramType="cornea" />
                                        <EyeDiagram title="Lens (OD)" value={s2.diagrams?.lensOD} diagramType="lens" />
                                        <EyeDiagram title="Fundus (OD)" value={s2.diagrams?.fundusOD} diagramType="fundus" />

                                        <EyeDiagram title="Lids (OS)" value={s2.diagrams?.lidsOS} diagramType="lids" />
                                        <EyeDiagram title="Cornea (OS)" value={s2.diagrams?.corneaOS} diagramType="cornea" />
                                        <EyeDiagram title="Lens (OS)" value={s2.diagrams?.lensOS} diagramType="lens" />
                                        <EyeDiagram title="Fundus (OS)" value={s2.diagrams?.fundusOS} diagramType="fundus" />
                                    </div>
                                </div>
                            </>
                        ) : (
                            <div style={{ textAlign: 'center', padding: '40px', color: 'var(--text-muted)' }}>No Clinical Exam Record</div>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
};

const ConsultationForm = ({ patient, history, onComplete, onCancel }) => {
    const [consultationType, setConsultationType] = useState(null);
    const [formData, setFormData] = useState({
        diagnosis: history?.s2?.diagnosis_details?.diagnosis || '',
        sphereOD: '', cylinderOD: '', axisOD: '', addOD: '',
        sphereOS: '', cylinderOS: '', axisOS: '', addOS: '',
        lensType: 'Single Vision', frameRecommendation: '',
        medicines: [{ name: '', dosage: '', frequency: '', duration: '', instructions: '' }],
        surgeryType: '', surgeryEye: 'Both Eyes', surgeryDetails: '',
        preOpInstructions: '', counselingNotes: '', surgeryDate: '',
        followUpDate: '', additionalNotes: '', doctorName: 'Dr. Admin',
        completionTime: new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })
    });

    useEffect(() => {
        if (history?.s2?.diagnosis_details?.diagnosis) {
            setFormData(prev => ({ ...prev, diagnosis: history.s2.diagnosis_details.diagnosis }));
        }
    }, [history]);

    const addMedicine = () => {
        setFormData({ ...formData, medicines: [...formData.medicines, { name: '', dosage: '', frequency: '', duration: '', instructions: '' }] });
    };

    const updateMedicine = (index, field, value) => {
        const newMedicines = [...formData.medicines];
        newMedicines[index][field] = value;
        setFormData({ ...formData, medicines: newMedicines });
    };

    const removeMedicine = (index) => {
        const newMedicines = formData.medicines.filter((_, i) => i !== index);
        setFormData({ ...formData, medicines: newMedicines });
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        onComplete({ ...formData, consultationType });
    };

    return (
        <form onSubmit={handleSubmit} style={{ height: '100%', overflowY: 'auto', padding: '24px' }}>
            <div style={{ marginBottom: '24px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <h2 style={{ fontSize: '1.5rem', margin: 0 }}>Consultation</h2>
                <button type="button" onClick={onCancel} className="btn btn-secondary" style={{ padding: '8px 16px' }}>
                    <span className="material-icons">close</span> Close
                </button>
            </div>

            <Section title="Final Diagnosis" icon="medical_services" defaultOpen={true}>
                <textarea
                    className="form-control"
                    rows="3"
                    placeholder="Enter complete diagnosis..."
                    value={formData.diagnosis}
                    onChange={(e) => setFormData({ ...formData, diagnosis: e.target.value })}
                    required
                />
            </Section>

            {!consultationType && (
                <div style={{ marginTop: '40px' }}>
                    <h3 style={{ fontSize: '1.1rem', marginBottom: '24px', textAlign: 'center', color: 'var(--text-muted)' }}>CHOOSE ACTION PLAN</h3>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '32px' }}>
                        <div
                            onClick={() => setConsultationType('type1')}
                            className="card"
                            style={{ padding: '40px', textAlign: 'center', cursor: 'pointer', transition: 'all 0.3s', border: '2px solid transparent' }}
                            onMouseOver={e => { e.currentTarget.style.borderColor = 'var(--primary)'; e.currentTarget.style.transform = 'translateY(-5px)'; }}
                            onMouseOut={e => { e.currentTarget.style.borderColor = 'transparent'; e.currentTarget.style.transform = 'translateY(0)'; }}
                        >
                            <span className="material-icons" style={{ fontSize: '64px', color: 'var(--primary)', marginBottom: '16px' }}>medication</span>
                            <h3 style={{ fontSize: '1.25rem', marginBottom: '8px' }}>Prescribe Medicines / Glasses</h3>
                            <p style={{ color: 'var(--text-muted)' }}>For standard OP visits requiring pharmacy or opticals.</p>
                        </div>
                        <div
                            onClick={() => setConsultationType('type2')}
                            className="card"
                            style={{ padding: '40px', textAlign: 'center', cursor: 'pointer', transition: 'all 0.3s', border: '2px solid transparent' }}
                            onMouseOver={e => { e.currentTarget.style.borderColor = 'var(--secondary)'; e.currentTarget.style.transform = 'translateY(-5px)'; }}
                            onMouseOut={e => { e.currentTarget.style.borderColor = 'transparent'; e.currentTarget.style.transform = 'translateY(0)'; }}
                        >
                            <span className="material-icons" style={{ fontSize: '64px', color: 'var(--secondary)', marginBottom: '16px' }}>local_hospital</span>
                            <h3 style={{ fontSize: '1.25rem', marginBottom: '8px' }}>Recommend Surgery</h3>
                            <p style={{ color: 'var(--text-muted)' }}>Patient needs surgical intervention. Proceed to counseling.</p>
                        </div>
                    </div>
                </div>
            )}

            {consultationType === 'type1' && (
                <div className="fade-in">
                    <Section title="Spectacles Prescription" icon="visibility">
                        <div className="modern-table-container">
                            <table className="modern-table" style={{ textAlign: 'center' }}>
                                <thead>
                                    <tr>
                                        <th>Eye</th>
                                        <th>Sphere (SPH)</th>
                                        <th>Cylinder (CYL)</th>
                                        <th>Axis</th>
                                        <th>Add</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    <tr>
                                        <td style={{ fontWeight: 'bold', color: 'var(--primary)' }}>OD</td>
                                        <td><input type="text" className="form-control" style={{ textAlign: 'center' }} value={formData.sphereOD} onChange={(e) => setFormData({ ...formData, sphereOD: e.target.value })} /></td>
                                        <td><input type="text" className="form-control" style={{ textAlign: 'center' }} value={formData.cylinderOD} onChange={(e) => setFormData({ ...formData, cylinderOD: e.target.value })} /></td>
                                        <td><input type="text" className="form-control" style={{ textAlign: 'center' }} value={formData.axisOD} onChange={(e) => setFormData({ ...formData, axisOD: e.target.value })} /></td>
                                        <td><input type="text" className="form-control" style={{ textAlign: 'center' }} value={formData.addOD} onChange={(e) => setFormData({ ...formData, addOD: e.target.value })} /></td>
                                    </tr>
                                    <tr>
                                        <td style={{ fontWeight: 'bold', color: 'var(--secondary)' }}>OS</td>
                                        <td><input type="text" className="form-control" style={{ textAlign: 'center' }} value={formData.sphereOS} onChange={(e) => setFormData({ ...formData, sphereOS: e.target.value })} /></td>
                                        <td><input type="text" className="form-control" style={{ textAlign: 'center' }} value={formData.cylinderOS} onChange={(e) => setFormData({ ...formData, cylinderOS: e.target.value })} /></td>
                                        <td><input type="text" className="form-control" style={{ textAlign: 'center' }} value={formData.axisOS} onChange={(e) => setFormData({ ...formData, axisOS: e.target.value })} /></td>
                                        <td><input type="text" className="form-control" style={{ textAlign: 'center' }} value={formData.addOS} onChange={(e) => setFormData({ ...formData, addOS: e.target.value })} /></td>
                                    </tr>
                                </tbody>
                            </table>
                        </div>
                        <div className="grid-2" style={{ marginTop: '16px' }}>
                            <div className="form-group">
                                <label>Lens Type</label>
                                <select className="form-control" value={formData.lensType} onChange={(e) => setFormData({ ...formData, lensType: e.target.value })}>
                                    <option value="Single Vision">Single Vision</option>
                                    <option value="Bifocal">Bifocal</option>
                                    <option value="Progressive">Progressive (Multifocal)</option>
                                    <option value="Reading Glasses">Reading Glasses</option>
                                    <option value="Computer Glasses">Computer Glasses</option>
                                </select>
                            </div>
                            <div className="form-group">
                                <label>Frame Recommendation</label>
                                <input type="text" className="form-control" value={formData.frameRecommendation} onChange={(e) => setFormData({ ...formData, frameRecommendation: e.target.value })} />
                            </div>
                        </div>
                    </Section>

                    <Section title="Medicines" icon="pill">
                        <div className="modern-table-container" style={{ overflow: 'visible' }}>
                            <table className="modern-table">
                                <thead>
                                    <tr>
                                        <th style={{ width: '25%' }}>Medicine</th>
                                        <th style={{ width: '20%' }}>Dosage</th>
                                        <th style={{ width: '15%' }}>Frequency</th>
                                        <th style={{ width: '15%' }}>Duration</th>
                                        <th style={{ width: '20%' }}>Instructions</th>
                                        <th style={{ width: '5%' }}></th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {formData.medicines.map((medicine, index) => (
                                        <tr key={index}>
                                            <td>
                                                <MedicineSearch
                                                    value={medicine.name}
                                                    onChange={(val) => updateMedicine(index, 'name', val)}
                                                    onSelect={(item) => {
                                                        updateMedicine(index, 'name', item.name);
                                                        // Smart Dosage Auto-fill based on Type
                                                        let defaultDosage = '';
                                                        if (item.type?.toLowerCase().includes('tablet')) defaultDosage = '1 Tablet';
                                                        else if (item.type?.toLowerCase().includes('capsule')) defaultDosage = '1 Capsule';
                                                        else if (item.type?.toLowerCase().includes('drop')) defaultDosage = '1 Drop';
                                                        else if (item.type?.toLowerCase().includes('syrup')) defaultDosage = '5 ml';
                                                        else if (item.type?.toLowerCase().includes('ointment')) defaultDosage = '1 App';

                                                        if (defaultDosage) updateMedicine(index, 'dosage', defaultDosage);
                                                    }}
                                                />
                                            </td>
                                            <td>
                                                <select
                                                    className="form-control"
                                                    value={medicine.dosage}
                                                    onChange={(e) => updateMedicine(index, 'dosage', e.target.value)}
                                                >
                                                    <option value="">Select Dosage</option>
                                                    <option value="1 Tablet">1 Tablet</option>
                                                    <option value="1/2 Tablet">1/2 Tablet</option>
                                                    <option value="1 Capsule">1 Capsule</option>
                                                    <option value="1 Drop">1 Drop</option>
                                                    <option value="2 Drops">2 Drops</option>
                                                    <option value="3 Drops">3 Drops</option>
                                                    <option value="5 ml">5 ml</option>
                                                    <option value="10 ml">10 ml</option>
                                                    <option value="1 Sachet">1 Sachet</option>
                                                    <option value="1 App">1 App (Ap)</option>
                                                </select>
                                            </td>
                                            <td>
                                                <select className="form-control" value={medicine.frequency} onChange={(e) => updateMedicine(index, 'frequency', e.target.value)}>
                                                    <option value="">Select Frequency</option>
                                                    <option value="OD">OD (Once Daily)</option>
                                                    <option value="BD">BD (Twice Daily)</option>
                                                    <option value="TDS">TDS (Thrice Daily)</option>
                                                    <option value="QID">QID (4 Times Daily)</option>
                                                    <option value="HS">HS (Bedtime)</option>
                                                    <option value="SOS">SOS (Emergency)</option>
                                                    <option value="PRN">PRN (As Needed)</option>
                                                    <option value="Stat">Stat (Immediately)</option>
                                                </select>
                                            </td>
                                            <td>
                                                <input
                                                    type="text"
                                                    list={`duration-options-${index}`}
                                                    className="form-control"
                                                    value={medicine.duration}
                                                    onChange={(e) => updateMedicine(index, 'duration', e.target.value)}
                                                    placeholder="e.g. 5 Days"
                                                />
                                                <datalist id={`duration-options-${index}`}>
                                                    <option value="3 Days" />
                                                    <option value="5 Days" />
                                                    <option value="7 Days" />
                                                    <option value="10 Days" />
                                                    <option value="15 Days" />
                                                    <option value="1 Month" />
                                                    <option value="Till Next Visit" />
                                                </datalist>
                                            </td>
                                            <td>
                                                <input
                                                    type="text"
                                                    list={`instruction-options-${index}`}
                                                    className="form-control"
                                                    value={medicine.instructions}
                                                    onChange={(e) => updateMedicine(index, 'instructions', e.target.value)}
                                                    placeholder="e.g. After Food"
                                                />
                                                <datalist id={`instruction-options-${index}`}>
                                                    <option value="After Food" />
                                                    <option value="Before Food" />
                                                    <option value="With Water" />
                                                    <option value="Before Sleep" />
                                                    <option value="Empty Stomach" />
                                                    <option value="Apply Externally" />
                                                </datalist>
                                            </td>
                                            <td>
                                                <button type="button" onClick={() => removeMedicine(index)} style={{ border: 'none', background: 'transparent', color: 'var(--danger)', cursor: 'pointer' }}>
                                                    <span className="material-icons">delete</span>
                                                </button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                        <button type="button" className="btn btn-secondary" onClick={addMedicine} style={{ marginTop: '16px', width: '100%' }}>
                            <span className="material-icons">add</span> Add Medicine
                        </button>
                    </Section>
                </div>
            )}

            {consultationType === 'type2' && (
                <div className="fade-in">
                    <div style={{ padding: '16px', background: 'var(--warning-light)', color: 'var(--warning-dark)', borderRadius: '8px', marginBottom: '24px', border: '1px solid var(--warning)', display: 'flex', alignItems: 'center', gap: '12px' }}>
                        <span className="material-icons">warning</span>
                        <strong>Surgery Recommended:</strong> Patient will be redirected to the Counseling Queue.
                    </div>
                    <Section title="Surgery Order" icon="local_hospital" defaultOpen={true}>
                        <div className="grid-2">
                            <div className="form-group">
                                <label>Surgery Type</label>
                                <select className="form-control" value={formData.surgeryType} onChange={(e) => setFormData({ ...formData, surgeryType: e.target.value })} required>
                                    <option value="">Select</option><option value="Cataract">Cataract</option><option value="LASIK">LASIK</option><option value="Glaucoma">Glaucoma</option><option value="Others">Others</option>
                                </select>
                            </div>
                            <div className="form-group">
                                <label>Affected Eye</label>
                                <select className="form-control" value={formData.surgeryEye} onChange={(e) => setFormData({ ...formData, surgeryEye: e.target.value })} required>
                                    <option value="Both Eyes">Both Eyes</option><option value="Right Eye (OD)">Right Eye (OD)</option><option value="Left Eye (OS)">Left Eye (OS)</option>
                                </select>
                            </div>
                        </div>
                        <div className="form-group">
                            <label>Specific Surgery Details</label>
                            <textarea className="form-control" rows="3" value={formData.surgeryDetails} onChange={(e) => setFormData({ ...formData, surgeryDetails: e.target.value })} required />
                        </div>
                        <div className="form-group">
                            <label>Notes for Counselor</label>
                            <textarea className="form-control" rows="3" value={formData.counselingNotes} onChange={(e) => setFormData({ ...formData, counselingNotes: e.target.value })} />
                        </div>
                    </Section>
                </div>
            )}

            {consultationType && (
                <div className="fade-in">
                    <Section title="Follow Up & Advice" icon="event_note">
                        <div className="grid-2">
                            <div className="form-group"><label>Follow-Up Date</label><input type="date" className="form-control" value={formData.followUpDate} onChange={(e) => setFormData({ ...formData, followUpDate: e.target.value })} /></div>
                        </div>
                        <div className="form-group" style={{ marginTop: '16px' }}><label>Additional Advice</label><textarea className="form-control" rows="3" value={formData.additionalNotes} onChange={(e) => setFormData({ ...formData, additionalNotes: e.target.value })} /></div>
                    </Section>

                    <div style={{ display: 'flex', gap: '16px', marginTop: '40px', paddingTop: '24px', borderTop: '1px solid var(--border)' }}>
                        <button type="button" onClick={() => setConsultationType(null)} className="btn btn-secondary">
                            <span className="material-icons">arrow_back</span> Change Type
                        </button>
                        <button type="submit" className="btn btn-primary" style={{ flex: 1 }}>
                            <span className="material-icons">check_circle</span> Complete Consultation
                        </button>
                    </div>
                </div>
            )}
        </form>
    );
};

const DoctorDashboard = () => {
    const [queue, setQueue] = useState([]);
    const [loading, setLoading] = useState(true);
    const [selectedPatient, setSelectedPatient] = useState(null);
    const [history, setHistory] = useState(null);

    const location = useLocation();
    const navigate = useNavigate();

    const fetchQueue = async () => {
        try {
            const res = await fetch('http://localhost:5003/api/doctor/queue');
            const data = await res.json();
            if (data.success) setQueue(data.queue);
        } catch (err) { console.error(err); } finally { setLoading(false); }
    };

    const fetchHistory = async (visitId) => {
        try {
            const res = await fetch(`http://localhost:5003/api/doctor/full-history/${visitId}`);
            const data = await res.json();
            if (data.success) {
                setHistory({ s1: data.screening1, s2: data.screening2 });
            }
        } catch (err) { console.error(err); }
    };

    useEffect(() => {
        if (location.state && (location.state.patient || location.state.selectedPatient)) {
            handleSelectPatient(location.state.patient || location.state.selectedPatient);
        }
    }, [location]);

    useEffect(() => {
        fetchQueue();
        const interval = setInterval(fetchQueue, 30000);
        return () => clearInterval(interval);
    }, []);

    const handleSelectPatient = (patient) => {
        setSelectedPatient(patient);
        setHistory(null);
        fetchHistory(patient.visitId);
    };

    const handleSubmission = async (formData) => {
        if (!selectedPatient) return;
        try {
            const payload = {
                visitId: selectedPatient.visitId,
                patientId: selectedPatient.patientId,
                diagnosis: formData.diagnosis,
                prescription: formData,
                advice: formData.additionalNotes,
                followUp: formData.followUpDate,
                doctorName: formData.doctorName
            };

            const res = await fetch('http://localhost:5003/api/doctor/submit', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload),
            });
            const data = await res.json();
            if (data.success) {
                alert('Consultation Completed Successfully!');
                setSelectedPatient(null);
                setHistory(null);
                fetchQueue();
            } else {
                alert('Submission Failed: ' + data.message);
            }
        } catch (err) { alert('Error submitting form'); }
    };

    if (!selectedPatient) {
        return (
            <div style={{ maxWidth: '1400px', margin: '40px auto', padding: '0 24px' }}>
                <div className="card">
                    <div className="card-body" style={{ padding: '40px' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
                            <h2 style={{ fontSize: '1.5rem', fontWeight: 'bold' }}>🩺 Patient Queue (Consultation)</h2>
                            <span className="badge badge-primary">{queue.length} Waiting</span>
                        </div>
                        {queue.length === 0 ? (
                            <div style={{ textAlign: 'center', padding: '60px', color: 'var(--text-muted)' }}>
                                <span className="material-icons" style={{ fontSize: '80px', marginBottom: '24px', opacity: 0.2 }}>medical_services</span>
                                <h3>No Patients Waiting</h3>
                                <p>Relax, Doctor. The queue is empty.</p>
                            </div>
                        ) : (
                            <div className="grid-3">
                                {queue.map(p => (
                                    <div key={p.visitId} className="card" onClick={() => handleSelectPatient(p)} style={{ cursor: 'pointer', padding: '16px', transition: 'all 0.2s', border: '1px solid var(--border)' }}>
                                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '12px' }}>
                                            <strong style={{ fontSize: '1.25rem', color: 'var(--primary)' }}>{p.opNo}</strong>
                                            <span className="badge badge-new">{p.type}</span>
                                        </div>
                                        <div style={{ fontWeight: '600', marginBottom: '8px' }}>{p.name}</div>
                                        <div style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>MR No: <strong>{p.mrNo}</strong></div>
                                        <div style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>{p.age} Y / {p.gender}</div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="doctor-dashboard-container" style={{ height: '100vh', display: 'flex', flexDirection: 'column' }}>
            {/* Split View */}
            <div style={{ flex: 1, display: 'grid', gridTemplateColumns: 'minmax(350px, 30%) 1fr', height: '100%', overflow: 'hidden' }}>
                {/* Left Panel: History */}
                <div style={{ height: '100%', overflow: 'hidden', background: 'var(--bg-main)' }}>
                    <ScreeningReports history={history} />
                </div>

                {/* Right Panel: Consultation */}
                <div style={{ height: '100%', overflow: 'hidden', background: 'white' }}>
                    <ConsultationForm
                        patient={selectedPatient}
                        history={history}
                        onComplete={handleSubmission}
                        onCancel={() => setSelectedPatient(null)}
                    />
                </div>
            </div>
        </div>
    );
};

export default DoctorDashboard;
