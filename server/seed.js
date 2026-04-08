const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
require('dotenv').config();

// Import models
const User = require('./models/User');
const Topic = require('./models/Topic');
const Reply = require('./models/Reply');

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/community_forum';

const sampleUsers = [
  { name: 'John Doe', email: 'john@example.com', password: 'password123' },
  { name: 'Jane Smith', email: 'jane@example.com', password: 'password123' },
  { name: 'Mike Johnson', email: 'mike@example.com', password: 'password123' },
  { name: 'Sarah Chen', email: 'sarah@example.com', password: 'password123' },
  { name: 'Alex Kumar', email: 'alex@example.com', password: 'password123' }
];

const sampleTopics = [
  {
    title: 'Best practices for React Hooks?',
    content: "I'm new to React Hooks. What are some best practices to follow? I've heard about useState and useEffect but want to know more about custom hooks and performance optimization. Also, when should I use useMemo and useCallback?",
    authorName: 'John Doe'
  },
  {
    title: 'How to implement JWT authentication in MERN?',
    content: "I need help setting up JWT authentication with React and Express. How do I store tokens securely? What's the best practice for token expiration?",
    authorName: 'Sarah Chen'
  },
  {
    title: 'MongoDB schema design for nested replies',
    content: "What's the best way to structure nested replies in MongoDB? Should I use embedded documents or references? I want to support unlimited nesting like Reddit.",
    authorName: 'Mike Johnson'
  },
  {
    title: 'Difference between useState and useReducer?',
    content: "When should I use useReducer instead of useState? Any real-world examples where useReducer is better? I'm building a form with multiple fields.",
    authorName: 'Jane Smith'
  },
  {
    title: 'How to optimize React app performance?',
    content: "My React app is slow. What are some optimization techniques? I've heard about React.memo, useCallback, and useMemo. How do I use them effectively?",
    authorName: 'Alex Kumar'
  },
  {
    title: 'Redux vs Context API - Which one to choose?',
    content: "For a medium-sized app, should I use Redux or Context API? What are the pros and cons of each? I need global state management for user auth and theme.",
    authorName: 'John Doe'
  }
];

const sampleReplies = [
  {
    content: "Great question! Always use the eslint-plugin-react-hooks. It helps catch mistakes like missing dependencies.",
    authorName: 'Jane Smith'
  },
  {
    content: "Also remember to keep hooks at the top level of your component. Never call hooks inside loops, conditions, or nested functions.",
    authorName: 'Mike Johnson'
  },
  {
    content: "Don't forget about custom hooks! They help you reuse logic across components. For example, you can create a useWindowSize hook.",
    authorName: 'Sarah Chen'
  },
  {
    content: "For JWT, store the token in localStorage or httpOnly cookies. localStorage is easier but more vulnerable to XSS.",
    authorName: 'Alex Kumar'
  },
  {
    content: "I recommend using httpOnly cookies for better security. They're not accessible via JavaScript.",
    authorName: 'John Doe'
  },
  {
    content: "For nested replies, I recommend using a reference approach with parentId. It's more scalable than embedded documents.",
    authorName: 'Jane Smith'
  },
  {
    content: "You can also use materialized paths for better query performance on deeply nested replies.",
    authorName: 'Mike Johnson'
  }
];

async function seedDatabase() {
  try {
    await mongoose.connect(MONGODB_URI);
    console.log('✅ Connected to MongoDB');

    // Clear existing data
    await User.deleteMany({});
    await Topic.deleteMany({});
    await Reply.deleteMany({});
    console.log('🗑️ Cleared existing data');

    // Create users
    const users = [];
    for (const userData of sampleUsers) {
      const salt = await bcrypt.genSalt(10);
      const hashedPassword = await bcrypt.hash(userData.password, salt);
      const user = await User.create({
        ...userData,
        password: hashedPassword
      });
      users.push(user);
      console.log(`✅ Created user: ${user.name}`);
    }

    // Create user map for easy lookup
    const userMap = {};
    users.forEach(user => {
      userMap[user.name] = user;
    });

    // Create topics
    const topics = [];
    for (const topicData of sampleTopics) {
      const author = userMap[topicData.authorName];
      const topic = await Topic.create({
        title: topicData.title,
        content: topicData.content,
        author: author._id,
        authorName: author.name,
        upvotes: Math.floor(Math.random() * 50) + 10
      });
      topics.push(topic);
      
      // Update user's topics count
      await User.findByIdAndUpdate(author._id, { $inc: { topicsCount: 1 } });
      console.log(`✅ Created topic: ${topic.title}`);
    }

    // Create replies (with nesting)
    for (let i = 0; i < topics.length; i++) {
      const topic = topics[i];
      
      // Add 2-3 top-level replies per topic
      const numReplies = Math.floor(Math.random() * 3) + 2;
      
      for (let j = 0; j < numReplies; j++) {
        const replyData = sampleReplies[(i + j) % sampleReplies.length];
        const author = userMap[replyData.authorName];
        
        const reply = await Reply.create({
          content: replyData.content,
          author: author._id,
          authorName: author.name,
          topic: topic._id,
          parentReply: null,
          upvotes: Math.floor(Math.random() * 20)
        });
        
        // Update topic's replies count
        await Topic.findByIdAndUpdate(topic._id, { $inc: { repliesCount: 1 } });
        
        // Add a nested reply to some replies
        if (j === 0) {
          const nestedAuthor = users[(i + 1) % users.length];
          const nestedReply = await Reply.create({
            content: `Thanks for the helpful response! This is a nested reply example showing how the threading works.`,
            author: nestedAuthor._id,
            authorName: nestedAuthor.name,
            topic: topic._id,
            parentReply: reply._id,
            upvotes: Math.floor(Math.random() * 10)
          });
          
          // Update topic's replies count for nested reply
          await Topic.findByIdAndUpdate(topic._id, { $inc: { repliesCount: 1 } });
          
          // Add the nested reply to parent's replies array
          reply.replies.push(nestedReply._id);
          await reply.save();
        }
        
        console.log(`✅ Created reply for topic: ${topic.title}`);
      }
    }

    console.log('\n🎉 Database seeding completed!');
    console.log(`📊 Summary:`);
    console.log(`   - ${users.length} users created`);
    console.log(`   - ${topics.length} topics created`);
    console.log(`   - Topics with replies`);
    
    process.exit(0);
  } catch (error) {
    console.error('❌ Error seeding database:', error);
    process.exit(1);
  }
}

seedDatabase();