const test = require('node:test');
const assert = require('node:assert/strict');
const { parse, generate, csv, caseId } = require('./core.js');
const input = (name, values) => ({name, values});
const demo = parse([
  input('Browser', 'Chrome, Safari, Firefox'),
  input('Locale', 'EN-US, DE-DE, JA-JP'),
  input('Payment', 'Card, Express')
]);
const item = (index, value) => ({ index, value });
const rule = [item(0,'Firefox'), item(2,'Express')];
const names = count => Array.from({length: count}, (_, i) => String(i)).join(',');

test('demo skips three invalid combinations', () => {
  const d = generate(demo, [rule]);
  assert.equal(d.total, 18);
  assert.equal(d.excluded, 3);
  assert.equal(d.cases.length, 15);
  assert.ok(d.cases.every(row => row[0] !== 'Firefox' || row[2] !== 'Express'));
});
test('input order determines combinations', () => {
  const d = generate(demo, []);
  assert.deepEqual(d.cases[0], ['Chrome', 'EN-US', 'Card']);
  assert.deepEqual(d.cases[1], ['Chrome', 'EN-US', 'Express']);
  assert.deepEqual(d.cases.at(-1), ['Firefox', 'JA-JP', 'Express']);
});
test('overlapping exclusions only remove a row once', () => {
  const extra = [item(0,'Firefox'),item(1,'DE-DE')];
  assert.equal(generate(demo, [rule, extra]).excluded, 4);
});
test('reversed exclusions are duplicates', () => {
  assert.throws(() => generate(demo, [rule, [...rule].reverse()]), /already/);
});
test('invalid rules do not silently change the matrix', () => {
  assert.throws(() => generate(demo, [[item(0,'Edge'),item(1,'EN-US')]]), /missing/);
  assert.throws(() => generate(demo, [[item(0,'Firefox'),item(0,'Safari')]]), /different/);
});
test('all combinations may be excluded', () => {
  const f = parse([input('Browser','Firefox'),input('Payment','Express')]);
  const d = generate(f, [[item(0,'Firefox'),item(1,'Express')]]);
  assert.equal(d.cases.length, 0);
});
test('accepts 1000 cases and rejects excess before exclusions', () => {
  const fields = [input('A',names(10)),input('B',names(10)),input('C',names(10))];
  assert.equal(generate(parse(fields), []).cases.length, 1000);
  fields[2].values = names(11);
  assert.throws(() => generate(parse(fields), [[item(0,'0'),item(1,'0')]]), /1,000/);
});
test('rejects empty or repeated values and oversized lists', () => {
  for (const value of ['', 'a,,b', 'a, a', 'a'.repeat(49), names(21)]) {
    assert.throws(() => parse([input('A',value),input('B','x')]));
  }
});
test('case-insensitive parameter names cannot collide with headings', () => {
  for (const name of ['', 'case ID', 'language']) {
    assert.throws(() => parse([input('Language','a'),input(name,'x')]));
  }
});
test('requires two to six parameters', () => {
  assert.throws(() => parse([input('a','1')]));
  assert.throws(() => parse(Array.from('abcdefg', c => input(c,'1'))));
});
test('CSV quotes headers, doubles quotes and neutralizes formula prefixes', () => {
  const f = parse([input('A,B','"test"'),input('+B','=1+1')]);
  assert.equal(csv(f, generate(f, []).cases), '"Case ID","A,B","\'+B"\r\n"TC-001","""test""","\'=1+1"\r\n');
});
test('case IDs remain distinct at four digits', () => {
  assert.equal(caseId(0),'TC-001');
  assert.equal(caseId(999),'TC-1000');
});
