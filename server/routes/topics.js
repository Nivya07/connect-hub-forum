const express = require('express');
const router = express.Router();
const Topic = require('../models/Topic');
const Reply = require('../models/Reply');
const User = require('../models/User');
const { protect } = require('../middleware/auth');

// @route   GET /api/topics
// @desc    Get all topics
// @access  Public
router.get('/', async (req, res) => {
  try {
    const topics = await Topic.find()
      .sort({ createdAt: -1 })
      .populate('author', 'name');
    
    const formattedTopics = topics.map(topic => ({
      id: topic._id,
      title: topic.title,
      content: topic.content.substring(0, 200),
      author: topic.authorName,
      authorId: topic.author,
      upvotes: topic.upvotes,
      replies: topic.repliesCount,
      date: topic.createdAt.toISOString().split('T')[0]
    }));
    
    res.json(formattedTopics);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   POST /api/topics
// @desc    Create a new topic
// @access  Private
router.post('/', protect, async (req, res) => {
  try {
    const { title, content } = req.body;
    
    const topic = await Topic.create({
      title,
      content,
      author: req.user.id,
      authorName: req.user.name
    });
    
    await User.findByIdAndUpdate(req.user.id, {
      $inc: { topicsCount: 1 }
    });
    
    res.status(201).json({
      success: true,
      topic: {
        id: topic._id,
        title: topic.title,
        content: topic.content,
        author: req.user.name,
        upvotes: topic.upvotes,
        replies: 0,
        date: topic.createdAt.toISOString().split('T')[0]
      }
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/topics/:id
// @desc    Get single topic with nested replies
// @access  Public
router.get('/:id', async (req, res) => {
  try {
    const topic = await Topic.findById(req.params.id);
    
    if (!topic) {
      return res.status(404).json({ message: 'Topic not found' });
    }
    
    // Recursive function to get nested replies
    const getNestedReplies = async (parentId = null) => {
      const replies = await Reply.find({ 
        topic: req.params.id, 
        parentReply: parentId 
      }).sort({ createdAt: 1 });
      
      const repliesWithChildren = [];
      for (const reply of replies) {
        const children = await getNestedReplies(reply._id);
        repliesWithChildren.push({
          id: reply._id,
          content: reply.content,
          author: reply.authorName,
          date: reply.createdAt.toISOString().split('T')[0],
          upvotes: reply.upvotes,
          replies: children
        });
      }
      return repliesWithChildren;
    };
    
    const replies = await getNestedReplies();
    
    res.json({
      topic: {
        id: topic._id,
        title: topic.title,
        content: topic.content,
        author: topic.authorName,
        upvotes: topic.upvotes,
        date: topic.createdAt.toISOString().split('T')[0]
      },
      replies
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   PUT /api/topics/:id/upvote
// @desc    Upvote a topic
// @access  Private
router.put('/:id/upvote', protect, async (req, res) => {
  try {
    const topic = await Topic.findById(req.params.id);
    
    if (!topic) {
      return res.status(404).json({ message: 'Topic not found' });
    }
    
    const hasUpvoted = topic.upvotedBy.includes(req.user.id);
    
    if (hasUpvoted) {
      topic.upvotes -= 1;
      topic.upvotedBy = topic.upvotedBy.filter(
        id => id.toString() !== req.user.id
      );
    } else {
      topic.upvotes += 1;
      topic.upvotedBy.push(req.user.id);
    }
    
    await topic.save();
    
    res.json({ upvotes: topic.upvotes, hasUpvoted: !hasUpvoted });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   POST /api/topics/:id/reply
// @desc    Add reply to topic
// @access  Private
router.post('/:id/reply', protect, async (req, res) => {
  try {
    const { content, parentReplyId } = req.body;
    const topic = await Topic.findById(req.params.id);
    
    if (!topic) {
      return res.status(404).json({ message: 'Topic not found' });
    }
    
    const reply = await Reply.create({
      content,
      author: req.user.id,
      authorName: req.user.name,
      topic: req.params.id,
      parentReply: parentReplyId || null
    });
    
    topic.repliesCount += 1;
    await topic.save();
    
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