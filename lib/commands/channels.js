const { ChannelType } = require('discord.js');
const { output, formatChannels } = require('../format');

const TEXT_TYPES = new Set([
  ChannelType.GuildText,
  ChannelType.GuildAnnouncement,
  ChannelType.GuildForum,
  ChannelType.GuildVoice,
  ChannelType.GuildStageVoice,
]);

const TYPE_NAMES = {
  [ChannelType.GuildText]: 'text',
  [ChannelType.GuildAnnouncement]: 'announcement',
  [ChannelType.GuildForum]: 'forum',
  [ChannelType.GuildVoice]: 'voice',
  [ChannelType.GuildStageVoice]: 'stage',
};

async function channels(client, opts) {
  const guild = await client.guilds.fetch(opts.server);
  const allChannels = await guild.channels.fetch();

  const filtered = allChannels
    .filter((ch) => TEXT_TYPES.has(ch.type))
    .sort((a, b) => a.position - b.position)
    .map((ch) => ({
      id: ch.id,
      name: ch.name,
      type: TYPE_NAMES[ch.type] || 'unknown',
      category: ch.parent?.name || null,
      categoryId: ch.parent?.id || null,
      position: ch.position,
    }));

  const data = { server: guild.name, serverId: guild.id, channels: [...filtered] };
  output(data, { json: opts.json, humanFormatter: formatChannels });
}

module.exports = channels;
