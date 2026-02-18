import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import './Screening.css';

// --- Eye Diagram Component (SVG) ---
const EyeDiagram = ({ title, fieldName, value, onChange, placeholder, diagramType }) => {
    const renderDiagram = () => {
        switch (diagramType) {
            case 'lids': return (<svg viewBox="0 0 200 120" style={{ width: '100%', height: '100%' }}><ellipse cx="100" cy="60" rx="70" ry="35" fill="white" stroke="#2c3e50" strokeWidth="2" /><path d="M 30 60 Q 100 30, 170 60" fill="none" stroke="#2c3e50" strokeWidth="2" /><path d="M 30 60 Q 100 90, 170 60" fill="none" stroke="#2c3e50" strokeWidth="2" /><circle cx="100" cy="60" r="25" fill="#7fb3d5" stroke="#2c3e50" strokeWidth="2" /><circle cx="100" cy="60" r="12" fill="#1a1a1a" /><line x1="30" y1="30" x2="25" y2="20" stroke="#2c3e50" strokeWidth="1" /><line x1="50" y1="35" x2="48" y2="25" stroke="#2c3e50" strokeWidth="1" /><line x1="70" y1="38" x2="70" y2="28" stroke="#2c3e50" strokeWidth="1" /><line x1="90" y1="40" x2="92" y2="30" stroke="#2c3e50" strokeWidth="1" /><line x1="110" y1="40" x2="108" y2="30" stroke="#2c3e50" strokeWidth="1" /><line x1="130" y1="38" x2="130" y2="28" stroke="#2c3e50" strokeWidth="1" /><line x1="150" y1="35" x2="152" y2="25" stroke="#2c3e50" strokeWidth="1" /><line x1="170" y1="30" x2="175" y2="20" stroke="#2c3e50" strokeWidth="1" /><ellipse cx="28" cy="60" rx="6" ry="8" fill="#e8b4b8" stroke="#2c3e50" strokeWidth="1" /></svg>);
            case 'cornea': return (<svg viewBox="0 0 200 200" style={{ width: '100%', height: '100%' }}><circle cx="100" cy="100" r="80" fill="white" stroke="#2c3e50" strokeWidth="2" /><line x1="100" y1="20" x2="100" y2="180" stroke="#95a5a6" strokeWidth="1" strokeDasharray="4,4" /><line x1="20" y1="100" x2="180" y2="100" stroke="#95a5a6" strokeWidth="1" strokeDasharray="4,4" /><line x1="44" y1="44" x2="156" y2="156" stroke="#95a5a6" strokeWidth="1" strokeDasharray="4,4" /><line x1="156" y1="44" x2="44" y2="156" stroke="#95a5a6" strokeWidth="1" strokeDasharray="4,4" /><circle cx="100" cy="100" r="35" fill="none" stroke="#2c3e50" strokeWidth="2" /><circle cx="100" cy="100" r="4" fill="#2c3e50" /></svg>);
            case 'lens': return (<svg viewBox="0 0 200 200" style={{ width: '100%', height: '100%' }}><circle cx="100" cy="100" r="70" fill="white" stroke="#2c3e50" strokeWidth="2" /><ellipse cx="100" cy="100" rx="35" ry="55" fill="none" stroke="#2c3e50" strokeWidth="2" strokeDasharray="4,4" /><circle cx="100" cy="100" r="25" fill="#e8f4f8" stroke="#2c3e50" strokeWidth="2" /><line x1="100" y1="75" x2="100" y2="125" stroke="#7f8c8d" strokeWidth="1.5" /><line x1="78" y1="90" x2="122" y2="110" stroke="#7f8c8d" strokeWidth="1.5" /><line x1="78" y1="110" x2="122" y2="90" stroke="#7f8c8d" strokeWidth="1.5" /></svg>);
            case 'fundus': return (<svg viewBox="0 0 200 200" style={{ width: '100%', height: '100%' }}><circle cx="100" cy="100" r="80" fill="#f9e6d5" stroke="#2c3e50" strokeWidth="2" /><circle cx="70" cy="100" r="18" fill="#ffd7b5" stroke="#c0392b" strokeWidth="2" /><circle cx="120" cy="100" r="12" fill="#f4d6a6" stroke="#95a5a6" strokeWidth="1" /><path d="M 70 82 Q 90 60, 120 50" fill="none" stroke="#c0392b" strokeWidth="2.5" /><path d="M 71 83 Q 88 62, 115 52" fill="none" stroke="#e74c3c" strokeWidth="1.5" /><path d="M 70 118 Q 95 135, 125 145" fill="none" stroke="#c0392b" strokeWidth="2.5" /><path d="M 71 117 Q 93 133, 120 143" fill="none" stroke="#e74c3c" strokeWidth="1.5" /><path d="M 70 82 Q 55 65, 35 55" fill="none" stroke="#c0392b" strokeWidth="2.5" /><path d="M 69 83 Q 57 67, 38 58" fill="none" stroke="#e74c3c" strokeWidth="1.5" /><path d="M 70 118 Q 50 130, 30 145" fill="none" stroke="#c0392b" strokeWidth="2.5" /><path d="M 69 117 Q 52 128, 33 142" fill="none" stroke="#e74c3c" strokeWidth="1.5" /><path d="M 70 80 Q 85 58, 110 48" fill="none" stroke="#8b0000" strokeWidth="2" /><path d="M 70 120 Q 90 137, 118 148" fill="none" stroke="#8b0000" strokeWidth="2" /><path d="M 70 80 Q 58 63, 40 53" fill="none" stroke="#8b0000" strokeWidth="2" /><path d="M 70 120 Q 55 132, 35 148" fill="none" stroke="#8b0000" strokeWidth="2" /></svg>);
            case 'opticdisc': return (<svg viewBox="0 0 200 200" style={{ width: '100%', height: '100%' }}><circle cx="100" cy="100" r="75" fill="white" stroke="#2c3e50" strokeWidth="2" /><circle cx="100" cy="100" r="40" fill="#ffd7b5" stroke="#c0392b" strokeWidth="2" /><circle cx="100" cy="100" r="20" fill="#ffe6cc" stroke="#d35400" strokeWidth="2" /><line x1="100" y1="60" x2="100" y2="140" stroke="#7f8c8d" strokeWidth="1" strokeDasharray="3,3" /><line x1="60" y1="100" x2="140" y2="100" stroke="#7f8c8d" strokeWidth="1" strokeDasharray="3,3" /></svg>);
            default: return (<svg viewBox="0 0 200 200" style={{ width: '100%', height: '100%' }}><circle cx="100" cy="100" r="75" fill="white" stroke="#2c3e50" strokeWidth="2" /><circle cx="100" cy="100" r="40" fill="#7fb3d5" stroke="#2c3e50" strokeWidth="2" /><circle cx="100" cy="100" r="20" fill="#1a1a1a" /><circle cx="90" cy="90" r="6" fill="white" opacity="0.8" /></svg>);
        }
    };
    return (
        <div className="card" style={{ height: '100%', padding: '0', overflow: 'hidden' }}>
            <div style={{ padding: '8px 12px', background: 'var(--bg-main)', borderBottom: '1px solid var(--border)', fontWeight: '600', color: 'var(--text-main)', textAlign: 'center', fontSize: '0.9rem' }}>
                {title}
            </div>
            <div style={{ height: '180px', display: 'flex', justifyContent: 'center', alignItems: 'center', background: '#f8fafc', padding: '12px' }}>
                {renderDiagram()}
            </div>
            <div style={{ padding: '12px', borderTop: '1px solid var(--border)' }}>
                <textarea
                    className="form-control"
                    placeholder={placeholder || "Enter findings..."}
                    value={value}
                    onChange={(e) => onChange(fieldName, e.target.value)}
                    style={{ minHeight: '60px', borderRadius: 'var(--radius-sm)', fontSize: '0.85rem' }}
                />
            </div>
        </div>
    );
};

// --- Collapsible Section Component (Reused) ---
const Section = ({ title, icon, children, defaultOpen = false }) => {
    const [isOpen, setIsOpen] = useState(defaultOpen);
    return (
        <div className="card" style={{ marginBottom: '24px', overflow: 'hidden' }}>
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

// --- Main Screening Two Component ---
const ScreeningTwo = () => {
    const [queue, setQueue] = useState([]);
    const [selectedPatient, setSelectedPatient] = useState(null);
    const [loading, setLoading] = useState(true);
    const [screening1Data, setScreening1Data] = useState(null);

    const initialFormState = {
        lidsOD: '', lidsOS: '', corneaOD: '', corneaOS: '', lensOD: '', lensOS: '', fundusOD: '', fundusOS: '', opticDiscOD: '', opticDiscOS: '', diagnosisOD: '', diagnosisOS: '',
        ocularMotility: '', lids: '', otherAdnexae: '', sclera: '', conjunctiva: '', cornea: '', anteriorChamber: '', iris: '', pupilRapd: 'no', pupilOthers: '',
        lensCataract: false, lensSubluxated: false, lensDislocated: false, lensOthers: '', posteriorCapsule: '',
        fundusMedia: '', fundusVessels: '', fundusMacula: '', fundusPeriphery: '', fundusOthers: '', slBiomicroscopy: '', vitreousHaze: '0', opticDisc: '',
        diagnosis: '', differentialDiagnosis: '', treatmentAdvised: '',
        planOfManagement: '', bloodPressure: '', diabeticRbs: '', urineSugar: '', keratometry: '', keratometryRE: '', keratometryLE: '', ascanAL: '', ascanPCIOL: '', ascanACIOL: '',
        followUp: '', prognosis: '', packageAmount: '', advanceAmount: '', balanceAmount: '', accountant: '',
        doctorName: '', completionTime: new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })
    };
    const [formData, setFormData] = useState(initialFormState);

    const location = useLocation();
    const navigate = useNavigate();

    useEffect(() => {
        if (location.state && (location.state.patient || location.state.selectedPatient)) {
            handleSelectPatient(location.state.patient || location.state.selectedPatient);
        }
        setLoading(false);
    }, [location]);

    // Stub fetchQueue
    const fetchQueue = () => console.log("Queue refresh requested");

    const fetchScreening1Data = async (visitId) => {
        try {
            const res = await fetch(`http://localhost:5003/api/screening/visit/${visitId}`);
            const data = await res.json();
            if (data.success) {
                setScreening1Data(data.data);
            }
        } catch (err) {
            console.error('Error fetching S1 data:', err);
        }
    };

    const handleSelectPatient = (patient) => {
        setSelectedPatient(patient);
        setFormData({ ...initialFormState, doctorName: 'Admin' });
        fetchScreening1Data(patient.visitId);
    };

    const handleChange = (field, value) => {
        setFormData(prev => ({ ...prev, [field]: value }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!selectedPatient) return;
        try {
            const res = await fetch('http://localhost:5003/api/screening-two/submit', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ visitId: selectedPatient.visitId, patientId: selectedPatient.patientId, formData }),
            });
            const data = await res.json();
            if (data.success) {
                alert('Screening Type 2 Completed Successfully!');
                setSelectedPatient(null);
                setScreening1Data(null);
                fetchQueue();
            } else {
                alert('Submission Failed: ' + data.message);
            }
        } catch (err) { alert('Error submitting form'); }
    }

    if (!selectedPatient) {
        return (
            <div style={{ maxWidth: '800px', margin: '40px auto', textAlign: 'center' }}>
                <div className="card">
                    <div className="card-body" style={{ padding: '60px' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
                            <h2 style={{ fontSize: '1.5rem', fontWeight: 'bold' }}>🔬 Patient Queue (Screening Type 2)</h2>
                            <span className="badge badge-primary">{queue.length} Waiting</span>
                        </div>
                        {queue.length === 0 ? (
                            <div style={{ textAlign: 'center', padding: '40px', color: 'var(--text-muted)' }}>
                                <span className="material-icons" style={{ fontSize: '64px', marginBottom: '16px', opacity: 0.3 }}>person_search</span>
                                <h3>No Patients Waiting</h3>
                                <p>Waiting for patients from Preliminary Screening...</p>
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
        <div className="screening-container" style={{ maxWidth: '1400px', margin: '0 auto', paddingBottom: '80px' }}>

            {/* Sticky Header */}
            <div style={{
                position: 'sticky',
                top: '0',
                zIndex: 100,
                background: 'rgba(255, 255, 255, 0.95)',
                backdropFilter: 'blur(10px)',
                borderBottom: '1px solid var(--border)',
                padding: '16px 24px',
                marginBottom: '24px',
                boxShadow: '0 4px 20px -10px rgba(0,0,0,0.1)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between'
            }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '24px' }}>
                    <button onClick={() => setSelectedPatient(null)} className="btn btn-secondary" style={{ padding: '8px', borderRadius: '50%' }}>
                        <span className="material-icons">arrow_back</span>
                    </button>
                    <div>
                        <h2 style={{ margin: 0, fontSize: '1.25rem', color: 'var(--text-main)' }}>{selectedPatient.name}</h2>
                        <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)', display: 'flex', gap: '12px', marginTop: '4px' }}>
                            <span><strong>age:</strong> {selectedPatient.age}</span>
                            <span><strong>Gender:</strong> {selectedPatient.gender}</span>
                            <span><strong>MR:</strong> {selectedPatient.mrNo}</span>
                            <span className="badge badge-new" style={{ fontSize: '0.75rem', padding: '2px 8px' }}>{selectedPatient.type}</span>
                        </div>
                    </div>
                </div>
                <div style={{ textAlign: 'right' }}>
                    <div style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase' }}>OP Number</div>
                    <div style={{ fontSize: '1.5rem', fontWeight: 700, color: 'var(--primary)' }}>{selectedPatient.opNo}</div>
                </div>
            </div>

            <form onSubmit={handleSubmit} style={{ padding: '0 24px' }}>

                {/* Screening 1 Previous Findings Section */}
                {screening1Data && (
                    <div className="card" style={{ marginBottom: '24px', border: '1px solid var(--primary-light)', background: 'var(--bg-main)' }}>
                        <div className="card-body">
                            <h3 style={{ fontSize: '1rem', fontWeight: '700', color: 'var(--primary)', marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                                <span className="material-icons" style={{ fontSize: '20px' }}>history</span>
                                Screening 1 Previous Findings
                            </h3>
                            <div className="grid-2">
                                <div>
                                    <strong style={{ display: 'block', fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '4px' }}>CHIEF COMPLAINT</strong>
                                    <div style={{ background: 'white', padding: '10px', borderRadius: '6px', border: '1px solid var(--border)', minHeight: '40px' }}>
                                        {screening1Data.chief_complaint || 'None'}
                                    </div>
                                </div>
                                <div>
                                    <strong style={{ display: 'block', fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '4px' }}>HISTORY</strong>
                                    <div style={{ background: 'white', padding: '10px', borderRadius: '6px', border: '1px solid var(--border)', minHeight: '40px' }}>
                                        {screening1Data.history ? Object.entries(screening1Data.history).filter(([keys, val]) => val).map(([k]) => k.toUpperCase()).join(', ') : 'None'}
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                )}

                <Section title="External Examination" icon="face" defaultOpen={true}>
                    <div style={{ display: 'grid', gridTemplateColumns: '3fr 1fr', gap: '24px' }}>

                        {/* Right and Left Eye Columns */}
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px' }}>
                            <EyeDiagram title="LIDS - OD" fieldName="lidsOD" value={formData.lidsOD} onChange={handleChange} diagramType="lids" />
                            <EyeDiagram title="LIDS - OS" fieldName="lidsOS" value={formData.lidsOS} onChange={handleChange} diagramType="lids" />
                        </div>

                        {/* Notes Column */}
                        <div>
                            <div className="form-group">
                                <label>Ocular Motility</label>
                                <textarea className="form-control" rows="3" value={formData.ocularMotility} onChange={e => handleChange('ocularMotility', e.target.value)} />
                            </div>
                            <div className="form-group">
                                <label>LIDS Findings</label>
                                <textarea className="form-control" rows="3" value={formData.lids} onChange={e => handleChange('lids', e.target.value)} />
                            </div>
                        </div>
                    </div>

                    <div className="grid-5" style={{ marginTop: '24px' }}>
                        {['otherAdnexae', 'sclera', 'conjunctiva', 'anteriorChamber', 'iris'].map(field => (
                            <div key={field} className="form-group">
                                <label style={{ fontSize: '0.8rem' }}>{field.replace(/([A-Z])/g, ' $1').trim()}</label>
                                <input type="text" className="form-control" value={formData[field]} onChange={e => handleChange(field, e.target.value)} />
                            </div>
                        ))}
                    </div>
                </Section>

                <Section title="Cornea & Lens" icon="remove_red_eye">
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px', marginBottom: '24px' }}>
                        <EyeDiagram title="CORNEA - OD" fieldName="corneaOD" value={formData.corneaOD} onChange={handleChange} diagramType="cornea" />
                        <EyeDiagram title="CORNEA - OS" fieldName="corneaOS" value={formData.corneaOS} onChange={handleChange} diagramType="cornea" />
                    </div>
                    <div className="form-group">
                        <label>Cornea Findings (Text)</label>
                        <input type="text" className="form-control" value={formData.cornea} onChange={e => handleChange('cornea', e.target.value)} />
                    </div>
                    <hr className="divider" />
                    <div style={{ marginBottom: '16px' }}>
                        <div style={{ fontWeight: '600', marginBottom: '12px', color: 'var(--text-main)' }}>LENS / IOL Check</div>
                        <div style={{ display: 'flex', gap: '20px' }}>
                            <label className="checkbox-item"><input type="checkbox" checked={formData.lensCataract} onChange={e => handleChange('lensCataract', e.target.checked)} /> Cataract</label>
                            <label className="checkbox-item"><input type="checkbox" checked={formData.lensSubluxated} onChange={e => handleChange('lensSubluxated', e.target.checked)} /> Subluxated</label>
                            <label className="checkbox-item"><input type="checkbox" checked={formData.lensDislocated} onChange={e => handleChange('lensDislocated', e.target.checked)} /> Dislocated</label>
                        </div>
                    </div>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px' }}>
                        <EyeDiagram title="LENS - OD" fieldName="lensOD" value={formData.lensOD} onChange={handleChange} diagramType="lens" />
                        <EyeDiagram title="LENS - OS" fieldName="lensOS" value={formData.lensOS} onChange={handleChange} diagramType="lens" />
                    </div>
                </Section>

                <Section title="Fundus & Optic Disc" icon="center_focus_strong">
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px', marginBottom: '24px' }}>
                        <EyeDiagram title="FUNDUS - OD" fieldName="fundusOD" value={formData.fundusOD} onChange={handleChange} diagramType="fundus" />
                        <EyeDiagram title="FUNDUS - OS" fieldName="fundusOS" value={formData.fundusOS} onChange={handleChange} diagramType="fundus" />
                    </div>
                    <div className="grid-3" style={{ marginBottom: '24px' }}>
                        {['fundusMedia', 'fundusVessels', 'fundusMacula', 'fundusPeriphery', 'fundusOthers'].map(field => (
                            <div key={field} className="form-group">
                                <label>{field.replace('fundus', '').toUpperCase()}</label>
                                <input type="text" className="form-control" value={formData[field]} onChange={e => handleChange(field, e.target.value)} />
                            </div>
                        ))}
                    </div>
                    <hr className="divider" />
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px', marginTop: '24px' }}>
                        <EyeDiagram title="OPTIC DISC - OD" fieldName="opticDiscOD" value={formData.opticDiscOD} onChange={handleChange} diagramType="opticdisc" />
                        <EyeDiagram title="OPTIC DISC - OS" fieldName="opticDiscOS" value={formData.opticDiscOS} onChange={handleChange} diagramType="opticdisc" />
                    </div>
                </Section>

                <Section title="Diagnosis & Plan" icon="medical_information">
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px', marginBottom: '24px' }}>
                        <EyeDiagram title="DIAGNOSIS - OD" fieldName="diagnosisOD" value={formData.diagnosisOD} onChange={handleChange} />
                        <EyeDiagram title="DIAGNOSIS - OS" fieldName="diagnosisOS" value={formData.diagnosisOS} onChange={handleChange} />
                    </div>
                    <div className="grid-2">
                        <div className="form-group">
                            <label>FINAL DIAGNOSIS</label>
                            <textarea className="form-control" rows="4" value={formData.diagnosis} onChange={e => handleChange('diagnosis', e.target.value)} />
                        </div>
                        <div className="form-group">
                            <label>TREATMENT ADVISED</label>
                            <textarea className="form-control" rows="4" value={formData.treatmentAdvised} onChange={e => handleChange('treatmentAdvised', e.target.value)} />
                        </div>
                    </div>
                </Section>

                <Section title="Investigations" icon="science">
                    <div className="grid-4">
                        <div className="form-group"><label>BP</label><input type="text" className="form-control" value={formData.bloodPressure} onChange={e => handleChange('bloodPressure', e.target.value)} /></div>
                        <div className="form-group"><label>RBS</label><input type="text" className="form-control" value={formData.diabeticRbs} onChange={e => handleChange('diabeticRbs', e.target.value)} /></div>
                        <div className="form-group"><label>Keratometry</label><input type="text" className="form-control" value={formData.keratometry} onChange={e => handleChange('keratometry', e.target.value)} /></div>
                        <div className="form-group"><label>A-Scan AL</label><input type="text" className="form-control" value={formData.ascanAL} onChange={e => handleChange('ascanAL', e.target.value)} /></div>
                    </div>
                </Section>

                {/* Footer Actions */}
                <div style={{
                    position: 'fixed',
                    bottom: 0,
                    left: 0,
                    right: 0,
                    background: 'white',
                    padding: '16px 40px 16px 280px',
                    borderTop: '1px solid var(--border)',
                    boxShadow: '0 -4px 20px -10px rgba(0,0,0,0.1)',
                    display: 'flex',
                    justifyContent: 'flex-end',
                    gap: '16px',
                    zIndex: 90
                }}>
                    <div style={{ marginRight: 'auto', display: 'flex', alignItems: 'center', gap: '12px' }}>
                        <span className="material-icons" style={{ color: 'var(--primary)' }}>assignment_ind</span>
                        <input
                            type="text"
                            className="form-control"
                            style={{ width: '200px' }}
                            placeholder="Technician/Doctor Name"
                            value={formData.doctorName}
                            onChange={e => handleChange('doctorName', e.target.value)}
                        />
                    </div>

                    <button type="button" onClick={() => setSelectedPatient(null)} className="btn btn-secondary">
                        Cancel
                    </button>
                    <button type="submit" className="btn btn-primary" style={{ padding: '12px 32px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <span className="material-icons">check_circle</span> Complete & Send to Doctor
                    </button>
                </div>

            </form>
        </div>
    );
};

export default ScreeningTwo;
