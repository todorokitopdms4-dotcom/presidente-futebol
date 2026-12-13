// Monta a pasta www/: copia src/index.html e troca o link do Google Fonts
// por fontes locais (o app passa a funcionar sem internet).
const fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..');
const out = path.join(root, 'www'), fontsOut = path.join(out, 'fonts');
fs.rmSync(out, { recursive: true, force: true });
fs.mkdirSync(fontsOut, { recursive: true });

const fontes = [
  ['oswald', 'Oswald', [600, 700]],
  ['roboto-condensed', 'Roboto Condensed', [400, 600]]
];
let css = '';
for (const [pkg, familia, pesos] of fontes) {
  const dir = path.join(root, 'node_modules', '@fontsource', pkg, 'files');
  if (!fs.existsSync(dir)) throw new Error('Rode "npm install" antes. Pasta não encontrada: ' + dir);
  for (const w of pesos) {
    const arq = `${pkg}-latin-${w}-normal.woff2`;
    if (!fs.existsSync(path.join(dir, arq))) {
      throw new Error('Fonte não encontrada: ' + arq + '\nDisponíveis: ' + fs.readdirSync(dir).filter(f => f.includes('latin-')).join(', '));
    }
    fs.copyFileSync(path.join(dir, arq), path.join(fontsOut, arq));
    css += `@font-face{font-family:'${familia}';font-style:normal;font-weight:${w};font-display:swap;src:url(fonts/${arq}) format('woff2')}`;
  }
}
let html = fs.readFileSync(path.join(root, 'src', 'index.html'), 'utf8');
const link = /<link href="https:\/\/fonts\.googleapis\.com[^>]*>/;
if (!link.test(html)) throw new Error('Link do Google Fonts não encontrado em src/index.html');
html = html.replace(link, () => '<style>' + css + '</style>');
fs.writeFileSync(path.join(out, 'index.html'), html);
console.log('www/ pronto (fontes locais embutidas).');
