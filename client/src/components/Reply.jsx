import React, { useState } from 'react';

const Reply = ({ reply, onReply, onUpvote, depth = 0 }) => {
  const [showReplyForm, setShowReplyForm] = useState(false);
  const [replyText, setReplyText] = useState('');

  const handleReplySubmit = () => {
    if (replyText.trim()) {
      onReply(reply.id, replyText);
      setReplyText('');
      setShowReplyForm(false);
    }
  };

  return (
    <div className="reply" style={{ marginLeft: depth * 20 }}>
      <div className="reply-header">
        <strong>{reply.author}</strong>
        <span className="reply-date">{reply.date}</span>
      </div>
      
      <p className="reply-content">{reply.content}</p>
      
      <div className="reply-actions">
        <button 
          className="upvote-btn small"
          onClick={() => onUpvote(reply.id)}
        >
          ⬆️ {reply.upvotes || 0}
        </button>
        <button 
          className="reply-btn"
          onClick={() => setShowReplyForm(!showReplyForm)}
        >
          💬 Reply
        </button>
      </div>

      {showReplyForm && (
        <div className="reply-form">
          <textarea
            className="form-control"
            placeholder={`Reply to ${reply.author}...`}
            value={replyText}
            onChange={(e) => setReplyText(e.target.value)}
            rows="2"
          />
          <div className="reply-form-actions">
            <button 
              className="btn btn-primary btn-small"
              onClick={handleReplySubmit}
            >
              Post Reply
            </button>
            <button 
              className="btn btn-small"
              onClick={() => setShowReplyForm(false)}
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      {reply.replies && reply.replies.length > 0 && (
        <div className="replies">
          {reply.replies.map(childReply => (
            <Reply 
              key={childReply.id}
              reply={childReply}
              onReply={onReply}
              onUpvote={onUpvote}
              depth={depth + 1}
            />
          ))}
        </div>
      )}
    </div>
  );
};

export default Reply;