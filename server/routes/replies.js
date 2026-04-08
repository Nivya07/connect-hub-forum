const express = require('express');
const router = express.Router();
const Reply = require('../models/Reply');
const Topic = require('../models/Topic');
const User = require('../models/User');
const { protect } = require('../middleware/auth');

// @route   PUT /api/replies/:id/upvote
// @desc    Upvote a reply
// @access  Private
router.put('/:id/upvote', protect, async (req, res) => {
  try {
    const reply = await Reply.findById(req.params.id);
    
    if (!reply) {
      return res.status(404).json({ message: 'Reply not found' });
    }
    
    const hasUpvoted = reply.upvotedBy.includes(req.user.id);
    
    if (hasUpvoted) {
      reply.upvotes -= 1;
      reply.upvotedBy = reply.upvotedBy.filter(
        id => id.toString() !== req.user.id
      );
    } else {
      reply.upvotes += 1;
      reply.upvotedBy.push(req.user.id);
    }
    
    await reply.save();
    
    res.json({ upvotes: reply.upvotes, hasUpvoted: !hasUpvoted });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   POST /api/replies/:id/reply
// @desc    Reply to a reply (nested reply)
// @access  Private
router.post('/:id/reply', protect, async (req, res) => {
  try {
    const { content } = req.body;
    const parentReply = await Reply.findById(req.params.id);
    
    if (!parentReply) {
      return res.status(404).json({ message: 'Parent reply not found' });
    }
    
    const reply = await Reply.create({
      content,
      author: req.user.id,
      authorName: req.user.name,
      topic: parentReply.topic,
      parentReply: req.params.id
    });
    
    parentReply.replies.push(reply._id);
    await parentReply.save();
    
    await Topic.findByIdAndUpdate(parentReply.topic, {
      $inc: { repliesCount: 1 }
    });
    
    await User.findByIdAndUpdate(req.user.id, {
      $inc: { repliesCount: 1 }
    });
    
    res.status(201).json({
      success: true,
      reply: {
        id: reply._id,
        content: reply.content,
        author: req.user.name,
        date: reply.createdAt.toISOString().split('T')[0],
        upvotes: 0,
        replies: []
      }
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;