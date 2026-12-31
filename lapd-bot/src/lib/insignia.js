// Rank insignia emojis. They're uploaded as the bot's own application emojis (Developer Portal > Emojis),
// so they work in any server without using up server emoji slots or needing extra permissions.
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');

const DIR = path.join(__dirname, '..', '..', 'assets', 'insignia');
const STATE_FILE = path.join(__dirname, '..', '..', 'data', 'insignia.json');

function readState() {
  try { return JSON.parse(fs.readFileSync(STATE_FILE, 'utf8')); } catch { return {}; }
}

// Returns a Map of emoji name -> "<:name:id>". Uploads insignia the bot doesn't have yet, and re-uploads
// any whose picture changed since it was uploaded.
async function ensure(client) {
  const state = readState();
  const existing = await client.application.emojis.fetch();
  const found = new Map();
  for (const file of fs.readdirSync(DIR).filter((f) => f.endsWith('.png'))) {
    const name = path.basename(file, '.png');
    const hash = crypto.createHash('sha1').update(fs.readFileSync(path.join(DIR, file))).digest('hex');
    const current = existing.find((e) => e.name === name);
    if (current && state[name] === hash) {
      found.set(name, current.toString());
      continue;
    }
    try {
      if (current) await current.delete();
      const emoji = await client.application.emojis.create({ attachment: path.join(DIR, file), name });
      found.set(name, emoji.toString());
      state[name] = hash;
      console.log(`Uploaded insignia emoji ${name}`);
    } catch (err) {
      console.warn(`Could not upload insignia emoji ${name}: ${err.message}`);
      if (current) found.set(name, current.toString());
    }
  }
  fs.mkdirSync(path.dirname(STATE_FILE), { recursive: true });
  fs.writeFileSync(STATE_FILE, JSON.stringify(state, null, 2));
  return found;
}

module.exports = { ensure };
