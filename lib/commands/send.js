const { output, formatSent } = require('../format');

async function send(client, opts) {
  const channel = await client.channels.fetch(opts.channel);
  if (!channel?.isTextBased()) {
    throw new Error(`Channel ${opts.channel} is not a text channel.`);
  }

  let content = opts.message;
  if (content === '-') {
    content = await new Promise((resolve) => {
      let buf = '';
      process.stdin.setEncoding('utf-8');
      process.stdin.on('data', (chunk) => (buf += chunk));
      process.stdin.on('end', () => resolve(buf.trim()));
    });
  }

  const sendOpts = {};
  if (opts.reply) {
    sendOpts.reply = { messageReference: opts.reply };
  }
  if (opts.file) {
    const path = require('path');
    sendOpts.files = [{ attachment: opts.file, name: path.basename(opts.file) }];
  }
  if (opts.mentionRoles) {
    const roleIds = opts.mentionRoles.split(',').map((r) => r.trim());
    sendOpts.allowedMentions = { roles: roleIds };
  }

  const sent = await channel.send({ content: content || '', ...sendOpts });

  const data = {
    id: sent.id,
    channel: channel.name,
    channelId: channel.id,
    content: sent.content,
    timestamp: sent.createdAt.toISOString(),
  };

  output(data, { json: opts.json, humanFormatter: formatSent });
}

module.exports = send;
