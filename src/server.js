const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const morgan = require("morgan");
const { toNodeHandler } = require("better-auth/node");
const { createAuth } = require("./config/auth");
const connectDatabase = require("./config/db");
const routes = require("./routes");
const { notFound, errorHandler } = require("./middleware/errorHandler");
const { port, clientUrl } = require("./config/env");

const app = express();
app.use(helmet());
app.use(cors({
  origin: (process.env.CLIENT_URL || clientUrl).split(",").map(x => x.trim()),
  credentials: true
}));
app.use(morgan("dev"));

// Stripe requires the unparsed request body for signature verification.
app.post("/api/payments/webhook", express.raw({ type: "application/json" }), require("./utils/asyncHandler")(require("./controllers/payment.controller").webhook));

// Better Auth endpoints (email/password, Google OAuth, sessions and JWT plugin).
app.all("/api/auth/*", async (req, res) => {
  try {
    const auth = await createAuth();
    return toNodeHandler(auth)(req, res);
  } catch (error) {
    console.error("Better Auth error:", error);
    return res.status(500).json({ message: "Authentication service unavailable." });
  }
});

app.use(express.json({ limit: "1mb" }));
app.use(express.urlencoded({ extended: true }));
app.use("/api", routes);
app.use(notFound);
app.use(errorHandler);

let started = false;
async function start() {
  if (started) return;
  await connectDatabase();
  if (process.env.VERCEL) { started = true; return; }
  app.listen(port, () => console.log(`PizzaHub server listening on port ${port}`));
  started = true;
}
if (!process.env.VERCEL) start().catch(err => { console.error(err); process.exit(1); });
module.exports = app;
