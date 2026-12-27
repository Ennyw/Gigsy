// Builds the five faulty safes for /try-to-break-it: escrow.ak with one rule taken out of
// each. They only ever run on the practice chain in the page. Never lock ADA in one.
//
//   node scripts/build-faulty.mjs           rebuild src/bounty-contract/faulty.json
//   node scripts/build-faulty.mjs --check   fail if that file is out of date
//
// Needs the same `aiken` as the contract itself (see .github/workflows/ci.yml).
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const ROOT = path.resolve(import.meta.dirname, '..');
const PROJECT = path.join(ROOT, 'bounty/bounty');
const OUT = path.join(ROOT, 'src/bounty-contract/faulty.json');
const AIKEN = process.env.AIKEN ?? 'aiken';

// Rule id (as in RULES, src/utils/escrowLab.ts) -> the exact source it is made of.
const RULES = {
  one: 'script_inputs == 1',
  signed: 'list.has(tx.extra_signatories, creator)',
  self: 'winner.payment_credential != VerificationKey(creator)',
  paid: 'output.address == winner && assets.lovelace_of(output.value) >= locked',
  late: 'starts_after(tx.validity_range, deadline)',
};

const source = fs.readFileSync(path.join(PROJECT, 'validators/escrow.ak'), 'utf8').split('// Tests\n')[0];
const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'faulty-'));
const built = {};
try {
  for (const f of ['aiken.toml', 'aiken.lock']) fs.copyFileSync(path.join(PROJECT, f), path.join(dir, f));
  fs.mkdirSync(path.join(dir, 'validators'));
  // Reuse the standard library if the contract has been built already.
  const packages = path.join(PROJECT, 'build/packages');
  if (fs.existsSync(packages)) fs.cpSync(packages, path.join(dir, 'build/packages'), { recursive: true });
  for (const [id, code] of Object.entries(RULES)) {
    if (source.split(code).length !== 2) throw new Error(`"${code}" should appear exactly once in escrow.ak`);
    fs.writeFileSync(path.join(dir, 'validators/escrow.ak'), source.replace(code, 'True'));
    execFileSync(AIKEN, ['build'], { cwd: dir, stdio: 'pipe' });
    const { validators } = JSON.parse(fs.readFileSync(path.join(dir, 'plutus.json'), 'utf8'));
    built[id] = validators.find((v) => v.title === 'escrow.escrow.spend').compiledCode;
  }
} finally {
  fs.rmSync(dir, { recursive: true, force: true });
}

const text = `${JSON.stringify(built, null, 2)}\n`;
if (process.argv.includes('--check')) {
  if (fs.readFileSync(OUT, 'utf8') !== text) {
    console.error('src/bounty-contract/faulty.json is out of date: run node scripts/build-faulty.mjs');
    process.exit(1);
  }
  console.log('faulty.json matches escrow.ak');
} else {
  fs.writeFileSync(OUT, text);
  console.log(`wrote ${Object.keys(built).length} faulty safes`);
}
