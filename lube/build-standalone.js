/* build-standalone.js — run with:  node build-standalone.js
 * Makes ONE file (lubricants-reference-standalone.html) with the data and
 * logic pasted inside, so you can email it / copy it to a phone.
 */
const fs = require('fs');
let html = fs.readFileSync('index.html', 'utf8');
for (const file of ['lube-data.js', 'lube-logic.js', 'lube-drawing.js']) {
  const code = fs.readFileSync(file, 'utf8');
  html = html.replace(`<script src="${file}"></script>`, () => `<script>\n${code}\n</script>`);
}
fs.writeFileSync('lubricants-reference-standalone.html', html);
console.log('Wrote lubricants-reference-standalone.html (' + Math.round(html.length / 1024) + ' kB)');
