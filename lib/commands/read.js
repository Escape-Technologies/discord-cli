const { output, formatMessages } = require('../format');

async function read(client, opts) {
  const channel = await client.channels.fetch(opts.channel);
  if (!channel?.isTextBased()) {
    throw new Error(`Channel ${opts.channel} is not a text channel.`);
  }

  const fetchOpts = { limit: Math.min(opts.limit || 50, 100) };
  if (opts.before) fetchOpts.before = opts.before;
  if (opts.after) fetchOpts.after = opts.after;

  const messages = await channel.messages.fetch(fetchOpts);

  const data = {
    channel: channel.name,
    channelId: channel.id,
    messages: messages
      .sort((a, b) => a.createdTimestamp - b.createdTimestamp)
      .map((msg) => ({
        id: msg.id,
        author: msg.author?.username || 'unknown',
        authorId: msg.author?.id || null,
        content: msg.content,
        timestamp: msg.createdAt.toISOString(),
        attachments: msg.attachments.map((a) => ({ name: a.name, url: a.url })),
        replyTo: msg.reference?.messageId || null,
        thread: msg.hasThread ? { id: msg.thread?.id, name: msg.thread?.name, messageCount: msg.thread?.messageCount } : null,
      })),
  };

  output(data, { json: opts.json, humanFormatter: formatMessages });
}

module.exports = read;
