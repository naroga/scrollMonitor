#!/usr/bin/env node
/* eslint-disable no-console */
/**
 * Lint baseline for ESLint.
 *
 * Usage:
 *   node scripts/lint-baseline.cjs --generate   # snapshot current violations to .lint-baseline.json
 *   node scripts/lint-baseline.cjs              # run check; fail if any (file, rule) count increased
 *
 * The baseline stores per-file, per-rule violation counts (not line numbers, so the
 * snapshot is stable across whitespace/line shifts). Regenerate explicitly when
 * legacy debt is paid down or knowingly increased — the diff in .lint-baseline.json
 * is the review signal.
 */

const { spawnSync } = require('node:child_process');
const fs = require('node:fs');
const path = require('node:path');

const REPO_ROOT = path.resolve(__dirname, '..');
const BASELINE_FILE = path.join(REPO_ROOT, '.lint-baseline.json');
const LINT_TARGETS = ['src', 'index.js', 'test'];

function runEslint() {
    const result = spawnSync(
        'npx',
        ['--no-install', 'eslint', '--format', 'json', '--no-error-on-unmatched-pattern', ...LINT_TARGETS],
        { cwd: REPO_ROOT, encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 }
    );
    if (result.error) {
        console.error('Failed to invoke eslint:', result.error.message);
        process.exit(2);
    }
    // ESLint exits 1 when violations exist — that is expected here. We rely on JSON output.
    const stdout = result.stdout || '';
    if (!stdout.trim()) {
        console.error('eslint produced no JSON output. stderr:\n' + (result.stderr || ''));
        process.exit(2);
    }
    try {
        return JSON.parse(stdout);
    } catch (e) {
        console.error('Failed to parse eslint JSON output:', e.message);
        console.error(stdout.slice(0, 2000));
        process.exit(2);
    }
}

function collapse(results) {
    // -> { "<relative file path>": { "<ruleId>": <count> } }
    const out = {};
    for (const file of results) {
        const rel = path.relative(REPO_ROOT, file.filePath).split(path.sep).join('/');
        if (!file.messages || file.messages.length === 0) continue;
        for (const msg of file.messages) {
            const rule = msg.ruleId || '__parse_error__';
            out[rel] = out[rel] || {};
            out[rel][rule] = (out[rel][rule] || 0) + 1;
        }
    }
    // sort for stable diffs
    const sorted = {};
    for (const file of Object.keys(out).sort()) {
        const rules = out[file];
        const sortedRules = {};
        for (const rule of Object.keys(rules).sort()) {
            sortedRules[rule] = rules[rule];
        }
        sorted[file] = sortedRules;
    }
    return sorted;
}

function loadBaseline() {
    if (!fs.existsSync(BASELINE_FILE)) return {};
    try {
        return JSON.parse(fs.readFileSync(BASELINE_FILE, 'utf8'));
    } catch (e) {
        console.error('Failed to parse', BASELINE_FILE, '-', e.message);
        process.exit(2);
    }
}

function generate() {
    const current = collapse(runEslint());
    fs.writeFileSync(BASELINE_FILE, JSON.stringify(current, null, 2) + '\n');
    const fileCount = Object.keys(current).length;
    const totalViolations = Object.values(current).reduce(
        (acc, rules) => acc + Object.values(rules).reduce((a, b) => a + b, 0),
        0
    );
    console.log(`Wrote ${BASELINE_FILE}`);
    console.log(`Snapshot: ${fileCount} file(s), ${totalViolations} violation(s).`);
}

function check() {
    const baseline = loadBaseline();
    const current = collapse(runEslint());
    const regressions = [];

    for (const file of Object.keys(current)) {
        const curRules = current[file];
        const baseRules = baseline[file] || {};
        for (const rule of Object.keys(curRules)) {
            const cur = curRules[rule];
            const base = baseRules[rule] || 0;
            if (cur > base) {
                regressions.push({ file, rule, baseline: base, current: cur });
            }
        }
    }

    if (regressions.length > 0) {
        console.error('\nLint regressions vs baseline:');
        for (const r of regressions) {
            console.error(`  ${r.file}  rule=${r.rule}  baseline=${r.baseline}  current=${r.current}`);
        }
        console.error(
            '\nFix the new violations, or regenerate the baseline with `npm run lint:baseline` if intentional.'
        );
        process.exit(1);
    }

    // Optional: surface paid-down debt so devs can refresh the baseline.
    const improvements = [];
    for (const file of Object.keys(baseline)) {
        const baseRules = baseline[file];
        const curRules = current[file] || {};
        for (const rule of Object.keys(baseRules)) {
            const base = baseRules[rule];
            const cur = curRules[rule] || 0;
            if (cur < base) improvements.push({ file, rule, baseline: base, current: cur });
        }
    }
    if (improvements.length > 0) {
        console.log('Lint improvements detected (consider regenerating the baseline):');
        for (const r of improvements) {
            console.log(`  ${r.file}  rule=${r.rule}  baseline=${r.baseline}  current=${r.current}`);
        }
    }
    console.log('Lint check passed: no new violations vs baseline.');
}

const mode = process.argv.includes('--generate') ? 'generate' : 'check';
if (mode === 'generate') generate();
else check();
