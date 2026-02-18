import React from 'react';

const Header = () => {
    return (
        <header style={{
            backgroundColor: 'white',
            borderBottom: '4px solid #f97316', // Orange Accent
            padding: '20px 0',
            boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)',
            position: 'sticky',
            top: 0,
            zIndex: 1000,
            fontFamily: "'Segoe UI', Roboto, Helvetica, Arial, sans-serif"
        }}>
            <div className="container" style={{ maxWidth: '1200px', margin: '0 auto', textAlign: 'center', padding: '0 20px' }}>

                {/* Main Hospital Name */}
                <h1 style={{
                    fontSize: '2rem',
                    fontWeight: '900',
                    textTransform: 'uppercase',
                    color: '#0e2a47', // Deep Navy Blue
                    letterSpacing: '0.5px',
                    marginBottom: '8px',
                    marginTop: 0
                }}>
                    Y. KISHAN RAO BALANAGAR LIONS EYE HOSPITAL
                </h1>

                {/* Subtitles */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', marginBottom: '16px' }}>
                    <div style={{ fontSize: '1rem', color: '#64748b', fontWeight: '500' }}>
                        (Managed by Balanagar Lions Charitable Trust)
                    </div>
                    <div style={{ fontSize: '0.9rem', color: '#64748b', fontWeight: '600' }}>
                        (A Member of L. V. Prasad Eye Institute)
                    </div>
                </div>

                {/* Contact Info Row with Icons */}
                <div style={{
                    display: 'flex',
                    justifyContent: 'center',
                    alignItems: 'center',
                    gap: '24px',
                    flexWrap: 'wrap',
                    fontSize: '0.9rem',
                    color: '#475569',
                    borderTop: '1px solid #e2e8f0',
                    paddingTop: '12px'
                }}>
                    {/* Address */}
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                        <span className="material-icons" style={{ fontSize: '18px', color: '#f97316' }}>location_on</span>
                        <span>6-2-15, Raju Colony, Balanagar, Hyderabad - 500 042</span>
                    </div>

                    {/* Phone */}
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                        <span className="material-icons" style={{ fontSize: '18px', color: '#f97316' }}>phone</span>
                        <span>040-23377305, 23377306</span>
                    </div>

                    {/* Email */}
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                        <span className="material-icons" style={{ fontSize: '18px', color: '#f97316' }}>email</span>
                        <span>bkl2020@rediffmail.com</span>
                    </div>
                </div>

            </div>
        </header>
    );
};

export default Header;
