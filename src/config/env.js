const dotenv = require("dotenv");
dotenv.config();

const requiredInProduction = ["MONGODB_URI", "BETTER_AUTH_SECRET", "BETTER_AUTH_URL"];
for (const key of requiredInProduction) {
  if (process.env.NODE_ENV === "production" && !process.env[key]) {
    throw new Error(`Missing required environment variable: ${key}`);
  }
}

module.exports = {
  port: Number(process.env.PORT || 5000),
  clientUrl: process.env.CLIENT_URL || "http://localhost:3000",
  serverUrl: process.env.SERVER_URL || `http://localhost:${process.env.PORT || 5000}`,
  mongoUri: process.env.MONGODB_URI,
  mongoDb: process.env.MONGODB_DB || "pizzahub"
};
