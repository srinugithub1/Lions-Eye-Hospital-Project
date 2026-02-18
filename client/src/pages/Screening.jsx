import React, { useState, useEffect, useRef } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import './Screening.css';

// --- Drawing Canvas Component ---
const DrawingCanvas = ({ title, width = 350, height = 180, onSave }) => {
    const canvasRef = useRef(null);
    const [isDrawing, setIsDrawing] = useState(false);
    const [tool, setTool] = useState('pen');
    const [color, setColor] = useState('var(--primary)');

    useEffect(() => {
        const canvas = canvasRef.current;
        if (canvas) {
            const ctx = canvas.getContext('2d');
            ctx.fillStyle = '#f8fafc'; // slightly off-white for canvas bg
            ctx.fillRect(0, 0, width, height);
        }
    }, [width, height]);

    const startDrawing = (e) => {
        const canvas = canvasRef.current;
        const rect = canvas.getBoundingClientRect();
        const ctx = canvas.getContext('2d');
        ctx.beginPath();
        ctx.moveTo(e.clientX - rect.left, e.clientY - rect.top);
        setIsDrawing(true);
    };

    const draw = (e) => {
        if (!isDrawing) return;
        const canvas = canvasRef.current;
        const rect = canvas.getBoundingClientRect();
        const ctx = canvas.getContext('2d');
        ctx.strokeStyle = color;
        ctx.lineWidth = tool === 'pen' ? 2 : 10;
        ctx.lineCap = 'round';
        ctx.lineTo(e.clientX - rect.left, e.clientY - rect.top);
        ctx.stroke();
    };

    const stopDrawing = () => {
        if (isDrawing) {
            setIsDrawing(false);
            if (onSave) onSave(canvasRef.current.toDataURL());
        }
    };

    const clearCanvas = () => {
        const canvas = canvasRef.current;
        const ctx = canvas.getContext('2d');
        ctx.fillStyle = '#f8fafc';
        ctx.fillRect(0, 0, width, height);
        if (onSave) onSave(canvas.toDataURL());
    };

    return (
        <div className="canvas-container" style={{ border: '1px solid var(--border)', borderRadius: 'var(--radius-md)', overflow: 'hidden' }}>
            <div style={{ padding: '8px 12px', background: 'var(--bg-main)', borderBottom: '1px solid var(--border)', fontWeight: '600', color: 'var(--text-main)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span>{title}</span>
                <div className="canvas-tools" style={{ display: 'flex', gap: '8px' }}>
                    <button type="button" onClick={() => setTool('pen')} style={{ border: 'none', background: 'transparent', color: tool === 'pen' ? 'var(--primary)' : 'var(--text-muted)', cursor: 'pointer' }} title="Pen"><span className="material-icons" style={{ fontSize: '18px' }}>edit</span></button>
                    <button type="button" onClick={() => setTool('eraser')} style={{ border: 'none', background: 'transparent', color: tool === 'eraser' ? 'var(--primary)' : 'var(--text-muted)', cursor: 'pointer' }} title="Eraser"><span className="material-icons" style={{ fontSize: '18px' }}>auto_fix_normal</span></button>
                    <button type="button" onClick={clearCanvas} style={{ border: 'none', background: 'transparent', color: 'var(--danger)', cursor: 'pointer' }} title="Clear"><span className="material-icons" style={{ fontSize: '18px' }}>delete</span></button>
                </div>
            </div>
            <canvas
                ref={canvasRef}
                width={width}
                height={height}
                onMouseDown={startDrawing}
                onMouseMove={draw}
                onMouseUp={stopDrawing}
                onMouseLeave={stopDrawing}
                style={{ cursor: 'crosshair', display: 'block' }}
            />
        </div>
    );
};

// --- Y/N Toggle Component ---
const YNToggle = ({ value, onChange }) => (
    <div className="yn-toggle" style={{ display: 'flex', border: '1px solid var(--border)', borderRadius: 'var(--radius-sm)', overflow: 'hidden' }}>
        <button
            type="button"
            onClick={() => onChange('yes')}
            style={{
                flex: 1, border: 'none', padding: '6px 12px', cursor: 'pointer',
                background: value === 'yes' ? 'var(--success)' : 'white',
                color: value === 'yes' ? 'white' : 'var(--text-muted)',
                fontWeight: value === 'yes' ? '600' : '400',
                transition: 'all 0.2s'
            }}
        >YES</button>
        <button
            type="button"
            onClick={() => onChange('no')}
            style={{
                flex: 1, border: 'none', padding: '6px 12px', cursor: 'pointer',
                background: value === 'no' ? 'var(--danger)' : 'white',
                color: value === 'no' ? 'white' : 'var(--text-muted)',
                fontWeight: value === 'no' ? '600' : '400',
                transition: 'all 0.2s'
            }}
        >NO</button>
    </div>
);

// --- Collapsible Section Component ---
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

// --- Main Page Component ---
const Screening = () => {
    const [queue, setQueue] = useState([]);
    const [selectedPatient, setSelectedPatient] = useState(null);
    const [loading, setLoading] = useState(true);

    // Initial Form State
    const initialFormState = {
        htn: false, dm: false, asthma: false, tb: false, thyroid: false, cad: false, allergy: false,
        chiefComplaint: '', surgeriesPerformed: '',
        unaidedDistanceOD: '', unaidedNearOD: '', withGlassesDistanceOD: '', withGlassesNearOD: '', withPinHoleOD: '',
        unaidedDistanceOS: '', unaidedNearOS: '', withGlassesDistanceOS: '', withGlassesNearOS: '', withPinHoleOS: '',
        retinoscopyDry: '', cycloplegic: '', acceptanceDistance: '', acceptanceNear: '', diplopia: '', iopTime: '',
        wateringOD: 'no', wateringOS: 'no', regurgitationOD: 'no', regurgitationOS: 'no', dischargeOD: 'no', dischargeOS: 'no',
        syringingOD: '', syringingOS: '', gonioscopy: '', pam: '', colourVision: '', amsler: '', lagophthalmos: '', others: '',
        diagnosis: '', optometristName: '', completionTime: new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }),
        drawingOD: '', drawingOS: ''
    };
    const [formData, setFormData] = useState(initialFormState);

    const location = useLocation();
    const navigate = useNavigate();

    // Stub fetchQueue to prevent crash on submit
    const fetchQueue = () => console.log('Queue refresh requested');

    // Init from Navigation State
    useEffect(() => {
        if (location.state && (location.state.patient || location.state.selectedPatient)) {
            setSelectedPatient(location.state.patient || location.state.selectedPatient);
            setFormData(prev => ({ ...prev, optometristName: 'Admin' }));
        }
        setLoading(false);
    }, [location]);

    const handleSelectPatient = (patient) => {
        setSelectedPatient(patient);
        setFormData({ ...initialFormState, optometristName: 'Admin' });
    };

    const handleChange = (field, value) => {
        setFormData(prev => ({ ...prev, [field]: value }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!selectedPatient) return;

        try {
            const res = await fetch('http://localhost:5003/api/screening/submit', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    visitId: selectedPatient.visitId,
                    patientId: selectedPatient.id,
                    formData
                }),
            });
            const data = await res.json();
            if (data.success) {
                alert('Screening Submitted Successfully!');
                setSelectedPatient(null);
                fetchQueue();
            } else {
                alert('Submission Failed: ' + data.message);
            }
        } catch (err) {
            alert('Error submitting form');
        }
    };

    if (loading) return <div style={{ padding: '40px', textAlign: 'center' }}>Loading...</div>;

    if (!selectedPatient) {
        return (
            <div style={{ maxWidth: '800px', margin: '40px auto', textAlign: 'center' }}>
                <div className="card">
                    <div className="card-body" style={{ padding: '60px' }}>
                        <span className="material-icons" style={{ fontSize: '64px', color: 'var(--text-muted)', marginBottom: '16px' }}>person_off</span>
                        <h2 style={{ color: 'var(--text-main)', marginBottom: '12px' }}>No Patient Selected</h2>
                        <p style={{ color: 'var(--text-muted)', marginBottom: '24px' }}>Please select a patient from the Queue to start screening.</p>
                        <button
                            onClick={() => navigate('/queue-s1')}
                            className="btn btn-primary"
                        >
                            Go to Patient Queue
                        </button>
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

                <Section title="Clinical History & Chief Complaint" icon="history" defaultOpen={true}>
                    <div className="grid-2">
                        <div className="form-group">
                            <label>Past History</label>
                            <div className="checkbox-group" style={{ display: 'flex', flexWrap: 'wrap', gap: '12px' }}>
                                {['htn', 'dm', 'asthma', 'tb', 'thyroid', 'cad', 'allergy'].map(cond => (
                                    <label key={cond} className="checkbox-item" style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '8px 12px', background: 'var(--bg-main)', borderRadius: '6px', cursor: 'pointer', fontSize: '0.9rem' }}>
                                        <input
                                            type="checkbox"
                                            checked={formData[cond]}
                                            onChange={e => handleChange(cond, e.target.checked)}
                                        />
                                        {cond.toUpperCase()}
                                    </label>
                                ))}
                            </div>
                        </div>
                        <div className="form-group">
                            <label>Surgeries Performed</label>
                            <textarea
                                className="form-control"
                                rows="3"
                                placeholder="List any previous eye surgeries..."
                                value={formData.surgeriesPerformed}
                                onChange={e => handleChange('surgeriesPerformed', e.target.value)}
                            />
                        </div>
                        <div className="form-group" style={{ gridColumn: '1 / -1' }}>
                            <label>Chief Complaint & History</label>
                            <textarea
                                className="form-control"
                                rows="3"
                                placeholder="Describe patient's chief complaint..."
                                value={formData.chiefComplaint}
                                onChange={e => handleChange('chiefComplaint', e.target.value)}
                            />
                        </div>
                    </div>
                </Section>

                <Section title="Visual Acuity" icon="visibility" defaultOpen={true}>
                    <div className="modern-table-container">
                        <table className="modern-table" style={{ textAlign: 'center' }}>
                            <thead>
                                <tr>
                                    <th style={{ width: '20%' }}>Test</th>
                                    <th style={{ width: '40%', color: 'var(--primary)' }}>Right Eye (OD)</th>
                                    <th style={{ width: '40%', color: 'var(--primary)' }}>Left Eye (OS)</th>
                                </tr>
                            </thead>
                            <tbody>
                                <tr>
                                    <td style={{ textAlign: 'left', fontWeight: 600 }}>Unaided (Distance)</td>
                                    <td><input type="text" className="form-control" style={{ textAlign: 'center' }} value={formData.unaidedDistanceOD} onChange={e => handleChange('unaidedDistanceOD', e.target.value)} /></td>
                                    <td><input type="text" className="form-control" style={{ textAlign: 'center' }} value={formData.unaidedDistanceOS} onChange={e => handleChange('unaidedDistanceOS', e.target.value)} /></td>
                                </tr>
                                <tr>
                                    <td style={{ textAlign: 'left', fontWeight: 600 }}>Unaided (Near)</td>
                                    <td><input type="text" className="form-control" style={{ textAlign: 'center' }} value={formData.unaidedNearOD} onChange={e => handleChange('unaidedNearOD', e.target.value)} /></td>
                                    <td><input type="text" className="form-control" style={{ textAlign: 'center' }} value={formData.unaidedNearOS} onChange={e => handleChange('unaidedNearOS', e.target.value)} /></td>
                                </tr>
                                <tr>
                                    <td style={{ textAlign: 'left', fontWeight: 600 }}>With Glasses (Dist.)</td>
                                    <td><input type="text" className="form-control" style={{ textAlign: 'center' }} value={formData.withGlassesDistanceOD} onChange={e => handleChange('withGlassesDistanceOD', e.target.value)} /></td>
                                    <td><input type="text" className="form-control" style={{ textAlign: 'center' }} value={formData.withGlassesDistanceOS} onChange={e => handleChange('withGlassesDistanceOS', e.target.value)} /></td>
                                </tr>
                                <tr>
                                    <td style={{ textAlign: 'left', fontWeight: 600 }}>With Glasses (Near)</td>
                                    <td><input type="text" className="form-control" style={{ textAlign: 'center' }} value={formData.withGlassesNearOD} onChange={e => handleChange('withGlassesNearOD', e.target.value)} /></td>
                                    <td><input type="text" className="form-control" style={{ textAlign: 'center' }} value={formData.withGlassesNearOS} onChange={e => handleChange('withGlassesNearOS', e.target.value)} /></td>
                                </tr>
                                <tr>
                                    <td style={{ textAlign: 'left', fontWeight: 600 }}>With Pinhole</td>
                                    <td><input type="text" className="form-control" style={{ textAlign: 'center' }} value={formData.withPinHoleOD} onChange={e => handleChange('withPinHoleOD', e.target.value)} /></td>
                                    <td><input type="text" className="form-control" style={{ textAlign: 'center' }} value={formData.withPinHoleOS} onChange={e => handleChange('withPinHoleOS', e.target.value)} /></td>
                                </tr>
                            </tbody>
                        </table>
                    </div>
                </Section>

                <Section title="Refraction & IOP" icon="science">
                    <div className="grid-3">
                        <div className="form-group">
                            <label>Retinoscopy (Dry)</label>
                            <input type="text" className="form-control" value={formData.retinoscopyDry} onChange={e => handleChange('retinoscopyDry', e.target.value)} />
                        </div>
                        <div className="form-group">
                            <label>Cycloplegic</label>
                            <input type="text" className="form-control" value={formData.cycloplegic} onChange={e => handleChange('cycloplegic', e.target.value)} />
                        </div>
                        <div className="form-group">
                            <label>Diplopia?</label>
                            <YNToggle value={formData.diplopia} onChange={val => handleChange('diplopia', val)} />
                        </div>
                        <div className="form-group">
                            <label>Acceptance (Distance)</label>
                            <input type="text" className="form-control" value={formData.acceptanceDistance} onChange={e => handleChange('acceptanceDistance', e.target.value)} />
                        </div>
                        <div className="form-group">
                            <label>Acceptance (Near)</label>
                            <input type="text" className="form-control" value={formData.acceptanceNear} onChange={e => handleChange('acceptanceNear', e.target.value)} />
                        </div>
                        <div className="form-group">
                            <label>IOP & Time</label>
                            <input type="text" className="form-control" placeholder="e.g 14mmHg at 10:30 AM" value={formData.iopTime} onChange={e => handleChange('iopTime', e.target.value)} />
                        </div>
                    </div>
                </Section>

                <Section title="Lacrimal Sac Examination" icon="water_drop">
                    <div className="modern-table-container">
                        <table className="modern-table" style={{ textAlign: 'center' }}>
                            <thead>
                                <tr>
                                    <th style={{ width: '20%' }}>Condition</th>
                                    <th style={{ width: '40%' }}>Right Eye (OD)</th>
                                    <th style={{ width: '40%' }}>Left Eye (OS)</th>
                                </tr>
                            </thead>
                            <tbody>
                                {['Watering', 'Regurgitation', 'Discharge'].map(cond => (
                                    <tr key={cond}>
                                        <td style={{ textAlign: 'left', fontWeight: 600 }}>{cond}</td>
                                        <td>
                                            <div style={{ display: 'flex', justifyContent: 'center' }}>
                                                <div style={{ width: '120px' }}><YNToggle value={formData[`${cond.toLowerCase()}OD`]} onChange={val => handleChange(`${cond.toLowerCase()}OD`, val)} /></div>
                                            </div>
                                        </td>
                                        <td>
                                            <div style={{ display: 'flex', justifyContent: 'center' }}>
                                                <div style={{ width: '120px' }}><YNToggle value={formData[`${cond.toLowerCase()}OS`]} onChange={val => handleChange(`${cond.toLowerCase()}OS`, val)} /></div>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                                <tr>
                                    <td style={{ textAlign: 'left', fontWeight: 600 }}>Syringing</td>
                                    <td><input type="text" className="form-control" value={formData.syringingOD} onChange={e => handleChange('syringingOD', e.target.value)} /></td>
                                    <td><input type="text" className="form-control" value={formData.syringingOS} onChange={e => handleChange('syringingOS', e.target.value)} /></td>
                                </tr>
                            </tbody>
                        </table>
                    </div>
                </Section>

                <Section title="Diagnosis & Drawings" icon="draw" defaultOpen={true}>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px', marginBottom: '24px' }}>
                        <DrawingCanvas title="Right Eye (OD)" onSave={data => handleChange('drawingOD', data)} />
                        <DrawingCanvas title="Left Eye (OS)" onSave={data => handleChange('drawingOS', data)} />
                    </div>
                    <div className="form-group">
                        <label>Preliminary Diagnosis Notes</label>
                        <textarea
                            className="form-control"
                            rows="4"
                            placeholder="Enter diagnosis details..."
                            value={formData.diagnosis}
                            onChange={e => handleChange('diagnosis', e.target.value)}
                        />
                    </div>
                </Section>

                <Section title="Additional Tests" icon="more_horiz">
                    <div className="grid-3">
                        {['Gonioscopy', 'PAM', 'Colour Vision', 'Amsler', 'Lagophthalmos', 'Others'].map(field => {
                            const key = field.replace(/\s+/g, '').replace('Vision', 'Vision').replace(/^(.)/, (c) => c.toLowerCase()); // simple camelCase attempt, but manual mapping better for reliability
                            let realKey = field.toLowerCase().replace(/\s/g, '');
                            if (field === 'Colour Vision') realKey = 'colourVision';
                            if (field === 'Any Lagophthalmos' || field === 'Lagophthalmos') realKey = 'lagophthalmos';

                            return (
                                <div key={field} className="form-group">
                                    <label>{field}</label>
                                    <input type="text" className="form-control" value={formData[realKey]} onChange={e => handleChange(realKey, e.target.value)} />
                                </div>
                            );
                        })}
                    </div>
                </Section>

                {/* Footer Actions */}
                <div style={{
                    position: 'fixed',
                    bottom: 0,
                    left: 0,
                    right: 0,
                    background: 'white',
                    padding: '16px 40px 16px 280px', // assuming sidebar width
                    borderTop: '1px solid var(--border)',
                    boxShadow: '0 -4px 20px -10px rgba(0,0,0,0.1)',
                    display: 'flex',
                    justifyContent: 'flex-end',
                    gap: '16px',
                    zIndex: 90
                }}>
                    <div style={{ marginRight: 'auto', display: 'flex', alignItems: 'center', gap: '12px' }}>
                        <span className="material-icons" style={{ color: 'var(--primary)' }}>account_circle</span>
                        <input
                            type="text"
                            className="form-control"
                            style={{ width: '200px' }}
                            placeholder="Optometrist Name"
                            required
                            value={formData.optometristName}
                            onChange={e => handleChange('optometristName', e.target.value)}
                        />
                        <span style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>{formData.completionTime}</span>
                    </div>

                    <button type="button" onClick={() => setSelectedPatient(null)} className="btn btn-secondary">
                        Cancel
                    </button>
                    <button type="button" className="btn btn-secondary">
                        Save Draft
                    </button>
                    <button type="submit" className="btn btn-primary" style={{ padding: '12px 32px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <span className="material-icons">check_circle</span> Complete & Submit
                    </button>
                </div>

            </form>
        </div>
    );
};

export default Screening;
