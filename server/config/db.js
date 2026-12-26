const dns = require('dns');
const mongoose = require('mongoose');

const connectDB = async () => {
  const mongoUri = process.env.MONGO_URI;

  if (!mongoUri) {
    console.error('Error: MONGO_URI is not defined in environment variables.');
    process.exit(1);
  }

  try {
    const conn = await mongoose.connect(mongoUri);
    console.log(`MongoDB connected: ${conn.connection.host}`);
  } catch (error) {
    // Some local networks/DNS resolvers on Windows refuse mongodb+srv SRV lookups
    if (error.message && error.message.includes('querySrv')) {
      try {
        dns.setServers(['8.8.8.8', '1.1.1.1']);
        const conn = await mongoose.connect(mongoUri);
        console.log(`MongoDB connected (via public DNS fallback): ${conn.connection.host}`);
        return;
      } catch (retryError) {
        console.error(`MongoDB connection error: ${retryError.message}`);
        process.exit(1);
      }
    }

    console.error(`MongoDB connection error: ${error.message}`);
    process.exit(1);
  }
};

module.exports = connectDB;
