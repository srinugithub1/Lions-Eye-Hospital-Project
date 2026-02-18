import React, { useState, useEffect } from 'react';

const Login = () => {
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [currentSlide, setCurrentSlide] = useState(0);

    // Placeholder images for the slider since generation failed
    // Using high-quality medical/hospital themed placeholders
    const slides = [
        "https://images.unsplash.com/photo-1519494026892-80bbd2d6fd0d?ixlib=rb-1.2.1&auto=format&fit=crop&w=1953&q=80", // Hospital Exterior/Hall
        "https://images.unsplash.com/photo-1579684385127-1ef15d508118?ixlib=rb-1.2.1&auto=format&fit=crop&w=1950&q=80", // Medical Equipment
        "https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?ixlib=rb-1.2.1&auto=format&fit=crop&w=1950&q=80"  // Doctor/Care
    ];

    useEffect(() => {
        const timer = setInterval(() => {
            setCurrentSlide((prev) => (prev + 1) % slides.length);
        }, 5000);
        return () => clearInterval(timer);
    }, []);

    const handleLogin = async (e) => {
        e.preventDefault();
        setError('');

        try {
            const response = await fetch('http://localhost:5003/api/login', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ username, password }),
            });

            const data = await response.json();

            if (data.success) {
                console.log('Login Successful:', data.user);
                localStorage.setItem('user', JSON.stringify(data.user));
                window.location.href = '/';
            } else {
                setError(data.message || 'Login failed');
            }
        } catch (err) {
            console.error('Login Error:', err);
            setError('Connection to server failed. Is the backend running?');
        }
    };

    return (
        <div style={{ height: '100vh', width: '100vw', overflow: 'hidden', position: 'relative', display: 'flex' }}>
            {/* Background Slider - Absolute */}
            {slides.map((slide, index) => (
                <div
                    key={index}
                    style={{
                        position: 'absolute', top: 0, left: 0, width: '100%', height: '100%',
                        backgroundImage: `url(${slide})`,
                        backgroundSize: 'cover',
                        backgroundPosition: 'center',
                        opacity: currentSlide === index ? 1 : 0,
                        transition: 'opacity 1.5s ease-in-out',
                        zIndex: 0
                    }}
                />
            ))}

            {/* Dark Overlay for Readability */}
            <div style={{
                position: 'absolute', top: 0, left: 0, width: '100%', height: '100%',
                background: 'rgba(15, 23, 42, 0.6)', // Dark Blue tint
                zIndex: 1
            }} />

            {/* Main Content Container - Centered */}
            <div style={{
                position: 'relative', zIndex: 10,
                width: '100%', height: '100%',
                display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
                padding: '20px'
            }}>
                {/* Hospital Branding & Logo */}
                <div className="fade-in-up" style={{ textAlign: 'center', marginBottom: '20px', color: 'white', zIndex: 20 }}>
                    <img src="/lions_logo.jpg" alt="Lions Club Logo" style={{ width: '80px', height: '80px', marginBottom: '10px', borderRadius: '50%', boxShadow: '0 4px 15px rgba(0,0,0,0.3)' }} />
                    <div style={{ fontSize: '1.6rem', fontWeight: '800', letterSpacing: '0.5px', textShadow: '0 4px 6px rgba(0,0,0,0.5)', lineHeight: '1.2', maxWidth: '800px', margin: '0 auto' }}>
                        Y. KISHAN RAO BALANAGAR LIONS EYE HOSPITAL
                    </div>
                    <div style={{ fontSize: '0.9rem', fontWeight: '500', opacity: 0.95, marginTop: '6px', textShadow: '0 2px 4px rgba(0,0,0,0.5)' }}>
                        Managed by Balanagar Lions Charitable Trust
                    </div>
                    <div style={{ fontSize: '0.8rem', fontWeight: '400', opacity: 0.85, marginTop: '2px', fontStyle: 'italic', textShadow: '0 2px 4px rgba(0,0,0,0.5)' }}>
                        (A Member of L. V. Prasad Eye Institute)
                    </div>
                </div>

                {/* Glassmorphism Login Card */}
                <div className="card fade-in-up" style={{
                    width: '100%', maxWidth: '400px',
                    background: 'rgba(255, 255, 255, 0.95)',
                    backdropFilter: 'blur(20px)',
                    border: '1px solid rgba(255, 255, 255, 0.5)',
                    boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.5)',
                    padding: '25px',
                    borderRadius: '20px'
                    // Removed maxHeight and overflowY to prevent internal scrolling
                }}>
                    <h2 style={{ textAlign: 'center', color: 'var(--primary)', marginBottom: '4px', fontSize: '1.4rem', fontWeight: '700' }}>Staff Login</h2>
                    <p style={{ textAlign: 'center', color: 'var(--text-muted)', marginBottom: '20px', fontSize: '0.85rem' }}>Secure Access Portal</p>

                    {error && (
                        <div style={{
                            background: 'var(--danger-bg)', color: 'var(--danger)',
                            padding: '10px', borderRadius: '8px', marginBottom: '15px',
                            fontSize: '0.85rem', textAlign: 'center', fontWeight: '500'
                        }}>
                            {error}
                        </div>
                    )}

                    <form onSubmit={handleLogin}>
                        <div className="form-group" style={{ marginBottom: '15px' }}>
                            <label style={{ marginLeft: '4px', fontSize: '0.85rem' }}>Username / ID</label>
                            <input
                                type="text"
                                className="form-control"
                                placeholder="Enter your ID"
                                value={username}
                                onChange={(e) => setUsername(e.target.value)}
                                style={{ padding: '10px 14px', fontSize: '0.95rem', background: 'rgba(248, 250, 252, 0.8)' }}
                            />
                        </div>

                        <div className="form-group" style={{ marginBottom: '20px' }}>
                            <label style={{ marginLeft: '4px', fontSize: '0.85rem' }}>Password</label>
                            <input
                                type="password"
                                className="form-control"
                                placeholder="••••••••"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                style={{ padding: '10px 14px', fontSize: '0.95rem', background: 'rgba(248, 250, 252, 0.8)' }}
                            />
                        </div>

                        <button type="submit" className="btn btn-primary" style={{ width: '100%', padding: '12px', fontSize: '1rem', borderRadius: '10px', fontWeight: 'bold', letterSpacing: '0.5px' }}>
                            Sign In
                        </button>
                    </form>

                    <div style={{ marginTop: '20px', textAlign: 'center' }}>
                        <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '8px' }}>One-Click Login (Dev Only):</p>
                        <div style={{ display: 'flex', justifyContent: 'center', gap: '6px', flexWrap: 'wrap' }}>
                            <span className="badge badge-info" style={{ cursor: 'pointer', opacity: 0.8, fontSize: '0.75rem', padding: '4px 8px' }} onClick={() => { setUsername('reception'); setPassword('reception123'); }}>Recpt</span>
                            <span className="badge badge-info" style={{ cursor: 'pointer', opacity: 0.8, fontSize: '0.75rem', padding: '4px 8px' }} onClick={() => { setUsername('doctor'); setPassword('doctor123'); }}>Doc</span>
                            <span className="badge badge-info" style={{ cursor: 'pointer', opacity: 0.8, fontSize: '0.75rem', padding: '4px 8px' }} onClick={() => { setUsername('pharmacy'); setPassword('pharmacy123'); }}>Pharm</span>
                            <span className="badge badge-info" style={{ cursor: 'pointer', opacity: 0.8, fontSize: '0.75rem', padding: '4px 8px' }} onClick={() => { setUsername('admin'); setPassword('admin123'); }}>Admin</span>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Login;
