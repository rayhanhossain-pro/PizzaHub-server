const mongoose = require("mongoose");

async function connectDatabase() {
  if (!process.env.MONGODB_URI) throw new Error("MONGODB_URI is not configured.");
  await mongoose.connect(process.env.MONGODB_URI, {
    dbName: process.env.MONGODB_DB || "pizzahub"
  });
  console.log("MongoDB connected");
}
module.exports = connectDatabase;
