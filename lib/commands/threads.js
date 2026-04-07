const { output } = require('../format');

async function threads(client, opts) {
  const channel = await client.channels.fetch(opts.channel);
  if (!channel) {
    throw new Error(`Channel ${opts.channel} not found.`);
  }

  const active = await channel.threads.fetchActive();
  const archived = await channel.threads.fetchArchived({ limit: opts.limit || 50 });

  const allThreads = new Map([...active.threads, ...archived.threads]);

  const data = {
    channel: channel.name,
    channelId: channel.id,
    threads: [...allThreads.values()]
      .sort((a, b) => (b.createdTimestamp || 0) - (a.createdTimestamp || 0))
      .map((t) => ({
        id: t.id,
        name: t.name,
        messageCount: t.messageCount,
        archived: t.archived,
        createdAt: t.createdAt?.toISOString() || null,
        lastMessageId: t.lastMessageId,
      })),
  };

  output(data, {
    json: opts.json,
    humanFormatter: (d) => {
      if (d.threads.length === 0) {
        console.log('No threads found.');
        return;
      }
      console.log(`Threads in #${d.channel} (${d.threads.length}):\n`);
      for (const t of d.threads) {
        const date = t.createdAt ? new Date(t.createdAt).toLocaleDateString() : '?';
        const status = t.archived ? ' [archived]' : '';
        console.log(`  ${t.name}  (${t.id})  ${t.messageCount} msgs  ${date}${status}`);
      }
    },
  });
}

module.exports = threads;
