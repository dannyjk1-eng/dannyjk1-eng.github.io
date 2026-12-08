/* build-standalone.js — run with:  node build-standalone.js
 * Makes ONE file (machining-reference-standalone.html) with the data,
 * logic and screens pasted inside, so you can copy it to a phone and it
 * works offline on its own. Edit the source files, then re-run this.
 */
const fs = require('fs');
let html = fs.readFileSync('index.html', 'utf8');
for (const file of ['machining-data.js', 'machining-logic.js', 'machining-ui.js']) {
  const code = fs.readFileSync(file, 'utf8');
  html = html.replace(`<script src="${file}"></script>`, () => `<script>\n${code}\n</script>`);
}
fs.writeFileSync('machining-reference-standalone.html', html);
console.log('Wrote machining-reference-standalone.html (' + Math.round(html.length / 1024) + ' kB)');
