import React, { useState, useEffect } from 'react';
import { Outlet, Link, useLocation, useNavigate, NavLink } from 'react-router-dom';

const Layout = () => {
    const location = useLocation();
    const navigate = useNavigate();
    const [currentTime, setCurrentTime] = useState(new Date());
    const [expanded, setExpanded] = useState('');
    const [user, setUser] = useState({ username: 'Admin', role: 'Administrator' }); // Mock user for now

    // Dark Mode State
    const [isDarkMode, setIsDarkMode] = useState(() => {
        const saved = localStorage.getItem('darkMode');
        return saved ? JSON.parse(saved) : false;
    });

    // Dark Mode Effect
    useEffect(() => {
        if (isDarkMode) {
            document.body.classList.add('dark-mode');
        } else {
            document.body.classList.remove('dark-mode');
        }
        localStorage.setItem('darkMode', JSON.stringify(isDarkMode));
    }, [isDarkMode]);

    // Menu Structure
    const menuItems = [
        {
            id: 'registration',
            icon: 'how_to_reg',
            label: 'Registration',
            children: [
                { id: '/dashboard-reg', label: 'Dashboard' },
                { id: '/registration', label: 'New Registration' },
                { id: '/today', label: "Today's Appointment" },
                { id: '/reports', label: 'Reports' },
                { id: '/search-patient', label: 'Search Patient' }
            ]
        },
        {
            id: 'screening-1',
            icon: 'visibility',
            label: 'Screening 1',
            children: [
                { id: '/queue-s1', label: 'Patient Queue' },
                { id: '/screening', label: 'Screening Form' }
            ]
        },
        {
            id: 'screening-2',
            icon: 'medical_services',
            label: 'Screening 2',
            children: [
                { id: '/queue-s2', label: 'Patient Queue' },
                { id: '/screening-2', label: 'Screening Form' }
            ]
        },
        {
            id: 'doctor',
            icon: 'local_hospital',
            label: 'Doctor Console',
            children: [
                { id: '/queue-doc', label: 'Patient Queue' },
                { id: '/doctor', label: 'Consultation' }
            ]
        },
        {
            id: 'pharmacy',
            icon: 'medication',
            label: 'Pharmacy',
            children: [
                { id: '/pharmacy/billing', label: 'Billing Queue' },
                { id: '/pharmacy/inventory', label: 'Inventory' },
                { id: '/pharmacy/vendors', label: 'Vendors' }
            ]
        },
        {
            id: 'staff',
            icon: 'people',
            label: 'Staff Management',
            children: [
                { id: '/staff/registration', label: 'Registration' },
                { id: '/staff/attendance', label: 'Attendance' },
                { id: '/staff/leave', label: 'Leave Apply' }
            ]
        },
    ];

    useEffect(() => {
        const timer = setInterval(() => setCurrentTime(new Date()), 1000);
        const storedUser = localStorage.getItem('user');
        if (storedUser) setUser(JSON.parse(storedUser));

        // Auto-expand menu
        const activeParent = menuItems.find(item =>
            item.children && item.children.some(child => child.id === location.pathname)
        );
        if (activeParent) setExpanded(activeParent.id);

        return () => clearInterval(timer);
    }, [location.pathname]);

    const toggleExpand = (id) => {
        setExpanded(prev => prev === id ? '' : id);
    };

    const isActive = (id) => {
        return location.pathname === id || (menuItems.find(item => item.id === id)?.children?.some(child => child.id === location.pathname));
    };

    const handleLogout = () => {
        localStorage.removeItem('user');
        navigate('/login');
    };

    const getPageTitle = (path) => {
        // Simple helper to get title from path
        if (path.includes('dashboard')) return 'Dashboard';
        if (path.includes('registration')) return 'Patient Registration';
        if (path.includes('screening')) return 'Screening Room';
        if (path.includes('doctor')) return 'Consultation';
        if (path.includes('pharmacy')) return 'Pharmacy';
        if (path.includes('staff')) return 'Staff Management';
        return 'Eye Hospital';
    };

    return (
        <div style={{ background: 'var(--bg-main)', minHeight: '100vh', transition: 'background 0.3s' }}>

            {/* SIDEBAR */}
            <div className="sidebar" style={{ background: 'var(--bg-card)', borderRight: '1px solid var(--border)', display: 'flex', flexDirection: 'column' }}>
                <div className="brand-section" style={{ padding: '20px', textAlign: 'left', borderBottom: '1px solid var(--border-light)', height: 'auto' }}>
                    <div className="brand-logo" style={{ display: 'flex', flexDirection: 'row', alignItems: 'center', gap: '15px' }}>
                        <img src="/lions_logo.jpg" alt="Logo" style={{ width: '55px', height: '55px', borderRadius: '50%', boxShadow: '0 2px 5px rgba(0,0,0,0.1)' }} />
                        <div style={{ lineHeight: '1.2' }}>
                            <div style={{ fontSize: '1.2rem', fontWeight: '900', color: 'var(--primary)', letterSpacing: '-0.5px' }}>LIONS EYE</div>
                            <div style={{ fontSize: '1rem', fontWeight: '700', color: 'var(--text-main)' }}>HOSPITAL</div>
                        </div>
                    </div>
                </div>

                <div className="nav-section" style={{ flex: 1, overflowY: 'auto' }}>
                    {menuItems.map((item) => (
                        <div key={item.id}>
                            <div
                                className={`nav-item ${isActive(item.id) && !item.children ? 'active' : ''}`}
                                onClick={() => {
                                    if (item.children) toggleExpand(item.id);
                                    else navigate(item.id);
                                }}
                            >
                                <span className="material-icons nav-icon">{item.icon}</span>
                                <span style={{ flex: 1 }}>{item.label}</span>
                                {item.children && (
                                    <span className="material-icons" style={{ fontSize: '16px' }}>
                                        {expanded === item.id ? 'expand_less' : 'expand_more'}
                                    </span>
                                )}
                            </div>

                            {/* Submenu */}
                            {item.children && expanded === item.id && (
                                <div className="submenu">
                                    {item.children.map(sub => (
                                        <NavLink
                                            key={sub.id}
                                            to={sub.id}
                                            className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
                                            style={{ marginBottom: '2px' }}
                                        >
                                            {sub.label}
                                        </NavLink>
                                    ))}
                                </div>
                            )}
                        </div>
                    ))}

                    <div style={{ margin: 'auto' }}></div>

                    <div className="nav-item" onClick={handleLogout} style={{ color: 'var(--danger)', marginTop: '20px' }}>
                        <span className="material-icons nav-icon">logout</span>
                        <span>Logout</span>
                    </div>
                </div>
            </div>

            {/* MAIN CONTENT WRAPPER */}
            <div className="main-wrapper">

                {/* TOP HEADER */}
                <div className="top-header" style={{ background: 'rgba(var(--bg-card), 0.8)', backdropFilter: 'blur(12px)', borderBottom: '1px solid var(--border)', height: 'auto', padding: '10px 20px' }}>

                    {/* Full Hospital Name - Centered/Prominent */}
                    <div style={{ flex: 1 }}>
                        <h1 style={{ margin: 0, fontSize: '1.1rem', color: 'var(--primary)', fontWeight: 800, letterSpacing: '0.5px', textTransform: 'uppercase' }}>
                            Y. KISHAN RAO BALANAGAR LIONS EYE HOSPITAL
                        </h1>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '15px', marginTop: '4px' }}>
                            <h2 style={{ margin: 0, fontSize: '1rem', color: 'var(--text-main)', fontWeight: 600 }}>
                                {getPageTitle(location.pathname)}
                            </h2>
                            <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', borderLeft: '1px solid var(--border)', paddingLeft: '15px' }}>
                                {currentTime.toLocaleDateString(undefined, { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
                            </span>
                        </div>
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>

                        {/* Dark Mode Toggle */}
                        <button
                            onClick={() => setIsDarkMode(!isDarkMode)}
                            className="btn btn-secondary"
                            style={{
                                padding: '8px',
                                borderRadius: '50%',
                                width: '40px',
                                height: '40px',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                background: isDarkMode ? 'var(--bg-main)' : 'white'
                            }}
                            title={isDarkMode ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
                        >
                            <span className="material-icons" style={{ color: isDarkMode ? '#fbbf24' : '#64748b' }}>
                                {isDarkMode ? 'light_mode' : 'dark_mode'}
                            </span>
                        </button>

                        <div className="card" style={{ padding: '8px 16px', borderRadius: '30px', display: 'flex', alignItems: 'center', gap: '10px', boxShadow: 'var(--shadow-sm)', border: '1px solid var(--border)', background: 'var(--bg-card)' }}>
                            <div style={{ background: 'var(--primary-light)', padding: '8px', borderRadius: '50%', display: 'flex' }}>
                                <span className="material-icons" style={{ color: 'var(--primary)', fontSize: '20px' }}>person</span>
                            </div>
                            <div>
                                <div style={{ fontSize: '0.85rem', fontWeight: 700, color: 'var(--text-main)' }}>{user?.username || 'Guest'}</div>
                                <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{user?.role || 'User'}</div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* SCROLLABLE CONTENT AREA */}
                <div className="content-scrollable">
                    <div className="page-container">
                        <Outlet />
                    </div>
                </div>

            </div>
        </div>
    );
};

export default Layout;
