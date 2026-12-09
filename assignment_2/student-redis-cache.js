import "dotenv/config";
import { Pool } from "pg"
import { createClient } from "redis"

// PostgreSQL connection
const pool = new Pool({ connectionString: process.env.DATABASE_URL });

// Redis connection
const redis = createClient({ url: process.env.REDIS_URL });

redis.on("error", (error) => { console.error("Redis Error:", error) });

// Get student using Cache-Aside pattern
async function getStudent(studentId) {

    // Create a unique Redis key
    const cacheKey = `student:${studentId}`;

    // Check Redis first
    const cachedStudent = await redis.get(cacheKey);

    if (cachedStudent) {
        console.log("Cache HIT: Retrieved from Redis");
        return JSON.parse(cachedStudent);
    }

    console.log("Cache MISS: Fetching from PostgreSQL");

    // If not cached, fetch from PostgreSQL
    const result = await pool.query(
        `SELECT student_id, name, department, marks
         FROM student
         WHERE student_id = $1`,
        [studentId]
    );

    const student = result.rows[0];
    if (!student) {
        return null;
    }

    // Store the student record in Redis
    // EX: 60 means expiry after 60 seconds
    await redis.set(cacheKey, JSON.stringify(student), { EX: 60 });
    console.log("Student cached in Redis for 60 seconds");
    return student;
}

async function main() {
    try {
        await redis.connect();

        // First request: PostgreSQL lookup, then Redis cache
        const student1 = await getStudent(7);
        console.log("Student:", student1);

        // Second request: Redis cache hit
        const student2 = await getStudent(7);
        console.log("Student:", student2);

        // Check remaining expiry time
        const ttl = await redis.ttl("student:7");

        console.log("Remaining TTL:", ttl, "seconds");

    } finally {
        if (redis.isOpen) {
            await redis.quit();
        }

        await pool.end();
    }
}

main().catch(console.error);
