require("dotenv").config();
const mongoose = require("mongoose");
const { User } = require("../src/models");
const readline = require("readline/promises");
const { stdin, stdout } = require("process");
const bcrypt = require("bcryptjs");

async function main() {
  if (!process.env.MONGODB_URI) throw new Error("Set MONGODB_URI in .env first.");
  const rl = readline.createInterface({ input: stdin, output: stdout });
  const name = await rl.question("Admin name: ");
  const email = (await rl.question("Admin email: ")).trim().toLowerCase();
  const password = await rl.question("Admin password (min 8 chars): ");
  rl.close();
  if (!name || !email || password.length < 8) throw new Error("Name, valid email and 8+ character password are required.");
  await mongoose.connect(process.env.MONGODB_URI, { dbName: process.env.MONGODB_DB || "pizzahub" });
  // Better Auth stores credential hashes in its account collection. Create a normal user first
  // through the Better Auth signup endpoint, then run this script to promote that existing account.
  const user = await User.findOne({ email });
  if (!user) throw new Error("No matching Better Auth user. Sign up with this email first, then run this script.");
  user.role = "admin";
  await user.save();
  console.log(`Admin role assigned to ${email}. Password remains managed by Better Auth.`);
  await mongoose.disconnect();
}
main().catch(async err => { console.error(err.message); try { await mongoose.disconnect(); } catch {} process.exit(1); });
