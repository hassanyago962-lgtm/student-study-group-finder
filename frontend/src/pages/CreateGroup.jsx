import React, { useState } from 'react';
import api from '../api';
import { useNavigate, Link } from 'react-router-dom';

const CreateGroup = () => {
    const [formData, setFormData] = useState({
        name: '', 
        course_code: '', 
        course_name: '', 
        description: '',
        location: 'Main Campus', 
        faculty: 'Computing'     
    });
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            // This calls http://localhost:5000/api/groups/create
            await api.post('/groups/create', formData);
            alert("Group Created Successfully!");
            navigate('/dashboard');
        } catch (err) {
            // Log the error for debugging and alert the user
            console.error("Group creation error:", err.response?.data);
            alert("Error: " + (err.response?.data?.message || "Failed to create group"));
        }
    };

    const styles = {
        container: { backgroundColor: '#f8fafc', minHeight: '100vh', display: 'flex', flexDirection: 'column', fontFamily: 'sans-serif' },
        main: { flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '40px 20px' },
        card: { backgroundColor: '#fff', width: '100%', maxWidth: '550px', padding: '50px 40px', borderRadius: '24px', boxShadow: '0 20px 25px -5px rgb(0 0 0 / 0.1)', border: '1px solid #f1f5f9' },
        group: { display: 'flex', flexDirection: 'column', gap: '8px', marginBottom: '20px', textAlign: 'left' },
        label: { fontSize: '11px', fontWeight: 'bold', color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '1px' },
        input: { padding: '14px', borderRadius: '12px', border: '1px solid #e2e8f0', fontSize: '15px', outlineColor: '#4f46e5', backgroundColor: '#fdfdfd' },
        textarea: { padding: '14px', borderRadius: '12px', border: '1px solid #e2e8f0', fontSize: '15px', outlineColor: '#4f46e5', backgroundColor: '#fdfdfd', minHeight: '100px', resize: 'vertical' },
        btn: { width: '100%', padding: '16px', backgroundColor: '#4f46e5', color: '#fff', border: 'none', borderRadius: '14px', fontSize: '16px', fontWeight: 'bold', cursor: 'pointer', marginTop: '10px' },
        footer: { padding: '30px', textAlign: 'center', color: '#94a3b8', fontSize: '13px', fontWeight: 'bold', borderTop: '1px solid #e2e8f0' }
    };

    return (
        <div style={styles.container}>
            <div style={styles.main}>
                <div style={styles.card}>
                    <h1 style={{ fontSize: '28px', fontWeight: 'bold', color: '#1e293b', textAlign: 'center', marginBottom: '8px' }}>
                        Start a Study Group
                    </h1>
                    <p style={{ color: '#64748b', textAlign: 'center', marginBottom: '40px' }}>
                        Fill in the details below to create your workspace
                    </p>

                    <form onSubmit={handleSubmit}>
                        <div style={styles.group}>
                            <label style={styles.label}>Group Name</label>
                            <input 
                                type="text" 
                                placeholder="e.g. Web Dev Study" 
                                style={styles.input} 
                                value={formData.name}
                                onChange={(e) => setFormData({...formData, name: e.target.value})} 
                                required 
                            />
                        </div>

                        <div style={styles.group}>
                            <label style={styles.label}>Course Code</label>
                            <input 
                                type="text" 
                                placeholder="e.g. CS101" 
                                style={styles.input} 
                                value={formData.course_code}
                                onChange={(e) => setFormData({...formData, course_code: e.target.value})} 
                                required 
                            />
                        </div>

                        <div style={styles.group}>
                            <label style={styles.label}>Course Full Name</label>
                            <input 
                                type="text" 
                                placeholder="e.g. Introduction to Computer Science" 
                                style={styles.input} 
                                value={formData.course_name}
                                onChange={(e) => setFormData({...formData, course_name: e.target.value})} 
                            />
                        </div>

                        <div style={styles.group}>
                            <label style={styles.label}>Description</label>
                            <textarea 
                                placeholder="What are the goals of this group?" 
                                style={styles.textarea} 
                                value={formData.description}
                                onChange={(e) => setFormData({...formData, description: e.target.value})} 
                            />
                        </div>

                        <button type="submit" style={styles.btn}>
                            Create Group
                        </button>
                        
                        <div style={{ textAlign: 'center', marginTop: '20px' }}>
                            <Link to="/dashboard" style={{ color: '#94a3b8', textDecoration: 'none', fontSize: '14px', fontWeight: 'bold' }}>
                                Cancel
                            </Link>
                        </div>
                    </form>
                </div>
            </div>

            <footer style={styles.footer}>
                UCU 2026 Student study group finder
            </footer>
        </div>
    );
};

export default CreateGroup;
