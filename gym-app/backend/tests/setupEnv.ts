process.env.SUPABASE_URL = "http://localhost";
process.env.SUPABASE_ANON_KEY = "anon";
process.env.DATABASE_PATH = ":memory:";
process.env.JWT_SECRET = require("node:crypto").randomBytes(48).toString("hex");
