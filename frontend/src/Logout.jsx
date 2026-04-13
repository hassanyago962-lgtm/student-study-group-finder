import React from 'react';
import { useNavigate } from 'react-router-dom';

const Logout = () => {
    const navigate = useNavigate();

    const handleLogout = () => {
        // 1. Clear the authentication token
        localStorage.removeItem('token');
        
        // 2. Clear any other stored user data if applicable
        localStorage.removeItem('user');

        // 3. Redirect to the login page immediately
        navigate('/login');
    };

    const buttonStyles = {
        backgroundColor: '#fee2e2', // Light red background
        color: '#ef4444',           // Bright red text
        padding: '10px 20px',
        borderRadius: '12px',
        border: '1px solid #fecaca',
        fontWeight: 'bold',
        fontSize: '14px',
        cursor: 'pointer',
        transition: 'all 0.2s ease',
        display: 'flex',
        alignItems: 'center',
        gap: '8px'
    };

    return (
        <button 
            onClick={handleLogout}
            style={buttonStyles}
            onMouseOver={(e) => {
                e.target.style.backgroundColor = '#ef4444';
                e.target.style.color = '#ffffff';
            }}
            onMouseOut={(e) => {
                e.target.style.backgroundColor = '#fee2e2';
                e.target.style.color = '#ef4444';
            }}
        >
            <span style={{ fontSize: '18px' }}>📤</span> Logout
        </button>
    );
};

export default Logout;
