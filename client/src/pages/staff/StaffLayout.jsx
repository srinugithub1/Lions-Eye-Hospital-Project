import React from 'react';
import { Outlet, NavLink, useLocation } from 'react-router-dom';

const StaffLayout = () => {
    const location = useLocation();

    const tabs = [
        { path: '/staff/registration', label: 'Registration' },
        { path: '/staff/attendance', label: 'Attendance' },
        { path: '/staff/leave', label: 'Leave Apply' }
    ];

    return (
        <div className="staff-layout">
            <h1 className="page-title">Staff & Employee Management</h1>

            <div className="tab-navigation" style={{ marginBottom: '20px', borderBottom: '1px solid #ddd' }}>
                {tabs.map(tab => (
                    <NavLink
                        key={tab.path}
                        to={tab.path}
                        className={({ isActive }) =>
                            `tab-link ${isActive ? 'active' : ''}`
                        }
                        style={{
                            padding: '10px 20px',
                            textDecoration: 'none',
                            marginRight: '10px',
                            display: 'inline-block',
                            color: '#555',
                            fontWeight: '500',
                            borderBottom: '3px solid transparent'
                        }}
                    >
                        {tab.label}
                    </NavLink>
                ))}
            </div>

            <div className="staff-content-area" style={{ background: '#fff', padding: '20px', borderRadius: '8px', boxShadow: '0 2px 4px rgba(0,0,0,0.05)' }}>
                <Outlet />
            </div>

            <style>
                {`
                    .tab-link.active {
                        color: #2c3e50 !important;
                        border-bottom-color: #3498db !important;
                    }
                    .tab-link:hover {
                        color: #3498db;
                    }
                `}
            </style>
        </div>
    );
};

export default StaffLayout;
