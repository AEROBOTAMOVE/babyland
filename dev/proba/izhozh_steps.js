module.exports = () => ({ steps: [
  { ime: 'statia', wait: 2200, expr: `(() => { BL_ARTICLES.open('a-mb-1'); return 1; })()` },
  { ime: 'statia_tekst', wait: 300, expr: `(() => { const b = document.getElementById('artOverlay'); const t = (b && b.innerText) || ''; return { заглавие: (document.getElementById('artHTitle')||{}).textContent, забранени: (t.match(/(^|[^а-яё])(каки|какакито|аки|акото|ака|каканици)(?=[^а-яё]|$)/gi) || []).length }; })()` },
  { ime: 'pelenite', wait: 2600, expr: `(() => { document.querySelector('#artClose, .art-close') && document.querySelector('#artClose, .art-close').click(); setTimeout(() => MamaHelper.open('Моето бебе'), 500); return 1; })()` },
  { ime: 'staya_tekst', wait: 300, expr: `(() => { const t = document.getElementById('roRoom').innerText; return { забранени: (t.match(/(^|[^а-яё])(каки|какакито|аки|акото|ака|каканици)(?=[^а-яё]|$)/gi) || []).length, изхождане: (t.match(/изхожд/gi)||[]).length }; })()` },
]});
