// 24.12: живото като гост — без вход, без регистрация, нищо не се натиска
module.exports = () => ({ steps: [
 { ime: 'gost', expr: "(async()=>{for(let i=0;i<40&&!window.MamaHelper;i++)await new Promise(r=>setTimeout(r,300));await new Promise(r=>setTimeout(r,2500));const f=await(await fetch('/sw.js')).text();return {версия:(f.match(/babyland-v\\d+/)||[])[0],екран:document.body.innerText.replace(/\\s+/g,' ').slice(0,260),заБебе:typeof window.BL_BEBE,скок:typeof (window.BL_SLIV||{}).покажи}})()" }
] });
