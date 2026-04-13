import React, { useEffect, useState } from 'react';
import { getUserProfile } from '../api';
import { Link } from 'react-router-dom';

const Profile = () => {
    const [userInfo, setUserInfo] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        const fetchProfile = async () => {
            try {
                const data = await getUserProfile();
                
                // Handle both array and object responses from backend
                const user = Array.isArray(data) ? data[0] : data;
                
                if (user) {
                    setUserInfo(user);
                } else {
                    setError("User data not found. Try logging out and back in.");
                }
            } catch (err) {
                console.error("Failed to load profile", err);
                setError("Could not connect to server. Please check your backend.");
            } finally {
                setLoading(false);
            }
        };
        fetchProfile();
    }, []);

    if (loading) return <div style={{ padding: '40px', textAlign: 'center', fontFamily: 'sans-serif' }}>Loading profile...</div>;

    if (error) return (
        <div style={{ padding: '40px', textAlign: 'center', fontFamily: 'sans-serif' }}>
            <p style={{ color: '#ef4444' }}>{error}</p>
            <Link to="/" onClick={() => localStorage.clear()}>Go to Login</Link>
        </div>
    );

    return (
        <div style={{ padding: '40px', maxWidth: '600px', margin: '0 auto', fontFamily: 'sans-serif' }}>
            <Link to="/dashboard" style={{ color: '#4f46e5', textDecoration: 'none', fontWeight: 'bold', fontSize: '14px' }}>&larr; Back to Dashboard</Link>
            
            <h1 style={{ color: '#1e293b', marginTop: '20px', textAlign: 'center', fontWeight: '900' }}>User Profile</h1>
            
            <div style={{ backgroundColor: '#fff', padding: '30px', borderRadius: '24px', boxShadow: '0 10px 25px rgba(0,0,0,0.05)', border: '1px solid #f1f5f9' }}>
                <div style={{ marginBottom: '25px', textAlign: 'center' }}>
                    <label style={{ display: 'block', color: '#94a3b8', fontSize: '11px', fontWeight: '900', letterSpacing: '1.5px', marginBottom: '8px' }}>FULL NAME</label>
                    <div style={{ fontSize: '22px', color: '#1e293b', fontWeight: 'bold' }}>{userInfo?.name}</div>
                </div>

                <div style={{ marginBottom: '25px', textAlign: 'center' }}>
                    <label style={{ display: 'block', color: '#94a3b8', fontSize: '11px', fontWeight: '900', letterSpacing: '1.5px', marginBottom: '8px' }}>EMAIL ADDRESS</label>
                    <div style={{ fontSize: '16px', color: '#475569' }}>{userInfo?.email}</div>
                </div>

                <div style={{ display: 'flex', justifyContent: 'space-around', borderTop: '1px solid #f1f5f9', paddingTop: '25px', marginTop: '10px' }}>
                    <div style={{ textAlign: 'center' }}>
                        <label style={{ display: 'block', color: '#94a3b8', fontSize: '11px', fontWeight: '900', letterSpacing: '1.5px', marginBottom: '8px' }}>YEAR OF STUDY</label>
                        {/* FIX: If year is 0 or null, display 'Year 1' as a fallback */}
                        <div style={{ fontSize: '16px', color: '#1e293b', fontWeight: '600' }}>
                            Year {userInfo?.year_of_study && userInfo.year_of_study !== 0 ? userInfo.year_of_study : "1"}
                        </div>
                    </div>
                    <div style={{ textAlign: 'center' }}>
                        <label style={{ display: 'block', color: '#94a3b8', fontSize: '11px', fontWeight: '900', letterSpacing: '1.5px', marginBottom: '8px' }}>PROGRAM</label>
                        <div style={{ fontSize: '16px', color: '#1e293b', fontWeight: '600' }}>{userInfo?.program || 'N/A'}</div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Profile;
