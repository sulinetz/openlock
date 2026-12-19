#!/usr/bin/env node
/**
 * OpenLock Local Match Uploader (100% Free & Open Source)
 *
 * Safely scans Steam's local HTTP cache (read-only) for Deadlock replay/metadata URLs
 * containing `match_id` and `metadata_salt` / `replay_salt`, and submits them to
 * deadlock-api.com so your matches appear in OpenLock within minutes — without paying
 * for a Steam friend bot.
 *
 * Usage:
 *   node scripts/uploader.mjs
 *   STEAM_PATH="D:\Steam" node scripts/uploader.mjs
 */

import fs from "fs";
import path from "path";
import os from "os";

const INGEST_ENDPOINT = "https://api.deadlock-api.com/v1/matches/salts";
const POLL_INTERVAL_MS = 60_000;
const submitted = new Set();

function findSteamCacheDir() {
  const candidates = [
    process.env.STEAM_PATH,
    "C:\\Program Files (x86)\\Steam",
    "C:\\Program Files\\Steam",
    path.join(os.homedir(), ".steam", "steam"),
    path.join(os.homedir(), ".local", "share", "Steam"),
    path.join(os.homedir(), "Library", "Application Support", "Steam"),
  ].filter(Boolean);

  for (const base of candidates) {
    const cacheDir = path.join(base, "appcache", "httpcache");
    if (fs.existsSync(cacheDir)) return cacheDir;
  }
  return null;
}

const SALT_REGEX =
  /replay(\d+)\.valve\.net\/1422450\/(\d+)_(\d+)\.(meta|dem)\.bz2/g;

function scanDir(dir, found = []) {
  let entries = [];
  try {
    entries = fs.readdirSync(dir, { withFileTypes: true });
  } catch {
    return found;
  }

  for (const entry of entries) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      scanDir(full, found);
    } else if (entry.isFile()) {
      try {
        const stat = fs.statSync(full);
        if (stat.size > 4 * 1024 * 1024) continue;
        const content = fs.readFileSync(full, "latin1");
        let match;
        while ((match = SALT_REGEX.exec(content)) !== null) {
          const clusterId = Number(match[1]);
          const matchId = Number(match[2]);
          const salt = Number(match[3]);
          const kind = match[4];
          const key = `${matchId}:${kind}:${salt}`;
          if (!submitted.has(key)) {
            found.push({ clusterId, matchId, salt, kind, key });
          }
        }
      } catch {
        // Ignore locked cache files
      }
    }
  }
  return found;
}

async function runOnce(cacheDir) {
  const found = scanDir(cacheDir);
  if (found.length === 0) return;

  const grouped = new Map();
  for (const item of found) {
    const cur = grouped.get(item.matchId) || {
      cluster_id: item.clusterId,
      match_id: item.matchId,
    };
    if (item.kind === "meta") cur.metadata_salt = item.salt;
    if (item.kind === "dem") cur.replay_salt = item.salt;
    grouped.set(item.matchId, cur);
  }

  const payload = Array.from(grouped.values());
  try {
    const res = await fetch(INGEST_ENDPOINT, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    if (res.ok) {
      for (const item of found) submitted.add(item.key);
      console.log(
        `[OpenLock] Submitted ${payload.length} fresh match(es) to deadlock-api.com`
      );
    } else {
      console.warn(`[OpenLock] Ingest returned HTTP ${res.status}`);
    }
  } catch (err) {
    console.warn(`[OpenLock] Network error: ${err.message}`);
  }
}

const cacheDir = findSteamCacheDir();
if (!cacheDir) {
  console.error(
    "[OpenLock] Could not find Steam httpcache directory. Set STEAM_PATH env var."
  );
  process.exit(1);
}

console.log(`[OpenLock] Watching Steam cache (read-only): ${cacheDir}`);
runOnce(cacheDir);
setInterval(() => runOnce(cacheDir), POLL_INTERVAL_MS);
