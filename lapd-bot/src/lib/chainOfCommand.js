// The chain of command post: every rank with its insignia and role, grouped by tier, plus a
// "Department Structure" button that lists the divisions and their ranks.
const {
  ActionRowBuilder, ButtonBuilder, ButtonStyle, ContainerBuilder, MessageFlags, SeparatorBuilder, TextDisplayBuilder,
} = require('discord.js');
const { RANKS, TIER_NAMES, DIVISIONS, DIVISION_NAMES, normalize } = require('./layout');
const { COLORS } = require('./branding');
const insignia = require('./insignia');

const STRUCTURE_BUTTON = 'coc:structure';

// Role mentions show in the role's colour without pinging anyone (allowedMentions is empty on every send).
const roleText = (guild, name) => guild.roles.cache.find((r) => normalize(r.name) === normalize(name))?.toString() ?? `**${name}**`;

async function post(guild) {
  const emojis = await insignia.ensure(guild.client);
  const lines = ['Our **Chain of Command** serving under the **Los Angeles Police Department.**'];
  let tier = null;
  for (const rank of RANKS) {
    if (rank.tier !== tier) {
      tier = rank.tier;
      lines.push('', `**${TIER_NAMES[tier]}**`);
    }
    lines.push(`${emojis.get(rank.insignia) ?? '•'} - ${roleText(guild, rank.name)}`);
  }

  const container = new ContainerBuilder()
    .setAccentColor(COLORS.navy)
    .addTextDisplayComponents(new TextDisplayBuilder().setContent(lines.join('\n')))
    .addSeparatorComponents(new SeparatorBuilder())
    .addActionRowComponents(new ActionRowBuilder().addComponents(
      new ButtonBuilder().setCustomId(STRUCTURE_BUTTON).setLabel('Department Structure').setStyle(ButtonStyle.Secondary),
    ));
  return { components: [container], flags: MessageFlags.IsComponentsV2, allowedMentions: { parse: [] } };
}

function structure(guild) {
  const lines = ['**Department Structure**', 'Our divisions and the ranks inside each one.'];
  for (const [key, name] of Object.entries(DIVISION_NAMES)) {
    lines.push('', roleText(guild, name), ...DIVISIONS[key].map((rank) => `- ${roleText(guild, rank)}`));
  }
  const container = new ContainerBuilder()
    .setAccentColor(COLORS.navy)
    .addTextDisplayComponents(new TextDisplayBuilder().setContent(lines.join('\n')));
  return { components: [container], flags: MessageFlags.IsComponentsV2 | MessageFlags.Ephemeral, allowedMentions: { parse: [] } };
}

const handle = (interaction) => interaction.reply(structure(interaction.guild));

module.exports = { post, handle, STRUCTURE_BUTTON };
