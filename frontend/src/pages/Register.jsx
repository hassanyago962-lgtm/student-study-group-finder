import React, { useState } from 'react';
import api from '../api';
import { useNavigate, Link } from 'react-router-dom';

const Register = () => {
    const [formData, setFormData] = useState({
        name: '', 
        email: '', 
        password: '', 
        program: '', 
        year_of_study: '1' // Defaults to Year 1 instead of 0
    });
    const navigate = useNavigate();

    const handleRegister = async (e) => {
        e.preventDefault();
        try {
            await api.post('/auth/register', formData);
            alert("Registration successful! Please login.");
            navigate('/'); 
        } catch (err) {
            alert(err.response?.data?.message || "Registration failed. Try again.");
        }
    };

    const styles = {
        container: { backgroundColor: '#f8fafc', minHeight: '100vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '40px 20px', fontFamily: 'sans-serif' },
        card: { backgroundColor: '#fff', width: '100%', maxWidth: '500px', padding: '40px', borderRadius: '24px', boxShadow: '0 20px 25px -5px rgb(0 0 0 / 0.1)', border: '1px solid #f1f5f9' },
        group: { display: 'flex', flexDirection: 'column', gap: '8px', marginBottom: '20px', textAlign: 'left' },
        label: { fontSize: '11px', fontWeight: 'bold', color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '1px' },
        input: { padding: '14px', borderRadius: '12px', border: '1px solid #e2e8f0', fontSize: '15px', outlineColor: '#4f46e5', backgroundColor: '#fdfdfd' },
        btn: { width: '100%', padding: '16px', backgroundColor: '#4f46e5', color: '#fff', border: 'none', borderRadius: '14px', fontSize: '16px', fontWeight: 'bold', cursor: 'pointer', marginTop: '10px' },
        footer: { marginTop: '30px', textAlign: 'center', color: '#94a3b8', fontSize: '13px', fontWeight: 'bold' }
    };

    return (
        <div style={styles.container}>
            <div style={styles.card}>
                <h1 style={{ fontSize: '28px', fontWeight: 'bold', color: '#1e293b', textAlign: 'center', marginBottom: '8px' }}>Create Account</h1>
                <p style={{ color: '#64748b', textAlign: 'center', marginBottom: '32px' }}>Join the study community today</p>

                <form onSubmit={handleRegister}>
                    <div style={styles.group}>
                        <label style={styles.label}>Full Name</label>
                        <input type="text" placeholder="John Doe" style={styles.input} required onChange={(e) => setFormData({...formData, name: e.target.value})} />
                    </div>

                    <div style={styles.group}>
                        <label style={styles.label}>University Email</label>
                        <input type="email" placeholder="name@university.edu" style={styles.input} required onChange={(e) => setFormData({...formData, email: e.target.value})} />
                    </div>

                    <div style={{ display: 'flex', gap: '15px' }}>
                        <div style={{ ...styles.group, flex: 2 }}>
                            <label style={styles.label}>Degree Program</label>
                            <input type="text" placeholder="e.g. BBA" style={styles.input} required onChange={(e) => setFormData({...formData, program: e.target.value})} />
                        </div>

                        <div style={{ ...styles.group, flex: 1 }}>
                            <label style={styles.label}>Year</label>
                            <select 
                                style={styles.input} 
                                value={formData.year_of_study} 
                                onChange={(e) => setFormData({...formData, year_of_study: e.target.value})}
                                required
                            >
                                <option value="1">Year 1</option>
                                <option value="2">Year 2</option>
                                <option value="3">Year 3</option>
                                <option value="4">Year 4</option>
                            </select>
                        </div>
                    </div>

                    <div style={styles.group}>
                        <label style={styles.label}>Password</label>
                        <input type="password" placeholder="••••••••" style={styles.input} required onChange={(e) => setFormData({...formData, password: e.target.value})} />
                    </div>

                    <button type="submit" style={styles.btn}>Sign Up</button>
                </form>

                <p style={{ marginTop: '24px', color: '#94a3b8', fontSize: '14px', textAlign: 'center' }}>
                    Already have an account? <Link to="/" style={{ color: '#4f46e5', textDecoration: 'none', fontWeight: 'bold' }}>Login</Link>
                </p>
            </div>
            
            <footer style={styles.footer}>
                UCU 2026 Student study group finder
            </footer>
        </div>
    );
};

export default Register;
