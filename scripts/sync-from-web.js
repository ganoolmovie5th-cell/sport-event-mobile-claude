#!/usr/bin/env node
/**
 * Salin array `events` dari repo web (sport-event-claude/src/lib/data.ts) ke src/data/events.ts.
 * Id, slug, dan isi event mengikuti web sepenuhnya.
 *
 * Pakai: npm run sync [-- ../sport-event-claude/src/lib/data.ts]
 * Lalu: npx tsc --noEmit && eas update --branch preview --message "sync data event" --environment preview
 */
const fs = require('fs');
const path = require('path');

const webPath = path.resolve(process.argv[2] || path.join(__dirname, '../../sport-event-claude/src/lib/data.ts'));
const outPath = path.join(__dirname, '../src/data/events.ts');

const web = fs.readFileSync(webPath, 'utf8');
const start = web.indexOf('export const events: SportEvent[] = [');
if (start < 0) throw new Error('events array tidak ditemukan di ' + webPath);
const end = web.indexOf('\n];', start);
if (end < 0) throw new Error('penutup array events tidak ditemukan');
const body = web.slice(start + 'export const events: SportEvent[] = ['.length, end);

const count = (body.match(/\n    slug: '/g) || []).length;
const today = new Date().toISOString().slice(0, 10);

const out = `// Dibuat oleh scripts/sync-from-web.js dari sport-event-claude/src/lib/data.ts (${today}). Jangan edit manual.
import { SportEvent } from '../types';
export const EVENTS: SportEvent[] = [${body}
];
`;
fs.writeFileSync(outPath, out);
console.log(`events ${count}, synced ${today}`);
