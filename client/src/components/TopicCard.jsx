import React from 'react';
import { FaArrowUp, FaUser, FaCalendar, FaComment, FaArrowRight } from 'react-icons/fa';

const TopicCard = ({ topic, onUpvote, onClick, showFullContent = false }) => {
  return (
    <div className="card topic-card">
      <div className="topic-header">
        <button 
          className="topic-title"
          onClick={() => onClick(topic.id)}
        >
          {topic.title}
          <FaArrowRight />
        </button>
        <button 
          className={`upvote-btn ${topic.voted ? 'voted' : ''}`}
          onClick={() => onUpvote(topic.id)}
        >
          <FaArrowUp /> {topic.upvotes}
        </button>
      </div>
      
      <p className="topic-content">
        {showFullContent ? topic.content : topic.content.substring(0, 150) + '...'}
      </p>
      
      <div className="topic-meta">
        <span><FaUser /> {topic.author}</span>
        <span><FaCalendar /> {topic.date}</span>
        <span><FaComment /> {topic.replies} replies</span>
      </div>
    </div>
  );
};

export default TopicCard;