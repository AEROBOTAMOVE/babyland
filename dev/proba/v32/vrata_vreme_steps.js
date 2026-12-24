// кога се появява входът и кога става плътен (по часовника на страницата)
module.exports = () => ({ steps: [
 { ime: 'vreme', expr: "(async()=>{const р=[];let пл=0;const t0=performance.now();for(let i=0;i<400;i++){const o=document.getElementById('blDostap');const оп=o?+getComputedStyle(o).opacity:-1;const п=р[р.length-1];if(!п||Math.abs(п[1]-оп)>.2||(оп===1&&п[1]!==1))р.push([Math.round(performance.now()),оп,o?o.getAnimations().map(a=>[a.animationName,a.playState,Math.round(a.currentTime),a.effect.getTiming().duration].join(':')).join():'']);if(оп===1&&++пл>5)break;await new Promise(r=>requestAnimationFrame(r))}return {р,скрит:document.hidden}})()" }
] });
