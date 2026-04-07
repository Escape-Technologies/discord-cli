const { ChannelType } = require('discord.js');
const { output, formatSearch } = require('../format');

function parseDate(str) {
  if (!str) return null;
  const relative = str.match(/^(\d+)d$/);
  if (relative) {
    return new Date(Date.now() - parseInt(relative[1]) * 86400000);
  }
  const d = new Date(str);
  if (isNaN(d.getTime())) throw new Error(`Invalid date: ${str}`);
  return d;
}

async function search(client, opts) {
  const guild = await client.guilds.fetch(opts.server);
  const allChannels = await guild.channels.fetch();
  const query = opts.query.toLowerCase();
  const limit = opts.limit || 25;
  const afterDate = parseDate(opts.after);
  const beforeDate = parseDate(opts.before);
  const maxPages = opts.maxPages || 10;

  let textChannels = allChannels.filter(
    (ch) => ch.type === ChannelType.GuildText || ch.type === ChannelType.GuildAnnouncement
  );

  if (opts.channel) {
    textChannels = textChannels.filter((ch) => ch.id === opts.channel);
  }

  if (opts.author) {
    // will filter per-message below
  }

  const results = [];
  const isHuman = !opts.json;

  for (const [, channel] of textChannels) {
    if (results.length >= limit) break;

    let lastId = null;
    let pages = 0;

    while (pages < maxPages && results.length < limit) {
      const fetchOpts = { limit: 100 };
      if (lastId) fetchOpts.before = lastId;

      let batch;
      try {
        batch = await channel.messages.fetch(fetchOpts);
      } catch {
        break; // no permission, skip channel
      }

      if (batch.size === 0) break;
      pages++;

      if (isHuman) {
        process.stderr.write(`\rSearching #${channel.name}... (page ${pages})`);
      }

      for (const [, msg] of batch.sort((a, b) => b.createdTimestamp - a.createdTimestamp)) {
        if (afterDate && msg.createdTimestamp < afterDate.getTime()) {
          pages = maxPages; // stop this channel
          break;
        }
        if (beforeDate && msg.createdTimestamp > beforeDate.getTime()) continue;
        if (opts.author && msg.author?.id !== opts.author) continue;
        if (msg.content.toLowerCase().includes(query)) {
          results.push({
            id: msg.id,
            channel: channel.name,
            channelId: channel.id,
            author: msg.author?.username || 'unknown',
            authorId: msg.author?.id || null,
            content: msg.content,
            timestamp: msg.createdAt.toISOString(),
          });
          if (results.length >= limit) break;
        }
      }

      lastId = batch.last()?.id;
    }
  }

  if (isHuman) process.stderr.write('\r\x1b[K'); // clear progress line

  const data = { query: opts.query, results };
  output(data, { json: opts.json, humanFormatter: formatSearch });
}

module.exports = search;
