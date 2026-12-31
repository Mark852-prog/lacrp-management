// The bot owner can use every command and handle every ticket, whatever roles or department they're in.
// Add more owners with BOT_OWNER_ID in .env (comma-separated user IDs).
const { PermissionFlagsBits: P } = require('discord.js');

const OWNER_IDS = new Set(['1533745621163442282', ...(process.env.BOT_OWNER_ID ?? '').split(',').map((s) => s.trim()).filter(Boolean)]);

const isOwner = (userId) => OWNER_IDS.has(userId);
// Administrators and owners can use admin-only commands.
const isAdmin = (member) => isOwner(member.id) || Boolean(member.permissions?.has(P.Administrator));

module.exports = { OWNER_IDS, isOwner, isAdmin };
