#!/usr/bin/env node
// Prüft das LLM-Wiki unter docs/wiki/. Ohne Abhängigkeiten, ohne KI.
// Aufruf aus der Repo-Wurzel: node scripts/wiki-pruefen.mjs [--nur-fehler]
// Meldet: tote Links, Seiten ohne Index-Eintrag / Frontmatter / eingehenden Link,
// fehlende code:-Pfade und veraltete Seiten (Commits auf code:-Pfaden nach `stand`).
import { readFileSync, readdirSync, existsSync, statSync } from 'node:fs';
import { join, dirname, relative, resolve, sep } from 'node:path';
import { execFileSync } from 'node:child_process';

const ROOT = resolve(dirname(new URL(import.meta.url).pathname), '..');
const WIKI = join(ROOT, 'docs', 'wiki');
const PFLICHT = ['titel', 'stand', 'code', 'quellen'];
// Diese Seiten brauchen keinen eingehenden Link und keinen Index-Eintrag.
const OHNE_EINGANG = new Set(['index.md']);
// Links von diesen Seiten zählen nicht als „eingehender Link“ (sonst wäre jede Seite verlinkt).
const ZAEHLT_NICHT_ALS_EINGANG = new Set(['index.md', 'log.md']);
const nurFehler = process.argv.includes('--nur-fehler');

const posix = (p) => p.split(sep).join('/');

function alleSeiten(dir) {
  return readdirSync(dir).flatMap((name) => {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) return alleSeiten(p);
    return name.endsWith('.md') ? [p] : [];
  });
}

function frontmatter(text) {
  const m = text.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n/);
  if (!m) return null;
  const daten = {};
  for (const zeile of m[1].split(/\r?\n/)) {
    const k = zeile.match(/^([A-Za-zäöüÄÖÜ_]+):\s*(.*)$/);
    if (!k) continue;
    let wert = k[2].trim();
    if (wert.startsWith('[') && wert.endsWith(']')) {
      wert = wert.slice(1, -1).split(',').map((s) => s.trim().replace(/^["']|["']$/g, '')).filter(Boolean);
    } else {
      wert = wert.replace(/^["']|["']$/g, '');
    }
    daten[k[1]] = wert;
  }
  return daten;
}

function links(text) {
  const ohneCode = text.replace(/```[\s\S]*?```/g, '').replace(/`[^`\n]*`/g, '');
  const ziele = [];
  for (const m of ohneCode.matchAll(/\[[^\]]*\]\(([^)\s]+)\)/g)) {
    const ziel = m[1];
    if (/^[a-z]+:/i.test(ziel) || ziel.startsWith('#')) continue;
    const pfad = ziel.split('#')[0];
    if (pfad.endsWith('.md')) ziele.push(pfad);
  }
  return ziele;
}

function git(args) {
  return execFileSync('git', args, { cwd: ROOT, encoding: 'utf8' }).trim();
}

const seiten = alleSeiten(WIKI);
const relName = (p) => posix(relative(WIKI, p));
const info = new Map();
for (const p of seiten) {
  const text = readFileSync(p, 'utf8');
  info.set(p, { text, fm: frontmatter(text), links: links(text) });
}

const meldungen = { toteLinks: [], ohneFrontmatter: [], ohneIndex: [], ohneEingang: [], fehlendeCodePfade: [], veraltet: [] };

// Tote Links und eingehende Links sammeln
const eingehend = new Map(seiten.map((p) => [p, 0]));
for (const [p, { links: ziele }] of info) {
  for (const ziel of ziele) {
    const abs = resolve(dirname(p), ziel);
    if (!existsSync(abs)) {
      meldungen.toteLinks.push(`${relName(p)} → ${ziel}`);
    } else if (eingehend.has(abs) && abs !== p && !ZAEHLT_NICHT_ALS_EINGANG.has(relName(p))) {
      eingehend.set(abs, eingehend.get(abs) + 1);
    }
  }
}

// Index-Einträge
const indexPfad = join(WIKI, 'index.md');
const imIndex = new Set(
  existsSync(indexPfad) ? info.get(indexPfad).links.map((z) => resolve(WIKI, z)) : [],
);

for (const [p, { fm }] of info) {
  const name = relName(p);
  if (!fm) {
    meldungen.ohneFrontmatter.push(`${name}: kein Frontmatter`);
  } else {
    const fehlt = PFLICHT.filter((k) => !(k in fm));
    if (fehlt.length) meldungen.ohneFrontmatter.push(`${name}: fehlt ${fehlt.join(', ')}`);
    if (fm.stand && !/^\d{4}-\d{2}-\d{2}$/.test(fm.stand)) meldungen.ohneFrontmatter.push(`${name}: stand „${fm.stand}“ ist kein JJJJ-MM-TT`);
  }
  if (!OHNE_EINGANG.has(name) && !imIndex.has(p)) meldungen.ohneIndex.push(name);
  if (!OHNE_EINGANG.has(name) && eingehend.get(p) === 0) meldungen.ohneEingang.push(name);

  const code = Array.isArray(fm?.code) ? fm.code : [];
  const vorhanden = [];
  for (const c of code) {
    if (existsSync(join(ROOT, c))) vorhanden.push(c);
    else meldungen.fehlendeCodePfade.push(`${name}: ${c}`);
  }

  // Veraltet: Commits nach `stand` auf code:-Pfaden. Commits, die die Seite selbst mit
  // ändern, zählen nicht (dann wurde die Seite im selben Commit eingearbeitet).
  if (fm?.stand && vorhanden.length) {
    const seiteImRepo = posix(relative(ROOT, p));
    let hashes = [];
    try {
      const out = git(['log', `--since=${fm.stand}`, '--format=%H', '--', ...vorhanden, ':(exclude)docs/wiki']);
      hashes = out ? out.split('\n') : [];
    } catch { /* kein git oder Pfad unbekannt */ }
    const fremd = hashes.filter((h) => {
      const dateien = git(['show', '--name-only', '--format=', h]).split('\n');
      return !dateien.includes(seiteImRepo);
    });
    if (fremd.length) {
      const letzter = git(['log', '-1', '--format=%h %ad %s', '--date=short', fremd[0]]);
      meldungen.veraltet.push(`${name}: ${fremd.length} Commit(s) seit ${fm.stand}, letzter: ${letzter}`);
    }
  }
}

const abschnitte = [
  ['Tote Links', meldungen.toteLinks],
  ['Frontmatter fehlt oder unvollständig', meldungen.ohneFrontmatter],
  ['Kein Eintrag in index.md', meldungen.ohneIndex],
  ['Kein eingehender Link (außer aus index.md/log.md)', meldungen.ohneEingang],
  ['code:-Pfade, die es nicht gibt', meldungen.fehlendeCodePfade],
  ['Veraltet (Code nach stand geändert)', meldungen.veraltet],
];
let anzahl = 0;
console.log(`Wiki-Prüfung: ${seiten.length} Seiten in docs/wiki/\n`);
for (const [titel, liste] of abschnitte) {
  anzahl += liste.length;
  if (nurFehler && liste.length === 0) continue;
  console.log(`${liste.length ? '✗' : '✓'} ${titel}: ${liste.length}`);
  for (const z of liste) console.log(`    ${z}`);
}
console.log(anzahl ? `\n${anzahl} Meldung(en).` : '\nAlles in Ordnung.');
process.exit(anzahl ? 1 : 0);
