// 24.12 · стои ли началото на място след отвори/затвори стая: височини и отстояния по кадри
module.exports = () => ({ steps: [
  { ime: 'vrashtane', snimka: false, expr: `(async () => { const п = ms => new Promise(r => setTimeout(r, ms));
    const цел = [...document.querySelectorAll('#plHome .pl-per[data-room]')][0]; цел.scrollIntoView({ block: 'center' }); await п(900);
    const части = () => [...document.querySelectorAll('body > header.hero, #plHome > *, #plHome, main > *')];
    const м = () => ({ y: Math.round(scrollY), цел: Math.round(цел.getBoundingClientRect().top), в: части().map(е => Math.round(е.getBoundingClientRect().height)) });
    const из = [], т0 = performance.now(); const пиши = к => { const x = м(); const л = из[из.length - 1]; if (!л || JSON.stringify([л.y, л.цел, л.в]) !== JSON.stringify([x.y, x.цел, x.в])) из.push(Object.assign({ к, т: Math.round(performance.now() - т0) }, x)); };
    пиши('преди'); цел.click(); await п(2500); пиши('в стаята'); document.getElementById('roClose').click();
    const край = performance.now() + 1800; while (performance.now() < край) { пиши('след'); await new Promise(r => requestAnimationFrame(r)); }
    const имена = части().map(е => е.tagName.toLowerCase() + (е.id ? '#' + е.id : '') + '.' + String(е.className).split(' ')[0]);
    const б = из[0]; return из.map(x => ({ к: x.к, т: x.т, y: x.y, цел: x.цел, разл: x.в.map((h, i) => h !== б.в[i] ? имена[i] + ' ' + б.в[i] + '→' + h : 0).filter(Boolean) })); })()` },
] });
