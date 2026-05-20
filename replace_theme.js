const fs = require('fs');
const path = require('path');

const pagesDir = 'C:/Users/PC/OneDrive - EPPV/Documents/pap/ionic_cra_rally_app/src/pages';
const appFile  = 'C:/Users/PC/OneDrive - EPPV/Documents/pap/ionic_cra_rally_app/src/App.tsx';

const replacements = [
  ['"#0A0A0A"', '"var(--v-bg)"'],
  ['"#111111"', '"var(--v-surface)"'],
  ['"#1A1A1A"', '"var(--v-surface-2)"'],
  ['"#222222"', '"var(--v-surface-3)"'],
  ['"#1F1F1F"', '"var(--v-border)"'],
  ['"#2A2A2A"', '"var(--v-border-2)"'],
  ['"#FFFFFF"', '"var(--v-text)"'],
  ['"#A1A1AA"', '"var(--v-text-2)"'],
  ['"#52525B"', '"var(--v-text-3)"'],
];

const files = fs.readdirSync(pagesDir)
  .filter(f => f.endsWith('.tsx'))
  .map(f => path.join(pagesDir, f));
files.push(appFile);

let updated = 0;
files.forEach(filePath => {
  let content = fs.readFileSync(filePath, 'utf8');
  const orig = content;
  replacements.forEach(([from, to]) => {
    content = content.split(from).join(to);
  });
  if (content !== orig) {
    fs.writeFileSync(filePath, content, 'utf8');
    updated++;
    console.log('  Updated: ' + path.basename(filePath));
  }
});
console.log('Done — ' + updated + ' files updated');
