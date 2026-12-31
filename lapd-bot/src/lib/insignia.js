// Rank insignia emojis. They're uploaded as the bot's own application emojis (Developer Portal > Emojis),
// so they work in any server without using up server emoji slots or needing extra permissions.
const fs = require('node:fs');
const path = require('node:path');

const DIR = path.join(__dirname, '..', '..', 'assets', 'insignia');

// Returns a Map of emoji name -> "<:name:id>", uploading any insignia the bot doesn't have yet.
async function ensure(client) {
  const existing = await client.application.emojis.fetch();
  const found = new Map(existing.map((e) => [e.name, e.toString()]));
  for (const file of fs.readdirSync(DIR).filter((f) => f.endsWith('.png'))) {
    const name = path.basename(file, '.png');
    if (found.has(name)) continue;
    try {
      const emoji = await client.application.emojis.create({ attachment: path.join(DIR, file), name });
      found.set(name, emoji.toString());
      console.log(`Uploaded insignia emoji ${name}`);
    } catch (err) {
      console.warn(`Could not upload insignia emoji ${name}: ${err.message}`);
    }
  }
  return found;
}

module.exports = { ensure };
