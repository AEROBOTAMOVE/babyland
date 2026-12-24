// 24.12 · временният профил на Chrome за пробите: името носи номера на процеса, а при старт се метат
//   профилите на ВЕЧЕ УМРЕЛИ проби (прекъсната проба не може да почисти след себе си → на 24.12 дискът стигна 0).
//   Маха само своите нови имена chrome_pr_p<pid>_…; старите chrome_pr_<време> не пипа.
const fs = require('fs'), path = require('path');
const жив = pid => { try { process.kill(pid, 0); return true; } catch (e) { return e.code === 'EPERM'; } };
const махни = п => { try { fs.rmSync(п, { recursive: true, force: true, maxRetries: 10, retryDelay: 200 }); } catch (e) {} };
function нов() {
  try { for (const и of fs.readdirSync(__dirname)) { const m = /^chrome_pr_p(\d+)_/.exec(и); if (m && !жив(+m[1])) махни(path.join(__dirname, и)); } } catch (e) {}
  return path.join(__dirname, 'chrome_pr_p' + process.pid + '_' + Date.now());
}
module.exports = { нов, махни };
