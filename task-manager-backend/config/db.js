const mongoose = require('mongoose');

const MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/taskmanager';

const connectDB = async () => {
  try {
    // Use default options — newer mongoose versions no longer accept
    // useNewUrlParser/useUnifiedTopology here.
    await mongoose.connect(MONGO_URI);
    console.log('DB Connected');
    return true;
  } catch (err) {
    console.error('DB connection error:', err.message || err);
    console.error('Continuing without DB connection — server will start but DB operations will fail.');
    // Do NOT exit the process so the server can run for demo purposes.
    // In production, you may want to process.exit(1) here instead.
    return false;
  }
};

module.exports = connectDB;
