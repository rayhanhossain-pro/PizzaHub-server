import { betterAuth } from "better-auth";
import { mongodbAdapter } from "better-auth/adapters/mongodb";
import { MongoClient } from "mongodb";

declare const process: {
    env: Record<string, string | undefined>;
};

const client = new MongoClient(process.env.DATABASE_URL!);
const db = client.db();

export const auth = betterAuth({
    database: mongodbAdapter(db),

    baseURL: process.env.BETTER_AUTH_URL || "http://localhost:5000",

    trustedOrigins: [
        "http://localhost:3000",
    ],

    emailAndPassword: {
        enabled: true,
    },
});