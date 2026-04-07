const { ChannelType } = require('discord.js');
const { output } = require('../format');

const TYPE_MAP = {
  text: ChannelType.GuildText,
  announcement: ChannelType.GuildAnnouncement,
  forum: ChannelType.GuildForum,
};

async function channelCreate(client, opts) {
  const guild = await client.guilds.fetch(opts.server);

  const typeKey = opts.type ?? 'text';
  const type = TYPE_MAP[typeKey];
  if (type === undefined) throw new Error(`Unknown channel type "${typeKey}". Use: text, announcement, forum`);

  const createOpts = { name: opts.name, type };
  if (opts.category) createOpts.parent = opts.category;
  if (opts.topic) createOpts.topic = opts.topic;

  const channel = await guild.channels.create(createOpts);

  const data = {
    id: channel.id,
    name: channel.name,
    type: opts.type ?? 'text',
    guildId: guild.id,
    categoryId: channel.parent?.id ?? null,
    category: channel.parent?.name ?? null,
  };

  output(data, {
    json: opts.json,
    humanFormatter: (d) => {
      console.log(`Created channel #${d.name} (${d.id}) in category ${d.category ?? 'none'}`);
    },
  });
}

module.exports = channelCreate;
