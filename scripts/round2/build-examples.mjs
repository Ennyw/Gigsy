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

// What it's called -> the exact source it changes, and what to, as many times as it needs.
const CHANGES = {
  'pays-scripts': ['      expect owner.1st == 0\n', ''],
  'pays-the-poster': ['      expect head_list(owner.2nd) != creator\n', ''],
  'one-payment-for-two': ['      expect [_] = un_map_data(head_list(tail_list(tail_list(time))))\n', ''],
  'only-counts-coins': ['      expect [_] = un_map_data(head_list(tail_list(tail_list(time))))\n', '      expect all_from_wallets(un_list_data(head_list(tx)), 0)\n'],
  'no-signature': ['    expect has(un_list_data(head_list(tail_list(time))), creator)\n', ''],
  'extra-fields': ['expect [winner] = action.2nd', 'let winner = head_list(action.2nd)'],
  'refund-with-extras': ['      expect redeemer == constr_data(1, [])\n', ''],
  'a-moment-early': ['un_i_data(start) > un_i_data(second(datum))', 'un_i_data(start) >= un_i_data(second(datum))'],
  // Takes the first coin from any script for the lock, multisig wallets included.
  'any-script-will-do': ['  if first(input) == own {', '  if un_constr_data(first(first(second(input)))).1st == 1 {'],
  'pays-with-strings': ['      has(\n        un_list_data(head_list(outputs)),\n        constr_data(0, [winner, value, no_datum, no_script]),\n      )', '      pays(un_list_data(head_list(outputs)), [winner, value])'],
  // Lets the instruction say what's attached to the payment, so a script can be paid with a datum's hash.
  'pays-with-a-note': ['if action.1st == 0 {', 'if action.2nd != [] {', 'expect [winner] = action.2nd', 'let winner = head_list(action.2nd)', '      expect owner.1st == 0\n', '      expect owner.1st == action.1st\n', 'let no_datum: Data = NoDatum', 'let no_datum: Data = constr_data(action.1st, tail_list(action.2nd))'],
  // Counts what's running another way.
  honest: ['expect [_] = un_map_data(head_list(tail_list(tail_list(time))))', 'expect [] = tail_list(un_map_data(head_list(tail_list(tail_list(time)))))'],
};
const COUNTS = `
fn all_from_wallets(inputs: List<Data>, seen: Int) -> Bool {
  when inputs is {
    [] -> seen == 1
    [input, ..others] -> all_from_wallets(others, seen + un_constr_data(first(first(second(input)))).1st)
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
  for (const [id, edits] of Object.entries(CHANGES)) {
    let changed = source.split('// Tests\n')[0];
    for (let i = 0; i < edits.length; i += 2) {
      if (source.split(edits[i]).length !== 2) throw new Error(`"${edits[i]}" should appear exactly once in escrow.ak`);
      changed = changed.replace(edits[i], edits[i + 1]);
    }
    fs.writeFileSync(path.join(dir, 'validators/escrow.ak'), id === 'only-counts-coins' ? changed + COUNTS 
      : id === 'pays-with-strings' ? changed.replace('      let no_datum: Data = NoDatum\n      let no_script: Data = None\n', '').replace('use cardano/transaction.{NoDatum}\n', '') + PAYS : changed);
    execFileSync(AIKEN, ['build'], { cwd: dir, stdio: 'pipe' });
    built[id] = JSON.parse(fs.readFileSync(path.join(dir, 'plutus.json'), 'utf8')).validators[0].compiledCode;
  }
} finally { fs.rmSync(dir, { recursive: true, force: true }); }

const json = `${JSON.stringify(built, null, 2)}\n`;
if (!process.argv.includes('--check')) fs.writeFileSync(OUT, json);
else if (fs.readFileSync(OUT, 'utf8') !== json) { console.error('scripts/round2/examples.json is out of date. Run node scripts/round2/build-examples.mjs'); process.exit(1); }
