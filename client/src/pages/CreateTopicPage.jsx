import React, { useState } from 'react';
import { createTopic } from '../services/api';

const CreateTopicPage = ({ navigate, isLoggedIn }) => {
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!isLoggedIn) {
      alert('Please login to create a topic');
      navigate('login');
      return;
    }

    if (!title.trim() || !content.trim()) {
      setError('Please fill in all fields');
      return;
    }

    setLoading(true);
    setError('');

    try {
      await createTopic({ title, content });
      alert('Topic created successfully!');
      navigate('home');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create topic');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <button 
        className="btn btn-primary" 
        style={{ marginBottom: '20px' }}
        onClick={() => navigate('home')}
      >
        ← Back to Topics
      </button>

      <div className="card">
        <h2>Create New Discussion Topic</h2>
        
        {error && (
          <div className="alert alert-error">
            ❌ {error}
          </div>
        )}

        {!isLoggedIn && (
          <div className="alert" style={{backgroundColor: '#fff3cd', color: '#856404', padding: '10px', marginBottom: '20px'}}>
            Please <button onClick={() => navigate('login')} style={{background: 'none', border: 'none', color: 'blue', textDecoration: 'underline', cursor: 'pointer'}}>login</button> to create a topic
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="title">Topic Title:</label>
            <input
              type="text"
              id="title"
              className="form-control"
              placeholder="e.g., How to use React Context API?"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="content">Content:</label>
            <textarea
              id="content"
              className="form-control"
              placeholder="Write your topic content in detail..."
              value={content}
              onChange={(e) => setContent(e.target.value)}
              required
            />
          </div>

          <button type="submit" className="btn btn-primary" disabled={loading}>
            {loading ? 'Creating...' : 'Create Topic'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default CreateTopicPage;