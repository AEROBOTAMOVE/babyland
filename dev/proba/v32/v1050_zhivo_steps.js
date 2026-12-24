// 24.12 ББ ЛЕНД · живото като гост, след края на прехода (8 s)
module.exports = () => ({ steps: [
 { ime: 'gost8', expr: "(async()=>{await new Promise(r=>setTimeout(r,8000));const o=document.getElementById('blDostap');return {врата:!!o,прозр:o&&getComputedStyle(o).opacity,фон:o&&getComputedStyle(o).backgroundColor,заставка:!!document.getElementById('blSplash'),анимации:document.getAnimations().filter(a=>a.playState==='running'&&a.effect.getTiming().iterations!==Infinity).length}})()" }
] });
