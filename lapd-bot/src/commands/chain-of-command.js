// /chain-of-command - posts the chain of command, or updates the one already in that channel (admins only).
const { SlashCommandBuilder, PermissionFlagsBits, ChannelType, MessageFlags } = require('discord.js');
const chainOfCommand = require('../lib/chainOfCommand');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('chain-of-command')
    .setDescription('Post or update the chain of command')
    .setDefaultMemberPermissions(PermissionFlagsBits.Administrator)
    .addChannelOption((o) => o.setName('channel').setDescription('Where to post it (default: here)')
      .addChannelTypes(ChannelType.GuildText)),

  async execute(interaction) {
    const channel = interaction.options.getChannel('channel') ?? interaction.channel;
    await interaction.deferReply({ flags: MessageFlags.Ephemeral });
    await interaction.guild.roles.fetch();
    const message = await chainOfCommand.post(interaction.guild);

    const recent = await channel.messages.fetch({ limit: 50 });
    const existing = recent.find((m) => m.author.id === interaction.client.user.id
      && JSON.stringify(m.components).includes(chainOfCommand.STRUCTURE_BUTTON));
    if (existing) {
      await existing.edit(message);
      return interaction.editReply(`Chain of command updated in ${channel}.`);
    }
    await channel.send(message);
    return interaction.editReply(`Chain of command posted in ${channel}.`);
  },
};
