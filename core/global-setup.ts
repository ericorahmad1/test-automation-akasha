/**
 * Global setup: refuse to start when another run is already active for the same site.
 * Two parallel runs of one site overwrite each other's sites/<site>/data, test-results and reports.
 * The two sites have separate locks, so `npm run test:course` and `npm run test:www` may run side by side.
 */
import type { FullConfig } from '@playwright/test';
import { existsSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { isSiteKey, siteDir } from './config';

function isAlive(pid: number) {
  try {
    process.kill(pid, 0);
    return true;
  } catch {
    return false;
  }
}

export default function globalSetup(config: FullConfig) {
  const locks = config.projects.map((p) => p.name).filter(isSiteKey).map((site) => siteDir(site, '.qa-run.lock'));
  for (const lock of locks) {
    if (!existsSync(lock)) continue;
    const pid = Number(readFileSync(lock, 'utf8'));
    if (pid && pid !== process.pid && isAlive(pid)) {
      throw new Error(`Another test run is already active (pid ${pid}). Wait for it to finish, or delete ${lock} if that process is gone.`);
    }
  }
  for (const lock of locks) writeFileSync(lock, String(process.pid));
  return () => locks.forEach((lock) => rmSync(lock, { force: true }));
}
