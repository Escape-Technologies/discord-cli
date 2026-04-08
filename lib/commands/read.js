const { output, formatMessages } = require('../format');

async function read(client, opts) {
  let channel = await client.channels.fetch(opts.channel, { force: true }).catch(() => null);

  // Forum threads are not always reachable via channels.fetch in a fresh process.
  // Fall back to active threads, then archived threads across all guilds.
  if (!channel) {
    const guilds = await client.guilds.fetch();
    outer: for (const [, partial] of guilds) {
      const guild = await partial.fetch();
      // Active threads
      const { threads: active } = await guild.channels.fetchActiveThreads();
      if (active.has(opts.channel)) { channel = active.get(opts.channel); break; }
      // Archived threads in every channel
      const allChannels = await guild.channels.fetch();
      for (const [, ch] of allChannels) {
        if (!ch?.threads) continue;
        try {
          const archived = await ch.threads.fetchArchived({ limit: 100 });
          if (archived.threads.has(opts.channel)) {
            channel = archived.threads.get(opts.channel);
            break outer;
          }
        } catch {}
      }
    }
  }

  if (!channel?.isTextBased()) {
    throw new Error(`Channel ${opts.channel} not found or not text-based.`);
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
