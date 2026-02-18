import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';

const SearchPatient = () => {
    const navigate = useNavigate();
    const [searchTerm, setSearchTerm] = useState('');
    const [results, setResults] = useState([]);
    const [selectedPatient, setSelectedPatient] = useState(null);
    const [patientHistory, setPatientHistory] = useState([]);
    const [loading, setLoading] = useState(false);
    const [searching, setSearching] = useState(false);

    const handleSearch = async (e) => {
        e.preventDefault();
        if (!searchTerm.trim()) return;

        setSearching(true);
        setSelectedPatient(null); // Clear selection on new search
        try {
            const res = await fetch(`http://localhost:5003/api/search-patient?query=${searchTerm}`);
            const data = await res.json();
            if (data.success) {
                setResults(data.patients || []);
            }
        } catch (err) {
            console.error(err);
        } finally {
            setSearching(false);
        }
    };

    const handleSelectPatient = async (patient) => {
        setSelectedPatient(patient);
        setLoading(true);
        try {
            const res = await fetch(`http://localhost:5003/api/patients/${patient.id}/visits`);
            const data = await res.json();
            if (data.success) {
                setPatientHistory(data.visits || []);
            }
        } catch (err) {
            console.error('Failed to load history', err);
        } finally {
            setLoading(false);
        }
    };

    const startNewVisit = (patient) => {
        // Navigate to registration with pre-filled data (can be implemented via query params or state)
        // For now, let's just go to registration page which handles 'New' vs 'Followup'
        // Ideally, we'd pass state.
        navigate('/registration', { state: { existingPatient: patient } });
    };

    return (
        <div className="fade-in" style={{ paddingBottom: '40px' }}>
            <h1 style={{ fontSize: '1.5rem', fontWeight: 'bold', color: 'var(--text-main)', marginBottom: '24px' }}>Search Patient Records</h1>

            {/* SEARCH BAR */}
            <div className="card" style={{ marginBottom: '24px' }}>
                <div className="card-body">
                    <form onSubmit={handleSearch} style={{ display: 'flex', gap: '16px' }}>
                        <div style={{ flex: 1, position: 'relative' }}>
                            <span className="material-icons" style={{ position: 'absolute', left: '16px', top: '14px', color: 'var(--text-muted)' }}>search</span>
                            <input
                                type="text"
                                className="form-control"
                                placeholder="Search by Name, MR Number, or Phone Number..."
                                style={{ paddingLeft: '48px', fontSize: '1.1rem' }}
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                autoFocus
                            />
                        </div>
                        <button type="submit" className="btn btn-primary" style={{ padding: '0 32px', fontSize: '1.1rem' }} disabled={searching}>
                            {searching ? 'Searching...' : 'Search'}
                        </button>
                    </form>
                </div>
            </div>

            {/* RESULTS AREA */}
            <div style={{ display: 'flex', gap: '32px' }}>

                {/* LEFT: RESULTS LIST */}
                {(results.length > 0 || searching) && !selectedPatient && (
                    <div style={{ flex: 1 }} className="fade-in">
                        <h3 style={{ fontSize: '1.1rem', marginBottom: '16px', color: 'var(--text-muted)' }}>Search Results ({results.length})</h3>
                        <div className="grid-2">
                            {results.map(patient => (
                                <div
                                    key={patient.id}
                                    className="card hover-card"
                                    style={{ cursor: 'pointer', borderLeft: '4px solid var(--primary)' }}
                                    onClick={() => handleSelectPatient(patient)}
                                >
                                    <div className="card-body">
                                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                                            <span style={{ fontWeight: 700, fontSize: '1.1rem', color: 'var(--primary)' }}>{patient.name}</span>
                                            <span className="badge" style={{ background: 'var(--bg-main)', color: 'var(--text-main)' }}>{patient.mr_number}</span>
                                        </div>
                                        <div style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginBottom: '4px' }}>
                                            <span className="material-icons" style={{ fontSize: '14px', verticalAlign: 'middle', marginRight: '4px' }}>call</span>
                                            {patient.contact}
                                        </div>
                                        <div style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
                                            {patient.age} Years / {patient.gender} • {patient.city || 'Hyderabad'}
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                        {results.length === 0 && !searching && searchTerm && (
                            <div className="card" style={{ padding: '40px', textAlign: 'center', color: 'var(--text-muted)' }}>
                                <span className="material-icons" style={{ fontSize: '48px', marginBottom: '16px' }}>person_off</span>
                                <p>No patients found matching "{searchTerm}"</p>
                            </div>
                        )}
                    </div>
                )}

                {/* SELECTED PATIENT VIEW (SPLIT) */}
                {selectedPatient && (
                    <div style={{ display: 'flex', gap: '32px', width: '100%', alignItems: 'flex-start' }} className="fade-in">

                        {/* PROFILE CARD */}
                        <div className="card" style={{ width: '350px', position: 'sticky', top: '24px' }}>
                            <div className="card-body" style={{ textAlign: 'center', padding: '32px 24px' }}>
                                <div style={{ width: '80px', height: '80px', background: 'var(--primary-light)', borderRadius: '50%', margin: '0 auto 16px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--primary)' }}>
                                    <span className="material-icons" style={{ fontSize: '40px' }}>person</span>
                                </div>
                                <h2 style={{ fontSize: '1.3rem', fontWeight: 700, margin: '0 0 8px 0' }}>{selectedPatient.name}</h2>
                                <div style={{ color: 'var(--text-muted)', marginBottom: '24px' }}>MR: {selectedPatient.mr_number}</div>

                                <div style={{ textAlign: 'left', display: 'flex', flexDirection: 'column', gap: '12px', borderTop: '1px solid var(--border)', paddingTop: '24px' }}>
                                    <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                                        <span style={{ color: 'var(--text-muted)' }}>Age/Gender</span>
                                        <span style={{ fontWeight: 600 }}>{selectedPatient.age} / {selectedPatient.gender}</span>
                                    </div>
                                    <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                                        <span style={{ color: 'var(--text-muted)' }}>Phone</span>
                                        <span style={{ fontWeight: 600 }}>{selectedPatient.contact}</span>
                                    </div>
                                    <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                                        <span style={{ color: 'var(--text-muted)' }}>City</span>
                                        <span style={{ fontWeight: 600 }}>{selectedPatient.city || '-'}</span>
                                    </div>
                                </div>

                                <button
                                    className="btn btn-primary"
                                    style={{ width: '100%', marginTop: '32px' }}
                                    onClick={() => startNewVisit(selectedPatient)}
                                >
                                    <span className="material-icons">add_box</span> New Visit
                                </button>
                                <button
                                    className="btn btn-secondary"
                                    style={{ width: '100%', marginTop: '12px' }}
                                    onClick={() => setSelectedPatient(null)}
                                >
                                    Cancel
                                </button>
                            </div>
                        </div>

                        {/* HISTORY SECTION */}
                        <div style={{ flex: 1 }}>
                            <div className="card">
                                <div className="card-header">
                                    <h3 className="card-title">Visit History</h3>
                                </div>
                                {loading ? (
                                    <div style={{ padding: '40px', textAlign: 'center' }}>Loading History...</div>
                                ) : (
                                    <div className="modern-table-container">
                                        <table className="modern-table">
                                            <thead>
                                                <tr>
                                                    <th>Date</th>
                                                    <th>Doctor</th>
                                                    <th>Diagnosis</th>
                                                    <th>Status</th>
                                                    <th>Fee</th>
                                                </tr>
                                            </thead>
                                            <tbody>
                                                {patientHistory.map(visit => (
                                                    <tr key={visit.visitId}>
                                                        <td style={{ fontWeight: 600 }}>{new Date(visit.visit_date).toLocaleDateString()}</td>
                                                        <td>{visit.doctor_name || '-'}</td>
                                                        <td style={{ color: 'var(--text-muted)', maxWidth: '200px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                                                            {visit.diagnosis || '-'}
                                                        </td>
                                                        <td>
                                                            <span className="badge" style={{
                                                                background: visit.status === 'completed' ? 'var(--success-light)' : 'var(--warning-bg)',
                                                                color: visit.status === 'completed' ? 'var(--success)' : 'var(--warning)'
                                                            }}>
                                                                {visit.status}
                                                            </span>
                                                        </td>
                                                        <td>₹{visit.fee}</td>
                                                    </tr>
                                                ))}
                                                {patientHistory.length === 0 && (
                                                    <tr><td colSpan="5" style={{ textAlign: 'center', padding: '30px', color: 'var(--text-muted)' }}>No previous visits found.</td></tr>
                                                )}
                                            </tbody>
                                        </table>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default SearchPatient;
