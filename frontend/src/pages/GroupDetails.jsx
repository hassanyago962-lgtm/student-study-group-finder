import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import api from '../api';

const GroupDetails = () => {
    const { id } = useParams();
    const [group, setGroup] = useState(null);
    const [members, setMembers] = useState([]);
    const [sessions, setSessions] = useState([]);
    const [posts, setPosts] = useState([]);
    const [newPost, setNewPost] = useState('');
    const [showSessionForm, setShowSessionForm] = useState(false);
    const [sessionData, setSessionData] = useState({ date: '', time: '', location: '', description: '' });
    
    const token = localStorage.getItem('token');
    const currentUser = token ? JSON.parse(atob(token.split('.')[1])) : null;

    const fetchData = async () => {
        try {
            const [groupRes, membersRes] = await Promise.all([
                api.get(`/groups/${id}`),
                api.get(`/groups/${id}/members`)
            ]);

            setGroup(groupRes.data);
            setMembers(Array.isArray(membersRes.data) ? membersRes.data : []);

            try {
                const sRes = await api.get(`/groups/${id}/sessions`);
                setSessions(sRes.data || []);
            } catch (e) { console.warn("No sessions found"); }

            try {
                const pRes = await api.get(`/posts/${id}`); 
                setPosts(pRes.data || []);
            } catch (e) { console.warn("No posts found"); }

        } catch (err) { console.error("Fetch Error:", err); }
    };

    useEffect(() => { fetchData(); }, [id]);

    const handleJoinGroup = async () => {
        try {
            await api.post(`/groups/${id}/join`);
            alert("Welcome to the group!");
            fetchData();
        } catch (err) { alert("Failed to join group"); }
    };

    const handleCreateSession = async (e) => {
        e.preventDefault();
        try {
            await api.post(`/groups/sessions`, { ...sessionData, group_id: id });
            alert("Session Scheduled!");
            setSessionData({ date: '', time: '', location: '', description: '' });
            setShowSessionForm(false);
            fetchData();
        } catch (err) { alert("Failed to save session."); }
    };

    const handleSendPost = async (e) => {
        e.preventDefault();
        if (!newPost.trim()) return;
        try {
            await api.post(`/posts`, { group_id: id, content: newPost });
            setNewPost('');
            fetchData();
        } catch (err) { alert("Error sharing announcement"); }
    };

    if (!group) return <div style={{ textAlign: 'center', padding: '50px' }}>Loading...</div>;

    const isLeader = group.leader_id === currentUser?.id;
    const isMember = members.some(m => m.id === currentUser?.id);

    const styles = {
        container: { backgroundColor: '#f8fafc', minHeight: '100vh', padding: '40px 20px', fontFamily: 'sans-serif' },
        main: { maxWidth: '900px', margin: '0 auto' },
        card: { backgroundColor: '#fff', borderRadius: '20px', padding: '30px', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)', border: '1px solid #f1f5f9', marginBottom: '25px' },
        // FIXED STYLES FOR HEADER
        groupTitle: { fontSize: '42px', margin: '0 0 15px 0', textAlign: 'center', color: '#1e293b', lineHeight: '1.2', fontWeight: '900' },
        courseSub: { color: '#6366f1', fontWeight: 'bold', textAlign: 'center', textTransform: 'uppercase', fontSize: '14px', letterSpacing: '1px', marginBottom: '10px', display: 'block' },
        description: { color: '#64748b', textAlign: 'center', marginTop: '10px', fontSize: '16px' },
        
        input: { width: '100%', padding: '12px', borderRadius: '10px', border: '1px solid #e2e8f0', marginBottom: '10px', outlineColor: '#4f46e5', boxSizing: 'border-box' },
        btn: { backgroundColor: '#4f46e5', color: '#fff', padding: '12px 25px', borderRadius: '12px', border: 'none', fontWeight: 'bold', cursor: 'pointer', transition: '0.2s' },
        postBox: { padding: '15px', borderBottom: '1px solid #f1f5f9' }
    };

    return (
        <div style={styles.container}>
            <div style={styles.main}>
                <Link to="/dashboard" style={{ color: '#4f46e5', textDecoration: 'none', fontWeight: 'bold', display: 'block', marginBottom: '20px' }}>&larr; Back to Dashboard</Link>
                
                {/* 1. Group Header (Fixed Overlap) */}
                <div style={styles.card}>
                    <h1 style={styles.groupTitle}>{group.name}</h1>
                    <span style={styles.courseSub}>{group.course_code} • {group.course_name}</span>
                    <p style={styles.description}>{group.description || "Excelling is our mission at UCU"}</p>
                    
                    <div style={{ marginTop: '30px', textAlign: 'center', display: 'flex', justifyContent: 'center', gap: '10px' }}>
                        {!isMember && <button onClick={handleJoinGroup} style={{ ...styles.btn, backgroundColor: '#10b981' }}>Join Group</button>}
                        {isLeader && (
                            <button onClick={() => setShowSessionForm(!showSessionForm)} style={styles.btn}>
                                {showSessionForm ? 'Cancel' : 'Schedule Session'}
                            </button>
                        )}
                    </div>
                </div>

                {/* 2. Session Form (Restored Code) */}
                {showSessionForm && (
                    <div style={styles.card}>
                        <h3 style={{ marginBottom: '20px' }}>Schedule New Session</h3>
                        <form onSubmit={handleCreateSession}>
                            <div style={{ display: 'flex', gap: '15px' }}>
                                <div style={{flex: 1}}>
                                    <label style={{fontSize: '11px', fontWeight: 'bold', color: '#94a3b8'}}>DATE</label>
                                    <input type="date" required style={styles.input} value={sessionData.date} onChange={(e) => setSessionData({...sessionData, date: e.target.value})} />
                                </div>
                                <div style={{flex: 1}}>
                                    <label style={{fontSize: '11px', fontWeight: 'bold', color: '#94a3b8'}}>TIME</label>
                                    <input type="time" required style={styles.input} value={sessionData.time} onChange={(e) => setSessionData({...sessionData, time: e.target.value})} />
                                </div>
                            </div>
                            <label style={{fontSize: '11px', fontWeight: 'bold', color: '#94a3b8'}}>LOCATION</label>
                            <input type="text" placeholder="e.g. Main Library" style={styles.input} value={sessionData.location} onChange={(e) => setSessionData({...sessionData, location: e.target.value})} />
                            <label style={{fontSize: '11px', fontWeight: 'bold', color: '#94a3b8'}}>NOTES</label>
                            <textarea placeholder="What should people bring?" style={{...styles.input, minHeight: '80px', resize: 'none'}} value={sessionData.description} onChange={(e) => setSessionData({...sessionData, description: e.target.value})} />
                            <button type="submit" style={{ ...styles.btn, backgroundColor: '#10b981', width: '100%', marginTop: '10px' }}>Save Session</button>
                        </form>
                    </div>
                )}

                {/* 3. Upcoming Sessions List */}
                <div style={styles.card}>
                    <h3 style={{ marginBottom: '20px', textAlign: 'center' }}>Upcoming Sessions</h3>
                    {sessions.length > 0 ? sessions.map(s => (
                        <div key={s.id} style={{ padding: '15px', backgroundColor: '#f8fafc', borderRadius: '12px', marginBottom: '10px', border: '1px solid #f1f5f9' }}>
                            <div style={{ fontWeight: 'bold', color: '#1e293b' }}>📅 {new Date(s.date).toLocaleDateString()} at {s.time}</div>
                            <div style={{ color: '#64748b', fontSize: '14px', marginTop: '5px' }}>📍 {s.location || 'TBA'}</div>
                        </div>
                    )) : <p style={{ color: '#94a3b8', textAlign: 'center' }}>No sessions scheduled yet.</p>}
                </div>

                {/* 4. Announcement Board */}
                <div style={styles.card}>
                    <h3 style={{ marginBottom: '20px', textAlign: 'center' }}>📢 Group Announcements</h3>
                    {isMember ? (
                        <form onSubmit={handleSendPost} style={{ marginBottom: '30px' }}>
                            <textarea 
                                placeholder="Post an announcement..." 
                                style={{ ...styles.input, minHeight: '100px', resize: 'none' }}
                                value={newPost}
                                onChange={(e) => setNewPost(e.target.value)}
                                required
                            />
                            <button type="submit" style={{ ...styles.btn, width: '100%' }}>Post Announcement</button>
                        </form>
                    ) : <p style={{ color: '#94a3b8', textAlign: 'center' }}>Only members can post.</p>}

                    <div>
                        {posts.length > 0 ? posts.map(p => (
                            <div key={p.id} style={styles.postBox}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                                    <span style={{ fontWeight: 'bold', color: '#1e293b' }}>{p.user_name || "Member"}</span>
                                    <span style={{ fontSize: '11px', color: '#94a3b8' }}>{new Date(p.created_at).toLocaleString()}</span>
                                </div>
                                <p style={{ margin: 0, color: '#475569', fontSize: '14px', lineHeight: '1.5' }}>{p.content}</p>
                            </div>
                        )) : <p style={{ color: '#94a3b8', textAlign: 'center' }}>No announcements yet.</p>}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default GroupDetails;
