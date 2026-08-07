import { Redis } from "ioredis";

// ── Redis is currently DISABLED ───────────────────────────────────────────────
// Job sync runs directly (no queue) when Redis is disabled.
// To enable Redis in the future:
//   1. Set REDIS_ENABLED=true in .env
//   2. Set REDIS_HOST, REDIS_PORT, REDIS_PASSWORD in .env
//   3. Restart the backend server
// ─────────────────────────────────────────────────────────────────────────────

let redisClient: Redis | null = null;
let redisAvailable = false;

const createRedisClient = (): Redis | null => {
  const enabled = process.env.REDIS_ENABLED === "true";
  if (!enabled) {
    console.log("ℹ️  Redis disabled (REDIS_ENABLED != true) — sync will run directly");
    return null;
  }

  try {
    const client = new Redis({
      host:                 process.env.REDIS_HOST     ?? "127.0.0.1",
      port:                 parseInt(process.env.REDIS_PORT ?? "6379", 10),
      password:             process.env.REDIS_PASSWORD || undefined,
      maxRetriesPerRequest: null,
      enableReadyCheck:     false,
      lazyConnect:          true,
      retryStrategy: (times: number) => {
        if (times > 3) return null; // stop retrying after 3 attempts
        return Math.min(times * 500, 2000);
      },
    });

    client.on("connect", () => {
      redisAvailable = true;
      console.log("✅ Redis connected");
    });
    client.on("error", () => {
      redisAvailable = false;
      console.log("⚠️  Redis connection error — falling back to direct sync");
    });
    client.on("close", () => {
      redisAvailable = false;
    });

    return client;
  } catch {
    console.warn("⚠️  Redis unavailable — job sync will run without queue.");
    return null;
  }
};

export const getRedisClient = (): Redis | null => {
  if (!redisClient) redisClient = createRedisClient();
  return redisClient;
};

export const isRedisAvailable = (): boolean => redisAvailable;
