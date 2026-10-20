/**
 * Validates and exposes typed environment variables for the SUMMATION platform.
 * Ensures critical secrets are present before execution in production.
 */

export const env = {
  get NODE_ENV(): string {
    return process.env.NODE_ENV || "development";
  },
  get IS_PRODUCTION(): boolean {
    return process.env.NODE_ENV === "production";
  },
  get DATABASE_URL(): string {
    const databaseUrl = process.env.DATABASE_URL;
    if (this.IS_PRODUCTION && !databaseUrl) {
      throw new Error("DATABASE_URL must be set to a MongoDB connection string in production.");
    }
    return databaseUrl || "mongodb://127.0.0.1:27017/summation";
  },
  get APP_URL(): string {
    return process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
  },
  get GOOGLE_CLIENT_ID(): string {
    return process.env.GOOGLE_CLIENT_ID || "";
  },
  get GOOGLE_CLIENT_SECRET(): string {
    return process.env.GOOGLE_CLIENT_SECRET || "";
  },
  get JWT_SECRET(): string {
    const secret = process.env.JWT_SECRET;
    if (this.IS_PRODUCTION && (!secret || secret.length < 32 || secret.includes("fallback"))) {
      throw new Error(
        "CRITICAL SECURITY ALERT: In production, JWT_SECRET must be set to a secure, randomly generated secret (minimum 32 characters)."
      );
    }
    return secret || "summation-development-fallback-key-32-characters-minimum-for-security";
  },
};
