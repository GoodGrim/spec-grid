'use strict';

const $ = id => document.getElementById(id);
const pageSize = 20;
let inputs, rules, fields, result, choices, page;

function node(tag, label, style) {
  const item = document.createElement(tag);
  item.textContent = label;
  if (style) item.className = style;
  return item;
}

function removeButton(label, style, action) {
  const button = node('button', '×', style);
  button.setAttribute('aria-label', label);
  button.title = label;
  button.onclick = action;
  return button;
}

function drawFields() {
  $('fields').replaceChildren();
  $('add').disabled = inputs.length >= SpecGrid.maxFields;
  inputs.forEach((item, index) => {
    const row = node('div', '', 'field');
    for (const key of ['name', 'values']) {
      const input = node('input', '', key);
      input.value = item[key];
      input.placeholder = key === 'name' ? 'Name' : 'Value A, Value B';
      input.setAttribute('aria-label', 'Parameter ' + (index + 1) + ' ' + key);
      input.maxLength = key === 'name' ? 32 : 1100;
      input.oninput = () => {
        item[key] = input.value;
        refresh();
      };
      row.append(input);
    }
    const remove = removeButton('Remove parameter ' + (index + 1) + ' and its rules', 'remove', () => {
      inputs.splice(index, 1);
      rules = rules.filter(pair => !pair.some(p => p.index === index));
      for (const pair of rules) for (const part of pair) if (part.index > index) part.index--;
      drawFields();
      refresh();
    });
    remove.disabled = inputs.length <= 2;
    row.append(remove);
    $('fields').append(row);
  });
}

function describe(part) {
  return (inputs[part.index].name.trim() || 'Unnamed') + ' / ' + part.value;
}

function drawRules() {
  $('rules').replaceChildren();
  rules.forEach((pair, index) => {
    const row = node('div', '', 'rule');
    const text = node('div', '');
    text.append(node('b', describe(pair[0])), node('span', ' + '), node('b', describe(pair[1])));
    row.append(text, removeButton('Remove exclusion ' + (index + 1), 'unpair', () => {
      rules.splice(index, 1);
      refresh();
    }));
    $('rules').append(row);
  });
}

function drawPage() {
  const head = $('matrix').tHead;
  const body = $('matrix').tBodies[0];
  head.replaceChildren();
  body.replaceChildren();
  const length = result?.cases.length || 0;
  $('scroll').hidden = !length;
  $('pages').hidden = length <= pageSize;
  if (!length) return;
  const header = head.insertRow();
  for (const label of ['Case ID', ...fields.map(f => f.name)]) header.append(node('th', label));
  const start = page * pageSize;
  result.cases.slice(start, start + pageSize).forEach((values, i) => {
    const row = body.insertRow();
    row.append(node('td', SpecGrid.caseId(start + i)));
    for (const value of values) row.append(node('td', value));
  });
  $('page').textContent = 'Page ' + (page + 1) + ' of ' + Math.ceil(length / pageSize);
  $('back').disabled = !page;
  $('next').disabled = start + pageSize >= length;
  $('scroll').scrollTop = 0;
}

function refresh() {
  page = 0;
  result = null;
  fields = [];
  $('error').textContent = '';
  $('ruleError').textContent = '';
  drawRules();
  try {
    fields = SpecGrid.parse(inputs);
    result = SpecGrid.generate(fields, rules);
    if (!result.cases.length) $('error').textContent = 'Every combination is excluded. Remove a rule or add more values.';
  } catch (e) {
    $('error').textContent = e.message;
  }
  choices = fields.flatMap((f, index) => f.options.map(value => ({ index, value })));
  for (const id of ['left', 'right']) {
    const select = $(id);
    select.replaceChildren(...choices.map((part, i) => new Option(describe(part), i)));
    select.disabled = !fields.length;
  }
  if (fields.length) $('right').value = fields.at(0).options.length;
  $('total').textContent = result?.total ?? '—';
  $('excluded').textContent = result?.excluded ?? '—';
  $('valid').textContent = result?.cases.length ?? '—';
  $('status').textContent = result?.cases.length ? 'Ready' : 'Review inputs';
  $('download').disabled = !result?.cases.length;
  $('block').disabled = !result?.cases.length;
  drawPage();
}

function demo() {
  inputs = [
    { name: 'Browser', values: 'Chrome, Safari, Firefox' },
    { name: 'Locale', values: 'EN-US, DE-DE, JA-JP' },
    { name: 'Payment', values: 'Card, Express' }
  ];
  rules = [[{index: 0, value: 'Firefox'}, {index: 2, value: 'Express'}]];
  drawFields();
  refresh();
}

$('demo').onclick = () => {
  if (confirm('Replace your current parameters and rules with the demo?')) demo();
};
$('add').onclick = () => {
  inputs.push({name: '', values: ''});
  drawFields();
  refresh();
  $('fields').lastElementChild.querySelector('.name').focus();
};
$('block').onclick = () => {
  const pair = [choices[$('left').value], choices[$('right').value]];
  try {
    SpecGrid.checkRule(fields, pair, rules);
    rules.push(pair);
    refresh();
  } catch (e) {
    $('ruleError').textContent = e.message;
  }
};
$('back').onclick = () => { page--; drawPage(); };
$('next').onclick = () => { page++; drawPage(); };
$('download').onclick = () => {
  const blob = new Blob([SpecGrid.csv(fields, result.cases)], {type: 'text/csv;charset=utf-8'});
  const link = node('a', '');
  link.href = URL.createObjectURL(blob);
  link.download = 'test-matrix.csv';
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 5000);
};
demo();
