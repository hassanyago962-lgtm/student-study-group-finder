import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api';

const AdminDashboard = () => {
    const [data, setData] = useState({
        users: [], 
        groups: [], 
        sessions: [],
        totalUsers: 0, 
        totalGroups: 0, 
        plannedSessions: 0
    });
    const [loading, setLoading] = useState(true);

    const fetchAdminData = async () => {
        try {
            const res = await api.get('/admin/stats');
            setData({
                users: res.data.users || [],
                groups: res.data.groups || [],
                sessions: res.data.sessions || [],
                totalUsers: res.data.totalUsers || 0,
                totalGroups: res.data.totalGroups || 0,
                plannedSessions: res.data.plannedSessions || 0
            });
        } catch (err) { 
            console.error("Fetch error:", err.response?.data || err.message); 
        } finally { 
            setLoading(false); 
        }
    };

    useEffect(() => { fetchAdminData(); }, []);

    const handleDeleteGroup = async (id, name) => {
        if (window.confirm(`Are you sure you want to delete the group "${name}"? This will also remove all associated sessions and members.`)) {
            try {
                // Ensure backend delete route handles sessions/members first or has CASCADE delete
                await api.delete(`/admin/groups/${id}`);
                alert("Group and its related data deleted successfully");
                fetchAdminData(); // Refresh the entire dashboard data
            } catch (err) {
                console.error("Delete Error:", err.response?.data);
                alert("Error deleting group: " + (err.response?.data?.message || "Server Error"));
            }
        }
    };

    const handleLogout = () => {
        localStorage.clear();
        window.location.href = '/'; 
    };

    const styles = {
        container: { backgroundColor: '#f8fafc', minHeight: '100vh', padding: '40px 20px', fontFamily: 'sans-serif' },
        header: { maxWidth: '1100px', margin: '0 auto 40px auto', display: 'flex', justifyContent: 'space-between', alignItems: 'center' },
        card: { backgroundColor: '#fff', padding: '25px', borderRadius: '15px', border: '1px solid #e2e8f0', marginBottom: '30px', boxShadow: '0 1px 3px rgba(0,0,0,0.1)' },
        statsRow: { display: 'flex', gap: '20px', marginBottom: '30px', maxWidth: '1100px', margin: '0 auto 30px auto' },
        statBox: { flex: 1, backgroundColor: '#fff', padding: '20px', borderRadius: '15px', border: '1px solid #e2e8f0', textAlign: 'center' },
        table: { width: '100%', borderCollapse: 'collapse', marginTop: '15px' },
        th: { textAlign: 'left', padding: '12px', borderBottom: '2px solid #f1f5f9', color: '#94a3b8', fontSize: '11px', fontWeight: 'bold', textTransform: 'uppercase' },
        td: { padding: '12px', borderBottom: '1px solid #f1f5f9', fontSize: '14px', color: '#1e293b' },
        logoutBtn: { backgroundColor: '#ef4444', color: '#fff', padding: '10px 20px', borderRadius: '12px', border: 'none', fontWeight: 'bold', cursor: 'pointer', fontSize: '14px' },
        deleteBtn: { backgroundColor: '#fee2e2', color: '#ef4444', border: 'none', padding: '6px 12px', borderRadius: '8px', cursor: 'pointer', fontWeight: 'bold', fontSize: '12px' }
    };

    if (loading) return <div style={{textAlign: 'center', padding: '100px'}}>Loading Admin Workspace...</div>;

    return (
        <div style={styles.container}>
            <div style={styles.header}>
                <div>
                    <h1 style={{ fontSize: '32px', fontWeight: '900', color: '#1e293b', margin: 0 }}>Admin Overview</h1>
                    <p style={{ color: '#64748b' }}>Management console for study groups</p>
                </div>
                <button onClick={handleLogout} style={styles.logoutBtn}>Log Out</button>
            </div>

            <div style={styles.statsRow}>
                <div style={styles.statBox}>
                    <div style={{color: '#94a3b8', fontSize: '12px', fontWeight: 'bold'}}>USERS</div>
                    <div style={{fontSize: '32px', fontWeight: 'bold', color: '#4f46e5'}}>{data.totalUsers}</div>
                </div>
                <div style={styles.statBox}>
                    <div style={{color: '#94a3b8', fontSize: '12px', fontWeight: 'bold'}}>GROUPS</div>
                    <div style={{fontSize: '32px', fontWeight: 'bold', color: '#4f46e5'}}>{data.totalGroups}</div>
                </div>
                <div style={styles.statBox}>
                    <div style={{color: '#94a3b8', fontSize: '12px', fontWeight: 'bold'}}>SESSIONS</div>
                    <div style={{fontSize: '32px', fontWeight: 'bold', color: '#4f46e5'}}>{data.plannedSessions}</div>
                </div>
            </div>

            <div style={{maxWidth: '1100px', margin: '0 auto'}}>
                <div style={styles.card}>
                    <h2 style={{ fontSize: '20px', fontWeight: 'bold', color: '#1e293b' }}>Registered Users</h2>
                    <table style={styles.table}>
                        <thead>
                            <tr><th style={styles.th}>Name</th><th style={styles.th}>Email</th><th style={styles.th}>Role</th></tr>
                        </thead>
                        <tbody>
                            {data.users.map(u => (
                                <tr key={u.id}>
                                    <td style={styles.td}>{u.name}</td>
                                    <td style={styles.td}>{u.email}</td>
                                    <td style={styles.td}>{u.role}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>

                <div style={styles.card}>
                    <h2 style={{ fontSize: '20px', fontWeight: 'bold', color: '#1e293b' }}>Active Groups</h2>
                    <table style={styles.table}>
                        <thead>
                            <tr>
                                <th style={styles.th}>Group Name</th>
                                <th style={styles.th}>Course Code</th>
                                <th style={styles.th}>Action</th>
                            </tr>
                        </thead>
                        <tbody>
                            {data.groups.map(g => (
                                <tr key={g.id}>
                                    <td style={styles.td}>{g.name}</td>
                                    <td style={styles.td}>{g.course_code}</td>
                                    <td style={styles.td}>
                                        <button onClick={() => handleDeleteGroup(g.id, g.name)} style={styles.deleteBtn}>Delete</button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>

                <div style={styles.card}>
                    <h2 style={{ fontSize: '20px', fontWeight: 'bold', color: '#1e293b' }}>Upcoming Sessions</h2>
                    <table style={styles.table}>
                        <thead>
                            <tr>
                                <th style={styles.th}>Group Name</th>
                                <th style={styles.th}>Date</th>
                                <th style={styles.th}>Time</th>
                                <th style={styles.th}>Location</th>
                            </tr>
                        </thead>
                        <tbody>
                            {data.sessions.map(s => (
                                <tr key={s.id}>
                                    <td style={styles.td}>{s.group_name || "Deleted Group"}</td>
                                    <td style={styles.td}>{s.date ? new Date(s.date).toLocaleDateString() : 'N/A'}</td>
                                    <td style={styles.td}>{s.time}</td>
                                    <td style={styles.td}>{s.location || 'TBA'}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

export default AdminDashboard;
