(() => {
  const $$ = (q, r = document) => [...r.querySelectorAll(q)], wa = document.body.dataset.wa, toast = document.getElementById('toast');
  const say = t => { toast.textContent = t; toast.className = 'on'; clearTimeout(say.t); say.t = setTimeout(() => toast.className = '', 4000); };

  // Demo links can carry a prospect's name: ?name=Sipho's Plumbing
  const name = (new URLSearchParams(location.search).get('name') || '').slice(0, 60);
  if (!wa && name) { $$('[data-biz]').forEach(x => x.textContent = name); document.title = name; }

  if (!wa) $$('[data-call],[data-mail]').forEach(x => x.onclick = ev => { ev.preventDefault(); say('This is a demo. On your website this contacts you directly.'); });
  $$('form').forEach(f => f.onsubmit = ev => {
    ev.preventDefault();
    const d = new FormData(f), t = `Hello, my name is ${d.get('name')}. I need help with: ${d.get('need')}. ${d.get('msg')} My number is ${d.get('phone')}.`;
    if (wa) location.href = `https://wa.me/${wa}?text=${encodeURIComponent(t)}`;
    else say('This is a demo. On your website this message opens in WhatsApp.');
  });
  $$('.menu a').forEach(a => a.onclick = () => a.closest('details').open = false);

  $$('.tabs').forEach(t => {
    const b = $$('[role=tab]', t), pick = i => b.forEach((x, j) => { x.ariaSelected = i === j; x.tabIndex = i === j ? 0 : -1; document.getElementById(x.getAttribute('aria-controls')).hidden = i !== j; });
    b.forEach((x, i) => { x.onclick = () => pick(i); x.onkeydown = ev => { const s = { ArrowRight: 1, ArrowLeft: -1 }[ev.key]; if (s) { const n = (i + s + b.length) % b.length; pick(n); b[n].focus(); } }; });
    pick(0);
  });

  $$('.calc').forEach(c => {
    const { round, factor, suffix } = c.dataset, run = () => {
      const v = Math.ceil($$('input:checked', c).reduce((s, x) => s + +x.value, 0) * factor / round) * round;
      c.querySelector('b').textContent = suffix === 'kW' ? v / 1000 + ' kW' : v.toLocaleString('en-ZA') + ' ' + suffix;
    };
    c.onchange = run; run();
  });
})();
