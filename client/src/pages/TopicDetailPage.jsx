import React, { useState, useEffect } from 'react';
import { FaArrowUp } from 'react-icons/fa';
import { getTopic, upvoteTopic, replyToTopic, upvoteReply, replyToReply } from '../services/api';

const TopicDetailPage = ({ navigate, topicId, isLoggedIn, currentUser }) => {
  const [topic, setTopic] = useState(null);
  const [replies, setReplies] = useState([]);
  const [replyText, setReplyText] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [replyingTo, setReplyingTo] = useState(null);

  useEffect(() => {
    if (topicId) {
      loadTopic();
    }
  }, [topicId]);

  const loadTopic = async () => {
    try {
      setLoading(true);
      const response = await getTopic(topicId);
      setTopic(response.data.topic);
      setReplies(response.data.replies);
      setError('');
    } catch (err) {
      setError('Failed to load topic');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleUpvote = async () => {
    if (!isLoggedIn) {
      alert('Please login to upvote');
      navigate('login');
      return;
    }
    try {
      const response = await upvoteTopic(topicId);
      setTopic({ ...topic, upvotes: response.data.upvotes });
    } catch (err) {
      alert('Failed to upvote');
    }
  };

  const handleReply = async () => {
    if (!isLoggedIn) {
      alert('Please login to reply');
      navigate('login');
      return;
    }
    if (!replyText.trim()) return;
    
    try {
      const response = await replyToTopic(topicId, { content: replyText });
      const newReply = response.data.reply;
      setReplies([...replies, newReply]);
      setReplyText('');
      setTopic({ ...topic, replies: (topic.replies || 0) + 1 });
      alert('Reply posted successfully!');
    } catch (err) {
      alert('Failed to post reply');
    }
  };

  const handleReplyToReply = async (replyId, authorName) => {
    if (!isLoggedIn) {
      alert('Please login to reply');
      navigate('login');
      return;
    }
    const content = prompt(`Reply to ${authorName}:`);
    if (!content) return;
    
    try {
      await replyToReply(replyId, { content });
      await loadTopic(); // Reload to show new nested reply
      alert('Reply posted successfully!');
    } catch (err) {
      alert('Failed to post reply');
    }
  };

  const handleUpvoteReply = async (replyId) => {
    if (!isLoggedIn) {
      alert('Please login to upvote');
      navigate('login');
      return;
    }
    try {
      await upvoteReply(replyId);
      await loadTopic(); // Reload to update upvote count
    } catch (err) {
      alert('Failed to upvote reply');
    }
  };

  const renderReplies = (replyList, depth = 0) => {
    return replyList.map(reply => (
      <div key={reply.id} className="reply" style={{ marginLeft: depth * 20 }}>
        <div className="reply-header">
          <strong>{reply.author}</strong>
          <span className="reply-date">{reply.date}</span>
        </div>
        <p style={{ whiteSpace: 'pre-line' }}>{reply.content}</p>
        <div className="reply-actions">
          <button 
            className="upvote-btn small"
            onClick={() => handleUpvoteReply(reply.id)}
          >
            <FaArrowUp /> {reply.upvotes || 0}
          </button>
          {isLoggedIn && (
            <button 
              className="reply-btn"
              onClick={() => handleReplyToReply(reply.id, reply.author)}
            >
              💬 Reply
            </button>
          )}
        </div>
        {reply.replies && reply.replies.length > 0 && renderReplies(reply.replies, depth + 1)}
      </div>
    ));
  };

  if (loading) {
    return <div className="loader"></div>;
  }

  if (error || !topic) {
    return (
      <div className="card">
        <p style={{ color: 'red' }}>{error || 'Topic not found'}</p>
        <button className="btn btn-primary" onClick={() => navigate('home')}>
          Back to Home
        </button>
      </div>
    );
  }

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
        <div className="topic-header">
          <h1>{topic.title}</h1>
          <button className="upvote-btn" onClick={handleUpvote}>
            <FaArrowUp /> {topic.upvotes}
          </button>
        </div>
        
        <div className="topic-meta">
          Posted by <strong>{topic.author}</strong> on {topic.date}
        </div>
        
        <p className="topic-content">{topic.content}</p>
      </div>

      <div className="card reply-form">
        <h3>Post a Reply</h3>
        <textarea
          className="form-control"
          placeholder="Write your reply..."
          value={replyText}
          onChange={(e) => setReplyText(e.target.value)}
          rows="4"
        />
        <button className="btn btn-primary" onClick={handleReply}>
          Post Reply
        </button>
      </div>

      <div className="card">
        <h3>Replies ({replies.length})</h3>
        {replies.length > 0 ? renderReplies(replies) : (
          <p style={{ textAlign: 'center', color: '#64748b', padding: '20px' }}>
            No replies yet. Be the first to reply!
          </p>
        )}
      </div>
    </div>
  );
};

export default TopicDetailPage;