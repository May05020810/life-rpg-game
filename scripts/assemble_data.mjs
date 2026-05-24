import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const dataDir = path.resolve(rootDir, 'data');

if (!fs.existsSync(dataDir)) fs.mkdirSync(dataDir, { recursive: true });

// 1. Merge important chunks
const chunks = ['chunk_1_done.json', 'chunk_2_done.json', 'chunk_3_done.json'];
let allEvents = {};

for (const file of chunks) {
  const p = path.resolve(__dirname, file);
  if (!fs.existsSync(p)) {
    console.error(`Missing: ${file}`);
    continue;
  }
  const data = JSON.parse(fs.readFileSync(p, 'utf-8'));
  Object.assign(allEvents, data);
  console.log(`Merged ${file}: ${Object.keys(data).length} events`);
}

// 2. Merge filler — prefer transformed, fallback to original
const fillerTransformed = path.resolve(__dirname, 'filler_done.json');
const fillerOriginal = path.resolve(__dirname, 'filler_events.json');
const fillerProgress = path.resolve(__dirname, 'filler_done.json.progress');

if (fs.existsSync(fillerTransformed)) {
  const data = JSON.parse(fs.readFileSync(fillerTransformed, 'utf-8'));
  Object.assign(allEvents, data);
  console.log(`Merged filler (transformed): ${Object.keys(data).length} events`);
} else if (fs.existsSync(fillerOriginal)) {
  const data = JSON.parse(fs.readFileSync(fillerOriginal, 'utf-8'));
  Object.assign(allEvents, data);
  console.log(`Merged filler (original fallback): ${Object.keys(data).length} events`);

  // Overlay partial progress
  if (fs.existsSync(fillerProgress)) {
    const partial = JSON.parse(fs.readFileSync(fillerProgress, 'utf-8'));
    Object.assign(allEvents, partial);
    console.log(`  (overlaid ${Object.keys(partial).length} partial transformed events)`);
  }
}

fs.writeFileSync(path.resolve(dataDir, 'events.json'), JSON.stringify(allEvents, null, 1));
console.log(`\nTotal events: ${Object.keys(allEvents).length} → data/events.json`);

// 3. Talents
const talents = JSON.parse(fs.readFileSync(path.resolve(__dirname, 'talents_urban.json'), 'utf-8'));
fs.writeFileSync(path.resolve(dataDir, 'talents.json'), JSON.stringify(talents, null, 1));
console.log(`Talents: ${Object.keys(talents).length} → data/talents.json`);

// 4. Achievements
const achieve = JSON.parse(fs.readFileSync(path.resolve(__dirname, 'achievements_urban.json'), 'utf-8'));
fs.writeFileSync(path.resolve(dataDir, 'achievements.json'), JSON.stringify(achieve, null, 1));
console.log(`Achievements: ${Object.keys(achieve).length} → data/achievements.json`);

// 5. Age data
const age = JSON.parse(fs.readFileSync(path.resolve(__dirname, 'age_0_80.json'), 'utf-8'));
fs.writeFileSync(path.resolve(dataDir, 'age.json'), JSON.stringify(age, null, 1));
console.log(`Age entries: ${Object.keys(age).length} → data/age.json`);

console.log('\nAll data files assembled!');
