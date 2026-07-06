import { getRawSqlite } from "../src/lib/db/index";
import fs from "fs";
import path from "path";

function reset() {
  const url = process.env.DATABASE_URL || "./data/arcanum.db";
  const dbPath = url.startsWith("file:")
    ? url.replace("file:", "")
    : path.isAbsolute(url)
      ? url
      : path.join(process.cwd(), url);

  if (fs.existsSync(dbPath)) {
    fs.unlinkSync(dbPath);
    console.log(`Deleted ${dbPath}`);
  }

  const walPath = `${dbPath}-wal`;
  const shmPath = `${dbPath}-shm`;
  if (fs.existsSync(walPath)) fs.unlinkSync(walPath);
  if (fs.existsSync(shmPath)) fs.unlinkSync(shmPath);

  console.log("Database reset. Run db:migrate and db:seed to reinitialize.");
}

reset();
