import Database from "better-sqlite3";
import { drizzle } from "drizzle-orm/better-sqlite3";
import * as schema from "./schema";
import path from "path";
import fs from "fs";

let _db: ReturnType<typeof drizzle<typeof schema>> | null = null;

function getDbPath(): string {
  const url = process.env.DATABASE_URL || "./data/arcanum.db";
  if (url.startsWith("file:")) return url.replace("file:", "");
  return path.isAbsolute(url) ? url : path.join(process.cwd(), url);
}

export function getDb() {
  if (!_db) {
    const dbPath = getDbPath();
    const dir = path.dirname(dbPath);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    const sqlite = new Database(dbPath);
    sqlite.pragma("journal_mode = WAL");
    sqlite.pragma("foreign_keys = ON");
    _db = drizzle(sqlite, { schema });
  }
  return _db;
}

export function getRawSqlite(): Database.Database {
  getDb();
  const dbPath = getDbPath();
  return new Database(dbPath);
}

export { schema };
