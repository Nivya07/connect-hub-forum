import React, { useState, useEffect } from 'react';
import TopicCard from '../components/TopicCard';
import { FaRocket, FaSpinner } from 'react-icons/fa';
import { getTopics, upvoteTopic } from '../services/api';

const HomePage = ({ navigate, isLoggedIn }) => {
  const [topics, setTopics] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    loadTopics();
  }, []);

  const loadTopics = async () => {
    try {
      setLoading(true);
      const response = await getTopics();
      setTopics(response.data);
      setError('');
    } catch (err) {
      setError('Failed to load topics. Make sure backend is running.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleUpvote = async (topicId) => {
    if (!isLoggedIn) {
      alert('Please login to upvote');
      navigate('login');
      return;
    }
    try {
      const response = await upvoteTopic(topicId);
      setTopics(topics.map(topic => 
        topic.id === topicId 
          ? { ...topic, upvotes: response.data.upvotes }
          : topic
      ));
    } catch (err) {
      alert('Failed to upvote');
    }
  };

  const handleTopicClick = (topicId) => {
    navigate('topic', topicId);
  };

  const filteredTopics = topics.filter(topic =>
    topic.title.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (loading) {
    return <div className="loader"></div>;
  }

  if (error) {
    return (
      <div className="card">
        <p style={{ color: 'red', marginBottom: '15px' }}>{error}</p>
        <button className="btn btn-primary" onClick={loadTopics}>Retry</button>
      </div>
    );
  }

  return (
    <div>
      <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1rem' }}>
        <h1>Recent Discussions</h1>
        <FaRocket style={{ color: '#3b82f6', fontSize: '2rem' }} />
      </div>
      
      <input
        type="text"
        className="search-bar"
        placeholder="Search topics..."
        value={searchTerm}
        onChange={(e) => setSearchTerm(e.target.value)}
      />

      {filteredTopics.length > 0 ? (
        filteredTopics.map(topic => (
          <TopicCard 
            key={topic.id}
            topic={topic}
            onUpvote={handleUpvote}
            onClick={handleTopicClick}
          />
        ))
      ) : (
        <div className="empty-state">
          <FaRocket />
          <h3>No topics found</h3>
          <p>Try searching with different keywords</p>
          {topics.length === 0 && (
            <button 
              className="btn btn-primary" 
              onClick={() => navigate('create')}
              style={{ marginTop: '20px' }}
            >
              Create First Topic
            </button>
          )}
        </div>
      )}
    </div>
  );
};

export default HomePage;