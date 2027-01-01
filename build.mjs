import { readFileSync, writeFileSync } from 'node:fs';
import { ok } from 'node:assert/strict';

const file = name => new URL(name, import.meta.url);
const read = name => readFileSync(file(name), 'utf8');
let page = read('index.html');
for (const name of ['styles.css', 'core.js', 'app.js']) {
  const tag = name.endsWith('.css') ? 'style' : 'script';
  const marker = tag === 'style'
    ? '<link rel="stylesheet" href="' + name + '">'
    : '<script src="' + name + '"></script>';
  ok(page.includes(marker), 'Missing asset: ' + name);
  page = page.replace(marker, () => '<' + tag + '>\n' + read(name) + '\n</' + tag + '>');
}
ok(!page.includes('<link ') && !page.includes('<script src='));
writeFileSync(file('spec-grid.html'), page);
