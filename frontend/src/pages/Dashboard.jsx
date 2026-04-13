import React, { useEffect, useState, useRef } from 'react';
import { Link } from 'react-router-dom';
import api, { getUserProfile } from '../api';

const Dashboard = () => {
    const [groups, setGroups] = useState([]);
    const [userInfo, setUserInfo] = useState(null);
    const [searchTerm, setSearchTerm] = useState('');
    const [showDropdown, setShowDropdown] = useState(false);
    const dropdownRef = useRef(null);

    useEffect(() => {
        const handleClickOutside = (event) => {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
                setShowDropdown(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    // Fetch user details
    useEffect(() => {
        const fetchUserProfile = async () => {
            try {
                const data = await getUserProfile();
                setUserInfo(Array.isArray(data) ? data[0] : data);
            } catch (err) {
                console.error("Error fetching profile:", err);
            }
        };
        fetchUserProfile();
    }, []);

    // Fetch groups
    useEffect(() => {
        const fetchGroups = async () => {
            try {
                const res = await api.get('/groups');
                setGroups(Array.isArray(res.data) ? res.data : []);
            } catch (err) { 
                console.error("Error fetching groups:", err); 
            }
        };
        fetchGroups();
    }, []);

    const filteredGroups = groups.filter(g => {
        const name = g.name ? g.name.toLowerCase() : "";
        const code = g.course_code ? g.course_code.toLowerCase() : "";
        const term = searchTerm.toLowerCase();
        return name.includes(term) || code.includes(term);
    });

    const styles = {
        container: { backgroundColor: '#f8fafc', minHeight: '100vh', padding: '40px 20px', fontFamily: 'sans-serif' },
        header: { maxWidth: '1000px', margin: '0 auto 10px auto', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '20px' },
        welcomeSection: { maxWidth: '1000px', margin: '0 auto 40px auto', color: '#64748b', fontSize: '14px' },
        searchBox: { padding: '12px 20px', borderRadius: '12px', border: '1px solid #e2e8f0', width: '250px', outlineColor: '#4f46e5', fontSize: '14px' },
        btn: { backgroundColor: '#4f46e5', color: '#fff', padding: '12px 24px', borderRadius: '12px', border: 'none', fontWeight: 'bold', textDecoration: 'none', fontSize: '14px' },
        profileWrapper: { position: 'relative', display: 'inline-block' },
        profileCircle: { width: '45px', height: '45px', borderRadius: '50%', backgroundColor: '#4f46e5', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold', cursor: 'pointer', border: 'none', fontSize: '16px', textTransform: 'uppercase' },
        dropdown: { position: 'absolute', right: 0, top: '55px', backgroundColor: 'white', border: '1px solid #e2e8f0', borderRadius: '12px', boxShadow: '0 10px 15px -3px rgba(0,0,0,0.1)', width: '200px', zIndex: 10, padding: '8px 0' },
        dropdownItem: { padding: '10px 20px', color: '#475569', fontSize: '14px', textDecoration: 'none', display: 'block', cursor: 'pointer', border: 'none', background: 'none', width: '100%', textAlign: 'left' },
        logoutItem: { color: '#ef4444', fontWeight: 'bold', borderTop: '1px solid #f1f5f9', marginTop: '5px', paddingTop: '10px' },
        grid: { maxWidth: '1000px', margin: '0 auto', display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '25px' },
        card: { backgroundColor: '#fff', borderRadius: '20px', padding: '30px', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)', border: '1px solid #f1f5f9' },
    };

    return (
        <div style={styles.container}>
            <div style={styles.header}>
                <h1 style={{ fontSize: '32px', fontWeight: '900', color: '#1e293b', margin: 0 }}>Find Study Groups</h1>
                <div style={{ display: 'flex', gap: '15px', alignItems: 'center' }}>
                    <input 
                        type="text" 
                        placeholder="Search groups..." 
                        style={styles.searchBox} 
                        onChange={(e) => setSearchTerm(e.target.value)} 
                    />
                    <Link to="/create-group" style={styles.btn}>+ New Group</Link>
                    <div style={styles.profileWrapper} ref={dropdownRef}>
                        <button onClick={() => setShowDropdown(!showDropdown)} style={styles.profileCircle}>
                            {userInfo ? userInfo.name.charAt(0) : 'U'}
                        </button>
                        {showDropdown && (
                            <div style={styles.dropdown}>
                                <div style={{ padding: '10px 20px', borderBottom: '1px solid #f1f5f9', marginBottom: '5px' }}>
                                    <div style={{ fontWeight: 'bold', color: '#1e293b', fontSize: '14px' }}>{userInfo?.name}</div>
                                    <div style={{ fontSize: '12px', color: '#64748b' }}>{userInfo?.email}</div>
                                </div>
                                
                                <Link to="/profile" style={styles.dropdownItem}>My Profile</Link>
                                
                                {/* Updated to use the new Logout route Link */}
                                <Link 
                                    to="/logout" 
                                    style={{...styles.dropdownItem, ...styles.logoutItem}}
                                >
                                    Log Out
                                </Link>
                            </div>
                        )}
                    </div>
                </div>
            </div>

            <div style={styles.welcomeSection}>
                {userInfo && (
                    <p>Welcome back, <b>{userInfo.name}</b> | Year {userInfo.year_of_study} - {userInfo.program}</p>
                )}
            </div>

            <div style={styles.grid}>
                {filteredGroups.map(group => (
                    <div key={group.id} style={styles.card}>
                        <div style={{ backgroundColor: '#eef2ff', color: '#4f46e5', padding: '4px 10px', borderRadius: '8px', fontSize: '11px', fontWeight: 'bold', marginBottom: '15px', width: 'fit-content' }}>
                            {group.course_code || "CODE"}
                        </div>
                        <h3 style={{ fontSize: '20px', fontWeight: 'bold', color: '#1e293b', marginBottom: '10px', marginTop: 0 }}>
                            {group.name}
                        </h3>
                        <p style={{ color: '#64748b', fontSize: '14px', lineHeight: '1.6', marginBottom: '25px' }}>
                            {group.description || "No description provided."}
                        </p>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px solid #f1f5f9', paddingTop: '20px' }}>
                            <span style={{ fontSize: '13px', color: '#94a3b8', fontWeight: 'bold' }}>👤 {group.member_count || 0} Members</span>
                            <Link to={`/group/${group.id}`} style={{ color: '#4f46e5', fontWeight: 'bold', textDecoration: 'none', fontSize: '14px' }}>View Details &rarr;</Link>
                        </div>
                    </div>
                ))}
            </div>

            {filteredGroups.length === 0 && (
                <div style={{ textAlign: 'center', marginTop: '100px', color: '#94a3b8' }}>
                    <p style={{ fontSize: '18px' }}>No groups found matching your search.</p>
                </div>
            )}
        </div>
    );
};

export default Dashboard;
