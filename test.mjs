// node test.mjs: every page builds, every file it points to exists, colours are readable, client sites carry no sample claims.
import assert from 'node:assert';
import fs from 'node:fs';
import path from 'node:path';
import { INDUSTRIES } from './content.mjs';
import { STYLES, page, contrast } from './build.mjs';

for (const i of INDUSTRIES) {
  assert.equal(i.h.length, STYLES.length, i.id + ' needs one headline per style');
  for (const bg of [i.m, i.a]) assert(Math.max(contrast(bg, '#ffffff'), contrast(bg, i.d)) >= 4.5, `${i.id}: text on ${bg} is hard to read`);
  for (const s of STYLES) {
    const dir = `templates/${i.id}-${s}`, html = page(i, s);
    assert.equal(fs.readFileSync(dir + '/index.html', 'utf8'), html, dir + ' is out of date: run node build.mjs');
    for (const [, f] of html.matchAll(/(?:src|href)="(\.\.\/[^"]+)"/g)) assert(fs.existsSync(path.join(dir, f)), dir + ' missing ' + f);
    for (const [, id] of html.matchAll(/href="#([^"]+)"/g)) assert(html.includes(`id="${id}"`), `${dir}: no section #${id}`);
    assert(fs.existsSync(`library/thumbs/${i.id}-${s}.webp`), 'no preview for ' + dir);
    const c = page(i, s, { biz: 'A & <b>', wa: '27000000000' });
    assert(!/Example review|example listing|example price/i.test(c) && !c.includes('<b>A'), dir + ' client site has sample content');
    assert(c.includes('A &#38; &#60;b&#62;'), 'names must be escaped');
    for (const [, id] of c.matchAll(/href="#([^"]+)"/g)) assert(c.includes(`id="${id}"`), `${dir} client: no section #${id}`);
  }
}
if (fs.existsSync('library/inspiration.js')) {
  const { D, G, M } = new Function(fs.readFileSync('library/inspiration.js', 'utf8') + ';return {D: DESIGNS, G: GROUPS, M: MORE}')();
  const cats = Object.values(G).flat();
  for (const c of cats) assert(D.filter(d => d[1] === c).length >= 20, c + ' has fewer than 20 designs');
  for (const c of [...D.map(d => d[1]), ...Object.keys(M)]) assert(cats.includes(c), c + ' is missing from GROUPS');
  assert.equal(new Set(D.map(d => d[0] + d[1])).size, D.length, 'duplicate inspiration rows');
  for (const d of D) assert(fs.existsSync(`library/inspiration/${d[0]}.webp`) && /^https?:/.test(d[4]), 'inspiration ' + d[0]);
}
console.log('All good');
