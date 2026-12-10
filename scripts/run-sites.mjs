/**
 * Runs the tests ONE SITE AT A TIME, so every site gets its own Playwright HTML report,
 * test-results and findings report under sites/<site>/. A failing site does not stop the next one.
 *
 *   node scripts/run-sites.mjs course www                  # both (what `npm test` does)
 *   node scripts/run-sites.mjs www --grep @checkout        # anything else is passed to `playwright test`
 *   node scripts/run-sites.mjs www --merge --last-failed   # re-run failures, merge into the existing report
 *   node scripts/run-sites.mjs course --no-discover        # reuse sites/course/data/urls.json as is
 *
 * Through npm, put extra arguments after `--`:  npm run test:www -- --grep "product 80-hour"
 */
import { spawnSync } from 'node:child_process';
import { existsSync, readdirSync } from 'node:fs';
import { createRequire } from 'node:module';

const ALL = readdirSync('sites', { withFileTypes: true }).filter((d) => d.isDirectory() && existsSync(`sites/${d.name}/site.json`)).map((d) => d.name);
const args = process.argv.slice(2);
const sites = args.filter((a) => ALL.includes(a));
const discover = !args.includes('--no-discover');
const merge = args.includes('--merge');
const pwArgs = args.filter((a) => !ALL.includes(a) && a !== '--no-discover' && a !== '--merge');
if (sites.length === 0) {
  console.error(`Name at least one site: ${ALL.join(', ')}`);
  process.exit(1);
}

const playwrightCli = createRequire(import.meta.url).resolve('@playwright/test/cli');
const results = [];
for (const site of sites) {
  console.log(`\n━━━━━━━━━━━━ ${site} ━━━━━━━━━━━━`);
  const env = { ...process.env, SITE: site, ...(merge ? { FINDINGS_MERGE: '1' } : {}) };
  if (discover) {
    const d = spawnSync(process.execPath, ['scripts/discover-urls.mjs', site], { stdio: 'inherit', env });
    if (d.status !== 0) {
      results.push({ site, code: d.status ?? 1, note: 'discover failed: tests not run' });
      continue;
    }
  }
  const t = spawnSync(process.execPath, [playwrightCli, 'test', ...pwArgs], { stdio: 'inherit', env });
  results.push({ site, code: t.status ?? 1 });
}

console.log('\nSummary');
for (const r of results) {
  const state = r.code === 0 ? 'passed' : r.note ?? 'failed (see findings report)';
  console.log(`  ${r.site.padEnd(8)} ${state.padEnd(30)} sites/${r.site}/reports/findings-report.html`);
}
process.exit(results.some((r) => r.code !== 0) ? 1 : 0);
