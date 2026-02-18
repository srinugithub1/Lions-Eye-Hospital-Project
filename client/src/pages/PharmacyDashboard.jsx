import React, { useState } from 'react';
import PharmacyBilling from './pharmacy/PharmacyBilling';
import PharmacyInventory from './pharmacy/PharmacyInventory';
import PharmacyVendors from './pharmacy/PharmacyVendors';

const PharmacyDashboard = () => {
    const [activeTab, setActiveTab] = useState('billing');

    return (
        <div className="dashboard-container" style={{ padding: '0', background: 'var(--bg-light)', minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
            {/* Top Navigation Bar */}
            <div style={{ background: 'white', padding: '16px 32px', borderBottom: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <div style={{ background: 'var(--primary-light)', padding: '8px', borderRadius: '8px' }}>
                        <span className="material-icons" style={{ color: 'var(--primary)', fontSize: '24px' }}>medication</span>
                    </div>
                    <div>
                        <h1 style={{ fontSize: '1.25rem', fontWeight: 'bold', color: 'var(--text-main)', margin: 0 }}>Pharmacy</h1>
                        <p style={{ margin: 0, fontSize: '0.8rem', color: 'var(--text-muted)' }}>Manage billing, inventory, and vendors</p>
                    </div>
                </div>

                <div style={{ display: 'flex', gap: '4px', background: 'var(--bg-main)', padding: '4px', borderRadius: '8px' }}>
                    <button
                        onClick={() => setActiveTab('billing')}
                        className={`btn ${activeTab === 'billing' ? 'btn-white shadow-sm' : 'btn-ghost'}`}
                        style={{ padding: '8px 16px', fontSize: '0.9rem', borderRadius: '6px', color: activeTab === 'billing' ? 'var(--primary)' : 'var(--text-muted)', fontWeight: '600', border: activeTab === 'billing' ? '1px solid var(--border)' : 'none' }}
                    >
                        <span className="material-icons" style={{ fontSize: '18px', marginRight: '6px' }}>receipt_long</span>
                        Billing
                    </button>
                    <button
                        onClick={() => setActiveTab('inventory')}
                        className={`btn ${activeTab === 'inventory' ? 'btn-white shadow-sm' : 'btn-ghost'}`}
                        style={{ padding: '8px 16px', fontSize: '0.9rem', borderRadius: '6px', color: activeTab === 'inventory' ? 'var(--primary)' : 'var(--text-muted)', fontWeight: '600', border: activeTab === 'inventory' ? '1px solid var(--border)' : 'none' }}
                    >
                        <span className="material-icons" style={{ fontSize: '18px', marginRight: '6px' }}>inventory_2</span>
                        Inventory
                    </button>
                    <button
                        onClick={() => setActiveTab('vendors')}
                        className={`btn ${activeTab === 'vendors' ? 'btn-white shadow-sm' : 'btn-ghost'}`}
                        style={{ padding: '8px 16px', fontSize: '0.9rem', borderRadius: '6px', color: activeTab === 'vendors' ? 'var(--primary)' : 'var(--text-muted)', fontWeight: '600', border: activeTab === 'vendors' ? '1px solid var(--border)' : 'none' }}
                    >
                        <span className="material-icons" style={{ fontSize: '18px', marginRight: '6px' }}>local_shipping</span>
                        Vendors
                    </button>
                </div>
            </div>

            {/* Content Area */}
            <div style={{ flex: 1, overflowY: 'auto', padding: '24px' }}>
                {activeTab === 'billing' && <PharmacyBilling />}
                {activeTab === 'inventory' && <PharmacyInventory />}
                {activeTab === 'vendors' && <PharmacyVendors />}
            </div>
        </div>
    );
};

export default PharmacyDashboard;
