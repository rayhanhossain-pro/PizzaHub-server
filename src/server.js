
require("dotenv").config();

const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const morgan = require("morgan");

// const { toNodeHandler } = require("better-auth/node");
const { createAuth } = require("./config/auth");
const connectDatabase = require("./config/db");
const routes = require("./routes");
const {
    notFound,
    errorHandler,
} = require("./middleware/errorHandler");

const { port, clientUrl } = require("./config/env");

const app = express();

// Security
app.use(helmet());

// CORS
const allowedOrigins = clientUrl
    .split(",")
    .map(origin => origin.trim())
    .filter(Boolean);

app.use(cors({
    origin: allowedOrigins,
    credentials: true,
}));

app.use(morgan("dev"));

// Stripe webhook must receive raw body
app.post(
    "/api/payments/webhook",
    express.raw({ type: "application/json" }),
    require("./utils/asyncHandler")(
        require("./controllers/payment.controller").webhook
    )
);

// Better Auth routes (Express 5)
app.all("/api/auth/*splat", async (req, res) => {
    try {
        const auth = await createAuth();

        // Load Better Auth Node integration using dynamic import
        const { toNodeHandler } = await import("better-auth/node");

        return toNodeHandler(auth)(req, res);

    } catch (error) {
        console.error("Better Auth error:", error);

        return res.status(500).json({
            message: "Authentication service unavailable.",
        });
    }
});

// Body parsers
app.use(express.json({ limit: "1mb" }));
app.use(express.urlencoded({ extended: true }));

// API routes
app.use("/api", routes);

// Error handling
app.use(notFound);
app.use(errorHandler);

// Start server
let started = false;

async function start() {
    if (started) return;

    await connectDatabase();

    if (process.env.VERCEL) {
        started = true;
        return;
    }

    app.listen(port, () => {
        console.log(`PizzaHub server listening on port ${port}`);
    });

    started = true;
}

if (!process.env.VERCEL) {
    start().catch(error => {
        console.error("Server startup failed:", error);
        process.exit(1);
    });
}

module.exports = app;
