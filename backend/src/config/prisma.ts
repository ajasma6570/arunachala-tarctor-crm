import { PrismaClient } from "../../generated/prisma";
import { Pool } from "pg";
import { PrismaPg } from "@prisma/adapter-pg";
import "dotenv/config";

const pool = new Pool({
    connectionString: process.env.DATABASE_URL,
});

const adapter = new PrismaPg(pool);

const prisma = new PrismaClient({
    adapter,
});

export const connectToDatabase = async () => {
    try {
        await prisma.$connect();
        console.log("✅ Database connection established successfully.");
    } catch (error) {
        console.error("❌ Failed to connect to the database:", error);
    }
};

export default prisma;

