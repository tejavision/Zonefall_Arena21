#!/usr/bin/env node
// Rebuild assets/ from the artwork embedded in Play-Zonefall.html.
//
// The built game carries every sprite and the lobby image as base64 data URIs,
// so the source artwork can be recovered from it. Run this once on a fresh
// clone, before build-web.cjs:
//
//   node extract-assets.cjs
//   node build-web.cjs
//
// It writes assets/characters/0-7.png, assets/props/0-7.png and assets/lobby.jpg.

const fs = require('fs');
const path = require('path');

const root = __dirname;
const built = path.join(root, 'Play-Zonefall.html');
const html = fs.readFileSync(built, 'utf8');

const found = html.match(/window\.ZonefallAssets=(\{[\s\S]*?\})\s*;?\s*<\/script>/);
if (!found) {
  console.error('No window.ZonefallAssets found in Play-Zonefall.html. Is the file intact?');
  process.exit(1);
}
const assets = JSON.parse(found[1]);

function write(relative, dataUri) {
  const comma = dataUri.indexOf(',');
  if (!dataUri.startsWith('data:image/') || comma < 0) {
    console.error('Not a data URI: ' + relative);
    process.exit(1);
  }
  const bytes = Buffer.from(dataUri.slice(comma + 1), 'base64');
  const out = path.join(root, relative);
  fs.mkdirSync(path.dirname(out), { recursive: true });
  fs.writeFileSync(out, bytes);
  console.log(relative + '  ' + bytes.length + ' bytes');
}

for (const group of ['characters', 'props']) {
  const list = assets[group];
  if (!Array.isArray(list) || list.length !== 8) {
    console.error('Expected 8 ' + group + ' in Play-Zonefall.html, found ' + (list ? list.length : 0));
    process.exit(1);
  }
  list.forEach((uri, i) => write('assets/' + group + '/' + i + '.png', uri));
}

const lobby = html.match(/data:image\/jpeg;base64,[A-Za-z0-9+/=]+/);
if (!lobby) {
  console.error('No lobby JPEG found in Play-Zonefall.html.');
  process.exit(1);
}
write('assets/lobby.jpg', lobby[0]);

console.log('Done. Next: node build-web.cjs');
