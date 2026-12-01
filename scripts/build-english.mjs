// Generate the English entry from the same simulation and UI sources.
import {readFileSync, writeFileSync} from 'node:fs';
const root = new URL('../dist/', import.meta.url);
const translations = JSON.parse(readFileSync(new URL('english.json', import.meta.url)));
const modules = ['app', 'simulation', 'hud', 'ui'];
const check = process.argv.includes('--check');
for (const file of ['index.html', ...modules.map(name => name + '.js')]) {
  let result = readFileSync(new URL(file, root), 'utf8').replace(/[^<>{}$"'`=+?:;|&()\n]+/gu, part => {
    if (Object.hasOwn(translations, part)) return translations[part];
    if (/\p{Script=Han}/u.test(part)) throw Error('Missing English translation: ' + part);
    return part;
  });
  for (const name of modules) result = result.replaceAll(name + '.js', name + '.en.js');
  result = result.replaceAll('lang="zh-Hant"', 'lang="en"')
    .replaceAll('href="en.html" hreflang="en" lang="en">English', 'href="./" hreflang="zh-Hant" lang="zh-Hant">繁中');
  const dest = new URL(file === 'index.html' ? 'en.html' : file.replace('.js', '.en.js'), root);
  if (!check) writeFileSync(dest, result);
  else if (result !== readFileSync(dest,'utf8')) throw Error('Regenerate ' + dest.pathname);
}
