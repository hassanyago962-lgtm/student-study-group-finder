import React, { useState } from 'react';
import api from '../api';
import { useNavigate, Link } from 'react-router-dom';

const Login = () => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const navigate = useNavigate();

    const handleLogin = async (e) => {
        e.preventDefault();
        try {
            const res = await api.post('/auth/login', { email, password });
            // Store token and user details safely
            if (res.data && res.data.token) {
                localStorage.setItem('token', res.data.token);
                localStorage.setItem('user', JSON.stringify(res.data.user)); 
                
                // REDIRECTION LOGIC BASED ON ROLE
                if (res.data.user.role === 'admin') {
                    navigate('/admin-dashboard');
                } else {
                    navigate('/dashboard');
                }
            }
        } catch (err) {
            console.error("Login Error:", err);
            alert(err.response?.data?.message || "Invalid credentials. Please try again.");
        }
    };

    // Professional Styles for the Login Card and Footer
    const styles = {
        container: { backgroundColor: '#f8fafc', minHeight: '100vh', display: 'flex', flexDirection: 'column', fontFamily: 'sans-serif' },
        main: { flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '40px 20px' },
        card: { backgroundColor: '#fff', width: '100%', maxWidth: '450px', padding: '50px 40px', borderRadius: '24px', boxShadow: '0 20px 25px -5px rgb(0 0 0 / 0.1)', border: '1px solid #f1f5f9', textAlign: 'center' },
        group: { display: 'flex', flexDirection: 'column', gap: '8px', marginBottom: '25px', textAlign: 'left' },
        label: { fontSize: '11px', fontWeight: 'bold', color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '1px' },
        input: { padding: '14px', borderRadius: '12px', border: '1px solid #e2e8f0', fontSize: '15px', outlineColor: '#4f46e5', backgroundColor: '#fdfdfd' },
        btn: { width: '100%', padding: '16px', backgroundColor: '#4f46e5', color: '#fff', border: 'none', borderRadius: '14px', fontSize: '16px', fontWeight: 'bold', cursor: 'pointer', marginTop: '10px' },
        footer: { padding: '30px', textAlign: 'center', color: '#94a3b8', fontSize: '13px', fontWeight: 'bold', borderTop: '1px solid #e2e8f0' }
    };

    return (
        <div style={styles.container}>
            <div style={styles.main}>
                <div style={styles.card}>
                    <h1 style={{ fontSize: '28px', fontWeight: 'bold', color: '#1e293b', marginBottom: '8px' }}>
                        Welcome Back
                    </h1>
                    <p style={{ color: '#64748b', marginBottom: '40px' }}>
                        Login to access your study groups
                    </p>

                    <form onSubmit={handleLogin}>
                        {/* Email Address */}
                        <div style={styles.group}>
                            <label style={styles.label}>Email Address</label>
                            <input 
                                type="email" 
                                placeholder="name@university.edu" 
                                style={styles.input} 
                                onChange={(e) => setEmail(e.target.value)} 
                                required 
                            />
                        </div>

                        {/* Password */}
                        <div style={styles.group}>
                            <label style={styles.label}>Password</label>
                            <input 
                                type="password" 
                                placeholder="••••••••" 
                                style={styles.input} 
                                onChange={(e) => setPassword(e.target.value)} 
                                required 
                            />
                        </div>

                        <button type="submit" style={styles.btn}>
                            Sign In
                        </button>
                    </form>

                    <p style={{ marginTop: '30px', color: '#94a3b8', fontSize: '14px' }}>
                        Don't have an account? <Link to="/register" style={{ color: '#4f46e5', textDecoration: 'none', fontWeight: 'bold' }}>Register</Link>
                    </p>
                </div>
            </div>

            {/* Requested Footer */}
            <footer style={styles.footer}>
                UCU 2026 Student study group finder
            </footer>
        </div>
    );
};

export default Login;
