
// const { betterAuth } = require("better-auth");
// const { mongodbAdapter } = require("better-auth/adapters/mongodb");
const { MongoClient } = require("mongodb");

let mongoClient;
let authInstance;

async function createAuth() {
    if (authInstance) return authInstance;
    const [
        { betterAuth },
        { mongodbAdapter },
        { jwt },
    ] = await Promise.all([
        import("better-auth"),
        import("better-auth/adapters/mongodb"),
        import("better-auth/plugins"),
    ]);

    if (!process.env.MONGODB_URI) {
        throw new Error("MONGODB_URI is missing.");
    }

    if (!process.env.BETTER_AUTH_SECRET) {
        throw new Error("BETTER_AUTH_SECRET is missing.");
    }

    mongoClient = new MongoClient(process.env.MONGODB_URI);

    await mongoClient.connect();

    const database = mongoClient.db(
        process.env.MONGODB_DB || "pizzahub"
    );

    const googleEnabled =
        process.env.GOOGLE_CLIENT_ID &&
        process.env.GOOGLE_CLIENT_SECRET;

    authInstance = betterAuth({
        database: mongodbAdapter(database),

        secret: process.env.BETTER_AUTH_SECRET,

        baseURL:
            process.env.BETTER_AUTH_URL ||
            "http://localhost:5000",

        trustedOrigins: (
            process.env.CLIENT_URL ||
            "http://localhost:3000"
        )
            .split(",")
            .map(origin => origin.trim())
            .filter(Boolean),

        emailAndPassword: {
            enabled: true,
            minPasswordLength: 6,
        },

        ...(googleEnabled && {
            socialProviders: {
                google: {
                    clientId: process.env.GOOGLE_CLIENT_ID,
                    clientSecret: process.env.GOOGLE_CLIENT_SECRET,
                },
            },
        }),

        plugins: [
            jwt({
                jwt: {
                    issuer:
                        process.env.AUTH_JWT_ISSUER ||
                        process.env.BETTER_AUTH_URL,

                    audience:
                        process.env.AUTH_JWT_AUDIENCE ||
                        "pizzahub-api",
                },
            }),
        ],

        user: {
            additionalFields: {
                role: {
                    type: "string",
                    required: false,
                    defaultValue: "customer",
                    input: false,
                },

                isBlocked: {
                    type: "boolean",
                    required: false,
                    defaultValue: false,
                    input: false,
                },

                businessName: {
                    type: "string",
                    required: false,
                    input: false,
                },

                subscriptionPlan: {
                    type: "string",
                    required: false,
                    defaultValue: "free",
                    input: false,
                },

                subscriptionExpiresAt: {
                    type: "date",
                    required: false,
                    input: false,
                },
            },
        },
    });

    return authInstance;
}

module.exports = { createAuth };
