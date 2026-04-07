const { output } = require('../format');

async function channelDelete(client, opts) {
  const channel = await client.channels.fetch(opts.channel);
  await channel.delete(opts.reason ?? 'Deleted via discord-cli');
  const data = { id: opts.channel, deleted: true };
  output(data, {
    json: opts.json,
    humanFormatter: () => console.log(`Deleted channel ${opts.channel}`),
  });
}

module.exports = channelDelete;
