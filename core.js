'use strict';

const SpecGrid = (() => {
  const maxCases = 1000;
  const maxFields = 6;
  const maxRules = 30;

  function parse(inputs) {
    if (inputs.length < 2 || inputs.length > maxFields) throw new Error('Use 2 to 6 parameters.');
    const names = new Set(['case id']);
    return inputs.map(({name, values}, index) => {
      name = name.trim();
      if (!name || name.length > 32) throw new Error('Give parameter ' + (index + 1) + ' a name of 1 to 32 characters.');
      if (names.has(name.toLowerCase())) throw new Error('Use unique names. Case ID is reserved.');
      names.add(name.toLowerCase());
      const options = values.split(',').map(value => value.trim());
      if (options.length > 20) throw new Error('Use up to 20 values for ' + name + '.');
      if (options.some(v => !v || v.length > 48)) throw new Error('Each value for ' + name + ' needs 1 to 48 characters.');
      if (new Set(options).size !== options.length) throw new Error('Remove the duplicate value in ' + name + '.');
      return { name, options };
    });
  }

  function checkRule(fields, pair, existing) {
    if (pair.length !== 2 || pair[0].index === pair[1].index) {
      throw new Error('Choose values from two different parameters.');
    }
    for (const {index, value} of pair) {
      if (!fields[index]?.options.includes(value)) {
        throw new Error('A rule refers to a missing value. Restore the value or remove the rule.');
      }
    }
    if (existing.some(rule => pair.every(p => rule.some(r => r.index === p.index && r.value === p.value)))) {
      throw new Error('This pair is already excluded.');
    }
    if (existing.length >= maxRules) throw new Error('Use up to 30 exclusions.');
  }

  function generate(fields, rules) {
    const total = fields.reduce((n, field) => n * field.options.length, 1);
    if (total > maxCases) throw new Error('Limit: 1,000 combinations before exclusions. Reduce the number of values.');
    rules.forEach((rule, i) => checkRule(fields, rule, rules.slice(0, i)));
    const cases = [];
    function visit(row) {
      if (row.length === fields.length) {
        if (!rules.some(pair => pair.every(p => row[p.index] === p.value))) cases.push(row);
        return;
      }
      for (const value of fields[row.length].options) visit([...row, value]);
    }
    visit([]);
    return { total, excluded: total - cases.length, cases };
  }

  function caseId(index) {
    return 'TC-' + String(index + 1).padStart(3, '0');
  }

  function quote(text) {
    const safe = /^[=+@-]/.test(text.trimStart()) ? "'" + text : text;
    return '"' + safe.replaceAll('"', '""') + '"';
  }

  function csv(fields, cases) {
    const header = ['Case ID', ...fields.map(f => f.name)];
    const rows = cases.map((row, i) => [caseId(i), ...row]);
    return [header, ...rows].map(row => row.map(quote).join(',')).join('\r\n') + '\r\n';
  }
  return { maxFields, parse, checkRule, generate, caseId, csv };
})();
if (typeof module !== 'undefined') module.exports = SpecGrid;
