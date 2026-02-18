import React, { useState, useEffect, useRef } from 'react';

const MedicineSearch = ({ value, onChange, onSelect }) => {
    const [query, setQuery] = useState(value || '');
    const [results, setResults] = useState([]);
    const [showDropdown, setShowDropdown] = useState(false);
    const [alternates, setAlternates] = useState([]);
    const wrapperRef = useRef(null);

    // Update query if prop changes (external update)
    useEffect(() => {
        setQuery(value || '');
    }, [value]);

    // Click outside to close
    useEffect(() => {
        const handleClickOutside = (event) => {
            if (wrapperRef.current && !wrapperRef.current.contains(event.target)) {
                setShowDropdown(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    const handleSearch = async (val) => {
        setQuery(val);
        onChange(val);
        if (val.length < 2) {
            setResults([]);
            return;
        }

        try {
            const res = await fetch(`http://localhost:5003/api/pharmacy/search?q=${val}`);
            const data = await res.json();
            if (data.success) {
                setResults(data.data);
                setShowDropdown(true);
            }
        } catch (err) { console.error(err); }
    };

    const handleSelect = async (item) => {
        // If Out of Stock, find alternates
        if (item.stock_quantity <= 0) {
            setQuery(item.name); // Keep name but don't select yet
            // Fetch alternates by generic name
            try {
                const res = await fetch(`http://localhost:5003/api/pharmacy/search?q=${item.generic_name}`);
                const data = await res.json();
                if (data.success) {
                    const alts = data.data.filter(i => i.id !== item.id && i.stock_quantity > 0);
                    setAlternates(alts);
                    setResults([]); // Clear main results to show alternates
                    setShowDropdown(true); // Keep dropdown open for alts
                }
            } catch (err) { console.error(err); }
        } else {
            setQuery(item.name);
            onChange(item.name);
            if (onSelect) onSelect(item);
            setShowDropdown(false);
            setAlternates([]);
        }
    };

    return (
        <div ref={wrapperRef} style={{ position: 'relative', width: '100%' }}>
            <input
                type="text"
                className="form-control"
                value={query}
                onChange={(e) => handleSearch(e.target.value)}
                placeholder="Search Medicine..."
                onFocus={() => query.length >= 2 && setShowDropdown(true)}
            />

            {showDropdown && (
                <ul className="search-dropdown" style={{
                    position: 'absolute', top: 'calc(100% + 4px)', left: 0, width: '350px',
                    background: 'white', border: '1px solid var(--border)', borderRadius: 'var(--radius-sm)',
                    maxHeight: '300px', overflowY: 'auto', zIndex: 1000,
                    listStyle: 'none', padding: 0, margin: 0, boxShadow: 'var(--shadow-md)'
                }}>
                    {alternates.length > 0 ? (
                        <>
                            <li style={{ padding: '8px 12px', background: 'var(--danger-light)', color: 'var(--danger)', fontSize: '0.75rem', fontWeight: 'bold' }}>
                                Selected item out of stock. Suggested Alternates:
                            </li>
                            {alternates.map(alt => (
                                <li key={alt.id} onClick={() => handleSelect(alt)} style={{ padding: '8px 12px', borderBottom: '1px solid var(--border)', cursor: 'pointer', transition: 'background 0.2s' }}
                                    onMouseOver={(e) => e.currentTarget.style.background = 'var(--bg-main)'}
                                    onMouseOut={(e) => e.currentTarget.style.background = 'transparent'}
                                >
                                    <div style={{ fontWeight: '600', color: 'var(--text-main)' }}>{alt.name}</div>
                                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                                        Generic: {alt.generic_name} | <span style={{ color: 'var(--success)', fontWeight: 'bold' }}>Stock: {alt.stock_quantity}</span>
                                    </div>
                                </li>
                            ))}
                        </>
                    ) : (
                        results.map(item => (
                            <li
                                key={item.id}
                                onClick={() => handleSelect(item)}
                                style={{
                                    padding: '8px 12px', borderBottom: '1px solid var(--border)', cursor: 'pointer', transition: 'background 0.2s',
                                    background: item.stock_quantity <= 0 ? 'var(--danger-light)' : 'white'
                                }}
                                onMouseOver={(e) => e.currentTarget.style.background = 'var(--bg-main)'}
                                onMouseOut={(e) => e.currentTarget.style.background = item.stock_quantity <= 0 ? 'var(--danger-light)' : 'white'}
                            >
                                <div style={{ fontWeight: '600', color: item.stock_quantity <= 0 ? 'var(--danger)' : 'var(--text-main)' }}>
                                    {item.name} {item.stock_quantity <= 0 && '(Out of Stock)'}
                                </div>
                                <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                                    {item.generic_name} | Dosage: {item.dosage} | Stock: {item.stock_quantity}
                                </div>
                            </li>
                        ))
                    )}
                    {results.length === 0 && alternates.length === 0 && <li style={{ padding: '12px', color: 'var(--text-muted)', textAlign: 'center', fontSize: '0.85rem' }}>No results found</li>}
                </ul>
            )}
        </div>
    );
};

export default MedicineSearch;
