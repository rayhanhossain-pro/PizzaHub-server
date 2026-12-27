
const { User } = require("../models");

let jwks;
let joseModule;

async function getJose() {
    if (!joseModule) {
        joseModule = import("jose");
    }

    return joseModule;
}

function getJwks(createRemoteJWKSet) {
    if (!process.env.AUTH_JWKS_URL) {
        throw new Error("AUTH_JWKS_URL is not configured.");
    }

    if (!jwks) {
        jwks = createRemoteJWKSet(
            new URL(process.env.AUTH_JWKS_URL)
        );
    }

    return jwks;
}

async function verifyToken(req, res, next) {
    try {
        const { createRemoteJWKSet, jwtVerify } = await getJose();

        const header = req.headers.authorization || "";
        const token = header.startsWith("Bearer ")
            ? header.slice(7)
            : null;

        if (!token) {
            return res.status(401).json({
                success: false,
                message: "Bearer token required.",
            });
        }

        const options = {};

        if (process.env.AUTH_JWT_ISSUER) {
            options.issuer = process.env.AUTH_JWT_ISSUER;
        }

        if (process.env.AUTH_JWT_AUDIENCE) {
            options.audience = process.env.AUTH_JWT_AUDIENCE;
        }

        const { payload } = await jwtVerify(
            token,
            getJwks(createRemoteJWKSet),
            options
        );

        const userId = payload.sub || payload.userId;

        if (!userId) {
            return res.status(401).json({
                success: false,
                message: "Token has no user subject.",
            });
        }

        const user = await User.findById(userId).lean();

        if (!user) {
            return res.status(401).json({
                success: false,
                message: "User account not found.",
            });
        }

        if (user.isBlocked) {
            return res.status(403).json({
                success: false,
                message: "This account is blocked.",
            });
        }

        req.user = {
            id: String(user._id),
            email: user.email,
            name: user.name,
            role: user.role,
        };

        req.authPayload = payload;

        next();
    } catch (error) {
        console.error("Token verification error:", error);

        return res.status(401).json({
            success: false,
            message: "Invalid or expired access token.",
        });
    }
}

module.exports = verifyToken;
