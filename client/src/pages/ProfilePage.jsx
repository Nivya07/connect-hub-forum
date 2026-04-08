import React, { useState, useEffect } from 'react';
import { FaUser, FaEnvelope, FaCalendar, FaSignOutAlt, FaFileAlt, FaUserCircle, FaSpinner } from 'react-icons/fa';
import { getTopics } from '../services/api';

const ProfilePage = ({ navigate, currentUser, onLogout }) => {
  const [activeTab, setActiveTab] = useState('profile');
  const [userTopics, setUserTopics] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (activeTab === 'topics' && currentUser) {
      loadUserTopics();
    }
  }, [activeTab, currentUser]);

  const loadUserTopics = async () => {
    try {
      setLoading(true);
      const response = await getTopics();
      const myTopics = response.data.filter(topic => topic.authorId === currentUser?.id);
      setUserTopics(myTopics);
    } catch (err) {
      console.error('Failed to load topics', err);
    } finally {
      setLoading(false);
    }
  };

  if (!currentUser) {
    return (
      <div className="card">
        <h2>Please login to view profile</h2>
        <button 
          className="btn btn-primary"
          onClick={() => navigate('login')}
        >
          Go to Login
        </button>
      </div>
    );
  }

  return (
    <div>
      <div className="profile-header">
        <div className="profile-info">
          <div className="profile-avatar">
            <FaUserCircle />
          </div>
          <div className="profile-details">
            <h1>{currentUser.name}</h1>
            <p className="profile-email">
              <FaEnvelope /> {currentUser.email}
            </p>
            <p className="profile-join">
              <FaCalendar /> Member since {new Date(currentUser.createdAt).toISOString().split('T')[0]}
            </p>
          </div>
          <button 
            className="btn btn-danger"
            onClick={onLogout}
          >
            <FaSignOutAlt /> Logout
          </button>
        </div>
        
        {/* Stats Section */}
        <div className="profile-stats">
          <div className="stat">
            <div className="stat-value">{currentUser.topicsCount || 0}</div>
            <div className="stat-label">Topics</div>
          </div>
          <div className="stat">
            <div className="stat-value">{currentUser.repliesCount || 0}</div>
            <div className="stat-label">Replies</div>
          </div>
          <div className="stat">
            <div className="stat-value">🏆</div>
            <div className="stat-label">Member</div>
          </div>
        </div>
      </div>

      <div className="profile-tabs">
        <button 
          className={`tab-btn ${activeTab === 'profile' ? 'active' : ''}`}
          onClick={() => setActiveTab('profile')}
        >
          <FaUser /> Profile
        </button>
        <button 
          className={`tab-btn ${activeTab === 'topics' ? 'active' : ''}`}
          onClick={() => setActiveTab('topics')}
        >
          <FaFileAlt /> My Topics ({currentUser.topicsCount || 0})
        </button>
      </div>

      <div className="tab-content">
        {activeTab === 'profile' && (
          <div className="card">
            <h3>Account Information</h3>
            <p><strong>Name:</strong> {currentUser.name}</p>
            <p><strong>Email:</strong> {currentUser.email}</p>
            <p><strong>Member since:</strong> {new Date(currentUser.createdAt).toLocaleDateString()}</p>
            <p><strong>Total Topics:</strong> {currentUser.topicsCount || 0}</p>
            <p><strong>Total Replies:</strong> {currentUser.repliesCount || 0}</p>
          </div>
        )}

        {activeTab === 'topics' && (
          <div className="card">
            <h3>Topics Created</h3>
            {loading ? (
              <div className="loader"></div>
            ) : userTopics.length > 0 ? (
              userTopics.map(topic => (
                <div key={topic.id} className="activity-item">
                  <button 
                    className="topic-title"
                    onClick={() => navigate('topic', topic.id)}
                    style={{ background: 'none', border: 'none', cursor: 'pointer', textAlign: 'left' }}
                  >
                    📌 {topic.title}
                  </button>
                  <div className="topic-meta" style={{ marginTop: '5px' }}>
                    <span>📅 {topic.date}</span>
                    <span>⬆️ {topic.upvotes} upvotes</span>
                    <span>💬 {topic.replies} replies</span>
                  </div>
                </div>
              ))
            ) : (
              <div className="empty-state">
                <FaFileAlt />
                <h3>No topics yet</h3>
                <p>You haven't created any topics.</p>
                <button 
                  className="btn btn-primary"
                  onClick={() => navigate('create')}
                >
                  Create Your First Topic
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default ProfilePage;