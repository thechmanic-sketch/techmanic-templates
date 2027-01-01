// node build.mjs                     builds every demo into templates/
// node build.mjs clients/name.json   builds one client site into out/name/, ready to upload
import fs from 'node:fs';
import path from 'node:path';
import { INDUSTRIES } from './content.mjs';

export const STYLES = ['bold', 'clean', 'premium', 'friendly', 'quick', 'studio'];
const cap = s => s[0].toUpperCase() + s.slice(1);
const e = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');

// Fonts: [headings, body] for each style, by type of business.
const FONTS = {
  bold: { trade: ['Anton', 'Archivo'], soft: ['Dela Gothic One', 'Outfit'], formal: ['Archivo Black', 'Archivo'] },
  clean: { trade: ['Onest', 'Onest'], soft: ['Urbanist', 'Urbanist'], formal: ['Albert Sans', 'Albert Sans'] },
  premium: { trade: ['Marcellus', 'Mulish'], soft: ['Playfair Display', 'Mulish'], formal: ['Cormorant Garamond', 'Mulish'] },
  friendly: { trade: ['Baloo 2', 'Nunito'], soft: ['Fredoka', 'Nunito'], formal: ['Nunito', 'Nunito'] },
  quick: { trade: ['Barlow Condensed', 'Barlow'], soft: ['Poppins', 'Poppins'], formal: ['IBM Plex Sans', 'IBM Plex Sans'] },
  studio: { trade: ['Familjen Grotesk', 'Familjen Grotesk'], soft: ['Syne', 'Instrument Sans'], formal: ['Newsreader', 'Instrument Sans'] },
};
const ONE_WEIGHT = new Set(['Anton', 'Dela Gothic One', 'Archivo Black', 'Marcellus']);
const fontUrl = f => 'https://fonts.googleapis.com/css2?' + [...new Set(f)].map(n => 'family=' + n.replace(/ /g, '+') + (ONE_WEIGHT.has(n) ? '' : ':wght@400;600;700')).join('&') + '&display=swap';

const lum = h => { const [r, g, b] = [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255).map(v => v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4); return .2126 * r + .7152 * g + .0722 * b; };
export const contrast = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + .05) / (y + .05); };
const inkOn = (bg, d) => contrast(bg, '#ffffff') >= 4.5 ? '#ffffff' : d;

const DEFAULTS = { phone: '000 000 0000', wa: '', email: 'hello@example.co.za', address: '12 Example Road, Durban', hours: ['Monday to Friday, 07:30 to 17:00', 'Saturday, 08:00 to 13:00'], areas: ['Durban', 'Pinetown', 'Westville', 'Umhlanga', 'Amanzimtoti', 'Hillcrest'] };

const pic = (s, i, cls = '', eager) => `<img class="${cls}" src="${s.img}/${i % 8}.webp" alt="" ${eager ? 'fetchpriority="high"' : 'loading="lazy"'}>`;
const head = (t, p) => `<div class="head"><h2>${e(t)}</h2>${p ? `<p>${e(p)}</p>` : ''}</div>`;
const go = (s, t = s.cta) => `<a class="btn" href="#contact">${e(t)}</a>`;
const call = s => `<a class="btn alt" data-call href="tel:${e(s.phone.replace(/\s/g, ''))}">Call ${e(s.phone)}</a>`;
const logo = s => `<a class="logo" href="#top" data-biz>${e(s.biz)}</a>`;
const LINKS = [['services', 'Services'], ['feature', 'Info'], ['about', 'About'], ['faq', 'Questions'], ['contact', 'Contact']];
const links = s => LINKS.filter(([id]) => id !== 'feature' || s.feat).map(([id, t]) => `<a href="#${id}">${id === 'services' && s.section ? 'School life' : t}</a>`).join('');
const nav = s => `<header class="top">${logo(s)}<nav aria-label="Main">${links(s)}</nav>${go(s)}<details class="menu"><summary>Menu</summary><nav aria-label="Menu">${links(s)}</nav></details></header>`;

const options = s => (s.form || s.svc.map(x => x[0])).map(x => `<option>${e(x)}</option>`).join('');
const form = (s, title) => `<form class="form"><h3>${e(title)}</h3>
<label>Your name<input id="f-name" name="name" autocomplete="name" required></label>
<label>Phone number<input id="f-phone" name="phone" type="tel" autocomplete="tel" required></label>
<label>${s.section ? 'Interested in' : 'What do you need?'}<select id="f-need" name="need">${options(s)}</select></label>
<label>Message<textarea id="f-msg" name="msg" rows="3"></textarea></label>
<button class="btn">Send on WhatsApp</button></form>`;

const services = (s, n) => `<section class="services" id="services">${head(s.section ? 'What we offer' : 'What we do')}<div class="list">${s.svc.map(([t, d], i) => `<article>${i < n ? pic(s, i + 2) : ''}<div><h3>${e(t)}</h3><p>${e(d)}</p></div></article>`).join('')}</div></section>`;
const why = (s, i) => `<section class="why" id="about">${i == null ? '' : pic(s, i)}<div>${head('Why people choose us')}<ul>${s.why.map(([t, d]) => `<li><h3>${e(t)}</h3><p>${e(d)}</p></li>`).join('')}</ul></div></section>`;
const gallery = (s, a) => `<section class="gallery" aria-label="Photos">${a.map(i => pic(s, i)).join('')}</section>`;
const reviews = s => s.rev ? `<section class="reviews">${head(s.section ? 'What parents and learners say' : 'What clients say')}<div class="list">${s.rev.map(r => `<blockquote><p>${e(r)}</p>${s.demo ? '<footer>Example review</footer>' : ''}</blockquote>`).join('')}</div></section>` : '';
const faq = s => `<section class="faq" id="faq">${head('Questions people ask')}<div>${s.faq.map(([q, a], i) => `<details${i ? '' : ' open'}><summary>${e(q)}</summary><p>${e(a)}</p></details>`).join('')}</div></section>`;
const info = s => `<div class="info"><p><strong>Call</strong><a data-call href="tel:${e(s.phone.replace(/\s/g, ''))}">${e(s.phone)}</a></p><p><strong>Email</strong><a data-mail href="mailto:${e(s.email)}">${e(s.email)}</a></p><p><strong>Visit</strong>${e(s.address)}</p><p><strong>Hours</strong>${s.hours.map(e).join('<br>')}</p><p><strong>Areas</strong>${s.areas.map(e).join(', ')}</p></div>`;
const contact = (s, f = true) => `<section class="contact" id="contact"><div>${head(s.section ? 'Visit us' : 'Talk to us', 'Send a message and we will get back to you during working hours.')}${info(s)}</div>${f ? form(s, s.cta) : ''}</section>`;
const foot = s => `<footer class="foot"><span data-biz>${e(s.biz)}</span>${s.demo ? `<span>${e(s.title)}, a website design by Techmanic. Names, prices and reviews are examples.</span>` : `<span>Website by Techmanic</span>`}</footer>`;

function feature(s) {
  const f = s.feat; if (!f) return '';
  const body = {
    steps: () => `<ol class="steps">${f.data.map(([t, d]) => `<li><h3>${e(t)}</h3><p>${e(d)}</p></li>`).join('')}</ol>`,
    prices: () => `<div class="prices">${f.data.map(([t, d, p]) => `<div><h3>${e(t)}</h3><p>${e(d)}</p><b>${e(p)}</b></div>`).join('')}</div>`,
    cards: () => `<div class="cards">${f.data.map(([t, a, b, c], i) => `<article>${pic(s, i + 3)}<h3>${e(t)}</h3><p>${e(a)}</p><b>${e(b)}</b><p>${e(c)}</p></article>`).join('')}</div>`,
    tabs: () => `<div class="tabs"><div role="tablist">${f.data.map(([t], i) => `<button role="tab" id="t${i}" aria-controls="p${i}" aria-selected="${!i}">${e(t)}</button>`).join('')}</div>${f.data.map(([t, l], i) => `<div role="tabpanel" id="p${i}" aria-labelledby="t${i}"><h3>${e(t)}</h3><ul>${l.map(x => `<li>${e(x)}</li>`).join('')}</ul></div>`).join('')}</div>`,
    calc: () => `<div class="calc" data-round="${f.data.round}" data-factor="${f.data.factor}" data-suffix="${f.data.suffix}"><div>${f.data.items.map(([t, v], i) => `<label><input type="checkbox" id="c${i}" value="${v}"${i < 3 ? ' checked' : ''}> ${e(t)}</label>`).join('')}</div><output><span>${e(f.data.result)}</span><b></b><span>${e(f.data.note)}</span></output></div>`,
  }[f.type]();
  return `<section class="feature ${f.type}-wrap" id="feature">${head(f.title, f.intro)}${body}</section>`;
}

const LAYOUT = {
  bold: s => nav(s) + `<main id="top"><section class="hero">${pic(s, 0, '', 1)}<div><h1>${e(s.h1)}</h1><p>${e(s.p)}</p><div class="go">${go(s)}${call(s)}</div></div></section>` + services(s, 0) + gallery(s, [1, 2, 3]) + feature(s) + why(s, 4) + reviews(s) + faq(s) + contact(s) + '</main>',
  clean: s => nav(s) + `<main id="top"><section class="hero"><div><h1>${e(s.h1)}</h1><p>${e(s.p)}</p><div class="go">${go(s)}${call(s)}</div></div>${pic(s, 1, '', 1)}</section>` + why(s) + services(s, 6) + feature(s) + reviews(s) + faq(s) + contact(s) + '</main>',
  premium: s => nav(s) + `<main id="top"><section class="hero">${pic(s, 2, '', 1)}<div><h1>${e(s.h1)}</h1>${go(s)}</div></section><section class="lead"><p>${e(s.p)}</p></section>` + services(s, 3) + why(s, 6) + feature(s) + gallery(s, [0, 1, 7]) + reviews(s) + faq(s) + contact(s) + '</main>',
  friendly: s => nav(s) + `<main id="top"><section class="hero"><div><h1>${e(s.h1)}</h1><p>${e(s.p)}</p><div class="go">${go(s)}${call(s)}</div></div><div class="arch">${pic(s, 3, '', 1)}${pic(s, 0, '', 1)}</div></section>` + services(s, 0) + feature(s) + why(s, 5) + reviews(s) + faq(s) + contact(s) + '</main>',
  quick: s => nav(s) + `<main id="top"><section class="hero" id="contact"><div><h1>${e(s.h1)}</h1><p>${e(s.p)}</p>${pic(s, 4, '', 1)}</div>${form(s, s.cta)}</section>` + services(s, 0) + feature(s) + why(s, 1) + `<div class="pair">${faq(s)}${reviews(s)}</div>` + contact(s, false).replace(' id="contact"', '') + '</main>',
  studio: s => `<header class="side">${logo(s)}<nav aria-label="Main">${links(s)}</nav><p>${e(s.address)}</p>${go(s)}</header><main id="top"><section class="hero">${pic(s, 5, '', 1)}<h1>${e(s.h1)}</h1><p>${e(s.p)}</p></section>` + services(s, 0) + gallery(s, [0, 1, 2, 3, 4, 6, 7]) + feature(s) + why(s) + reviews(s) + faq(s) + contact(s) + '</main>',
};

export function page(ind, style, client = {}) {
  const demo = !client.biz, i = STYLES.indexOf(style);
  const s = { ...DEFAULTS, ...ind, ...client, demo, title: `${ind.family} ${cap(style)}`, h1: client.h1 || ind.h[i] };
  s.img = demo ? `../../img/${ind.id}` : 'img';
  if (!demo) { // never put sample reviews, prices or listings on a real site
    s.rev = client.rev; s.faq = client.faq || ind.faq;
    if (!client.feat && ['prices', 'cards'].includes(ind.feat.type)) s.feat = null;
  }
  const f = FONTS[style][ind.group], at = demo ? '../../assets' : 'assets', { m, a, d, t } = s;
  const vars = `--m:${m};--a:${a};--d:${d};--t:${t};--on-m:${inkOn(m, d)};--on-a:${inkOn(a, d)};--mt:${contrast(m, '#ffffff') >= 4.5 ? m : d};--fh:'${f[0]}';--fb:'${f[1]}'`;
  return `<!DOCTYPE html>
<html lang="en-ZA" style="${vars}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${e(demo ? s.title + ': ' + s.label.toLowerCase() + ' website template' : s.biz)}</title><meta name="description" content="${e(s.p)}">${demo ? '<meta name="robots" content="noindex">' : ''}
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin><link rel="stylesheet" href="${e(fontUrl(f))}">
<link rel="stylesheet" href="${at}/base.css"><link rel="stylesheet" href="${at}/${style}.css"></head>
<body class="${style} ${ind.group}" data-wa="${e(s.wa)}">
${LAYOUT[style](s)}
${foot(s)}
<div id="toast" role="status"></div><script src="${at}/site.js"></script></body></html>
`;
}

const write = (f, c) => { fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, c); };
if (process.argv[1] && path.resolve(process.argv[1]) === path.resolve(import.meta.filename)) {
  const file = process.argv[2];
  if (file) {
    const c = JSON.parse(fs.readFileSync(file, 'utf8')), [id, style] = (c.template || '').split('-');
    const ind = INDUSTRIES.find(x => x.id === id);
    if (!ind || !STYLES.includes(style)) throw Error(`"template" must look like plumbing-bold. Industries: ${INDUSTRIES.map(x => x.id).join(', ')}. Styles: ${STYLES.join(', ')}`);
    if (!c.biz || !/^\d{9,15}$/.test(c.wa || '')) throw Error('"biz" and "wa" are needed. Write "wa" as numbers only with the country code, like 27821234567');
    const out = 'out/' + path.basename(file, '.json');
    write(out + '/index.html', page(ind, style, c));
    for (const a of ['base.css', style + '.css', 'site.js']) write(`${out}/assets/${a}`, fs.readFileSync('assets/' + a));
    fs.cpSync(c.photos || 'img/' + id, out + '/img', { recursive: true });
    console.log('Ready to upload: ' + out);
  } else {
    fs.rmSync('templates', { recursive: true, force: true });
    for (const ind of INDUSTRIES) for (const st of STYLES) write(`templates/${ind.id}-${st}/index.html`, page(ind, st));
    console.log(INDUSTRIES.length * STYLES.length + ' templates built');
  }
}
