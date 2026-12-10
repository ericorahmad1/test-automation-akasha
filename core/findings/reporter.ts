/**
 * Custom Playwright reporter → one findings report PER SITE:
 *   sites/<site>/reports/findings-report.html, findings-report.md, findings.json, screenshots/<ID>.png
 *
 * Collects the "finding" attachments that tests add via `findings.report()` and groups
 * occurrences with the same severity + category + title into one issue
 * (e.g. one console error on 120 pages = 1 issue with 120 occurrences).
 * Issue IDs use the site's prefix from sites/<site>/site.json (AKS-C-001, AKS-W-001…).
 *
 * Only sites that took part in the run are rewritten: running only `course` leaves the www report alone.
 *
 * Merge mode (FINDINGS_MERGE=1, or `--merge` with scripts/run-sites.mjs): keep the site's previous report
 * and replace only the tests that ran, e.g. `npm run test:www -- --merge --last-failed`.
 */
import type { FullResult, Reporter, TestCase, TestResult } from '@playwright/test/reporter';
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join, relative } from 'node:path';
import { isSiteKey, siteDir, SITES, type SiteKey } from '../config';
import { firstLine } from '../utils/text';
import type { Finding } from './findings';
import { FAILING_SEVERITIES } from './issues';
import { renderHtml, renderMarkdown, SEVERITY_ORDER, type IssueGroup, type ReportMeta } from './report-templates';

interface TestRun {
  status: 'passed' | 'failed' | 'skipped';
  site: string;
  key: string;
  findings: Finding[];
}

/**
 * "<project> › <describe> › <test>": the same string Findings stores in `testTitle`.
 * TestCase.titlePath() is ['', project, file, ...describes, test]; the file is left out.
 */
const testKey = (test: TestCase) => {
  const [, project, , ...rest] = test.titlePath();
  return [project, ...rest].join(' › ');
};

export default class FindingsReporter implements Reporter {
  /** Keyed by test id: with retries only the LAST attempt counts. */
  private runs = new Map<string, TestRun>();
  private started = new Date();

  onTestEnd(test: TestCase, result: TestResult) {
    const key = testKey(test);
    const findings = result.attachments
      .filter((a) => a.name === 'finding' && a.body)
      .map((a) => JSON.parse(a.body!.toString()) as Finding);

    // A test that crashed / timed out without recording a finding is still reported.
    if (findings.length === 0 && (result.status === 'failed' || result.status === 'timedOut')) {
      findings.push(testErrorFinding(test, key, result));
    }
    const status = result.status === 'passed' || result.status === 'skipped' ? result.status : 'failed';
    this.runs.set(test.id, { status, site: test.parent.project()?.name ?? '', key, findings });
  }

  onEnd(result: FullResult) {
    if (this.runs.size === 0) return; // e.g. `playwright test --list`: keep the previous reports
    const runs = [...this.runs.values()];
    for (const site of new Set(runs.map((r) => r.site))) {
      if (!isSiteKey(site)) continue;
      this.writeSiteReport(site, runs.filter((r) => r.site === site), result);
    }
  }

  private writeSiteReport(site: SiteKey, runs: TestRun[], result: FullResult) {
    const out = siteDir(site, 'reports');
    const jsonFile = join(out, 'findings.json');
    mkdirSync(out, { recursive: true });

    let findings = runs.flatMap((r) => r.findings);
    let startedAt = this.started.toISOString();
    const tests = {
      total: runs.length,
      passed: runs.filter((r) => r.status === 'passed').length,
      failed: runs.filter((r) => r.status === 'failed').length,
      skipped: runs.filter((r) => r.status === 'skipped').length,
    };
    const screenshots = new Map<Finding, Buffer>();

    if (process.env.FINDINGS_MERGE === '1' && existsSync(jsonFile)) {
      const previous = JSON.parse(readFileSync(jsonFile, 'utf8')) as { meta: ReportMeta; issues: { items: Finding[] }[] };
      const rerun = new Set(runs.map((r) => r.key));
      const kept = previous.issues.flatMap((i) => i.items).filter((f) => !rerun.has(f.testTitle ?? ''));
      for (const f of kept) {
        if (f.screenshot && existsSync(join(out, f.screenshot))) screenshots.set(f, readFileSync(join(out, f.screenshot)));
        delete f.screenshot;
      }
      findings = [...kept, ...findings];
      startedAt = previous.meta.startedAt;
      // A test fails exactly when it has a Critical/High/Medium finding, so the merged counts follow from the findings.
      const failed = new Set(findings.filter((f) => FAILING_SEVERITIES.includes(f.severity)).map((f) => f.testTitle));
      tests.total = previous.meta.tests.total;
      tests.skipped = previous.meta.tests.skipped;
      tests.failed = failed.size;
      tests.passed = tests.total - tests.failed - tests.skipped;
    }
    for (const f of findings) {
      if (!screenshots.has(f) && f.screenshot && existsSync(f.screenshot)) screenshots.set(f, readFileSync(f.screenshot));
    }

    const groups = groupFindings(findings, SITES[site].issuePrefix);
    writeScreenshots(join(out, 'screenshots'), groups, screenshots);

    const meta: ReportMeta = {
      site,
      siteLabel: SITES[site].label,
      generatedAt: new Date().toISOString(),
      startedAt,
      status: result.status,
      durationMin: Math.round((Date.now() - new Date(startedAt).getTime()) / 600) / 100,
      tests,
    };
    writeFileSync(jsonFile, JSON.stringify({ meta, issues: groups.map((g) => ({ ...g, sites: [...g.sites] })) }, null, 2));
    writeFileSync(join(out, 'findings-report.md'), renderMarkdown(groups, meta));
    writeFileSync(join(out, 'findings-report.html'), renderHtml(groups, meta));
    const html = relative(process.cwd(), join(out, 'findings-report.html'));
    console.log(`\n📋 [${site}] Findings report: ${html}  (${groups.length} issues, ${findings.length} occurrences)`);
  }
}

/** Same severity + category + title = one issue. Sorted by severity, then by number of occurrences. */
function groupFindings(findings: Finding[], prefix: string): IssueGroup[] {
  const groups = new Map<string, IssueGroup>();
  for (const f of findings) {
    const key = `${f.severity}|${f.category}|${f.title}`;
    let group = groups.get(key);
    if (!group) {
      group = { id: '', severity: f.severity, category: f.category, title: f.title, sites: new Set(), items: [] };
      groups.set(key, group);
    }
    group.items.push(f);
    group.sites.add(f.site);
  }
  const sorted = [...groups.values()].sort(
    (a, b) => SEVERITY_ORDER.indexOf(a.severity) - SEVERITY_ORDER.indexOf(b.severity) || b.items.length - a.items.length,
  );
  sorted.forEach((g, i) => (g.id = `${prefix}-${String(i + 1).padStart(3, '0')}`));
  return sorted;
}

/** One screenshot per issue: sites/<site>/reports/screenshots/AKS-W-001.png */
function writeScreenshots(dir: string, groups: IssueGroup[], screenshots: Map<Finding, Buffer>) {
  if (existsSync(dir)) rmSync(dir, { recursive: true });
  mkdirSync(dir, { recursive: true });
  for (const g of groups) {
    const withShot = g.items.find((f) => screenshots.has(f));
    g.items.forEach((f) => delete f.screenshot);
    if (withShot) {
      writeFileSync(join(dir, `${g.id}.png`), screenshots.get(withShot)!);
      withShot.screenshot = `screenshots/${g.id}.png`;
    }
  }
}

function testErrorFinding(test: TestCase, key: string, result: TestResult): Finding {
  const project = test.parent.project();
  const baseURL = project?.use.baseURL ?? '';
  return {
    severity: 'Medium',
    category: 'Test error',
    title: 'Test could not complete (timeout / unexpected error)',
    site: project?.name ?? '',
    pageUrl: test.title.startsWith('/') && baseURL ? new URL(test.title, baseURL).href : baseURL || test.title,
    expected: 'Test completes',
    actual: firstLine(result.error?.message ?? result.status),
    testTitle: key,
    recommendation: 'Re-run this test; if it fails again, check the page manually.',
  };
}
