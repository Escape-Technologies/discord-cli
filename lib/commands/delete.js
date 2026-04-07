const { output } = require('../format');

async function deleteMsg(client, opts) {
  const channel = await client.channels.fetch(opts.channel);
  if (!channel?.isTextBased()) {
    throw new Error(`Channel ${opts.channel} is not a text channel.`);
  }

  const message = await channel.messages.fetch(opts.messageId);
  if (message.author.id !== client.user.id) {
    throw new Error('Can only delete messages sent by the bot.');
  }

  await message.delete();

  const data = { deleted: opts.messageId, channel: channel.name, channelId: channel.id };
  output(data, {
    json: opts.json,
    humanFormatter: (d) => console.log(`Deleted message ${d.deleted} in #${d.channel}`),
  });
}

module.exports = deleteMsg;
