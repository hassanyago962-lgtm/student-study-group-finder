import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

const Logout = () => {
    const navigate = useNavigate();

    useEffect(() => {
        // 1. Completely wipe session data (token and user details)
        localStorage.clear();

        // 2. Redirect to the login page (root path)
        navigate('/', { replace: true });
    }, [navigate]);

    return (
        <div style={{ textAlign: 'center', padding: '50px', fontFamily: 'sans-serif' }}>
            <h2 style={{ color: '#1e293b' }}>Logging you out...</h2>
            <p style={{ color: '#64748b' }}>Please wait a moment while we secure your account.</p>
        </div>
    );
};

export default Logout;
