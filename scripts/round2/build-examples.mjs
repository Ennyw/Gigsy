// Builds the contracts the tests try to fool Round 2's judge with: our own, with one check taken out
// of each, and an honest one that's a little cheaper. Never lock ADA in one.
//
//   node scripts/round2/build-examples.mjs           rebuild scripts/round2/examples.json
//   node scripts/round2/build-examples.mjs --check   fail if that file is out of date
//
// Needs the same `aiken` as the contract itself (see .github/workflows/ci.yml).
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const PROJECT = path.resolve(import.meta.dirname, '../../bounty/round-2'), OUT = path.join(import.meta.dirname, 'examples.json');
const AIKEN = process.env.AIKEN ?? 'aiken';

// What it's called -> the exact source it changes, and what to.
const CHANGES = {
  'pays-scripts': ['      expect owner.1st == 0\n', ''],
  'pays-the-poster': ['      expect head_list(owner.2nd) != creator\n', ''],
  'one-payment-for-two': ['    expect all_from_wallets(others)\n', ''],
  'no-signature': ['    expect has(un_list_data(head_list(tail_list(time))), creator)\n', ''],
  'extra-fields': ['expect [winner] = action.2nd', 'let winner = head_list(action.2nd)'],
  'refund-with-extras': ['      expect redeemer == constr_data(1, [])\n', ''],
  'a-moment-early': ['un_i_data(start) > un_i_data(second(datum))', 'un_i_data(start) >= un_i_data(second(datum))'],
  // Takes the first thing with a datum for the lock, whoever's it is.
  'any-datum-will-do': ['  if from_wallet(output) {\n    locked(others)', '  if un_constr_data(head_list(tail_list(tail_list(fields(output))))).1st == 0 {\n    locked(others)'],
  'pays-with-strings': ['      has(\n        un_list_data(head_list(outputs)),\n        constr_data(0, [winner, value, no_datum, no_script]),\n      )', '      pays(un_list_data(head_list(outputs)), [winner, value])'],
  // Checks for a second lock without a function of its own.
  honest: [/      expect all_from|    expect all_from_wallets\(others\)\n/, '    expect list_all(others)\n'],
};
const HONEST = `
fn list_all(inputs: List<Data>) -> Bool {
  when inputs is {
    [] -> True
    [input, ..others] ->
      if from_wallet(second(input)) {
        list_all(others)
      } else {
        fail
      }
  }
}
`;

const PAYS = `
fn pays(outputs: List<Data>, to: List<Data>) -> Bool {
  let output = fields(head_list(outputs))
  if head_list(output) == head_list(to) && head_list(tail_list(output)) == head_list(tail_list(to)) {
    True
  } else {
    pays(tail_list(outputs), to)
  }
}
`;
const source = fs.readFileSync(path.join(PROJECT, 'validators/escrow.ak'), 'utf8');
const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'round-2-')), built = {};
try {
  for (const f of ['aiken.toml', 'aiken.lock']) fs.copyFileSync(path.join(PROJECT, f), path.join(dir, f));
  fs.mkdirSync(path.join(dir, 'validators'));
  const packages = path.join(PROJECT, 'build/packages');
  if (fs.existsSync(packages)) fs.cpSync(packages, path.join(dir, 'build/packages'), { recursive: true });
  for (const [id, [from, to]] of Object.entries(CHANGES)) {
    if (source.split(from).length !== 2) throw new Error(`"${from}" should appear exactly once in escrow.ak`);
    const changed = source.split('// Tests\n')[0].replace(from, to);
    fs.writeFileSync(path.join(dir, 'validators/escrow.ak'), id === 'honest' ? changed.replace(/\nfn all_from_wallets[\s\S]*?\n}\n/, HONEST) 
      : id === 'pays-with-strings' ? changed.replace('      let no_datum: Data = NoDatum\n      let no_script: Data = None\n', '').replace('use cardano/transaction.{NoDatum}\n', '') + PAYS : changed);
    execFileSync(AIKEN, ['build'], { cwd: dir, stdio: 'pipe' });
    built[id] = JSON.parse(fs.readFileSync(path.join(dir, 'plutus.json'), 'utf8')).validators[0].compiledCode;
  }
} finally { fs.rmSync(dir, { recursive: true, force: true }); }

const json = `${JSON.stringify(built, null, 2)}\n`;
if (!process.argv.includes('--check')) fs.writeFileSync(OUT, json);
else if (fs.readFileSync(OUT, 'utf8') !== json) { console.error('scripts/round2/examples.json is out of date. Run node scripts/round2/build-examples.mjs'); process.exit(1); }
