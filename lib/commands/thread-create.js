const { ChannelType } = require('discord.js');
const { output } = require('../format');

async function threadCreate(client, opts) {
  const channel = await client.channels.fetch(opts.channel);
  if (!channel) {
    throw new Error(`Channel ${opts.channel} not found.`);
  }

  // Forum channels: create a forum post (thread with starter message)
  if (channel.type === ChannelType.GuildForum) {
    const msgPayload = { content: opts.message || opts.name };
    if (opts.mentionRoles) {
      msgPayload.allowedMentions = { roles: opts.mentionRoles.split(',').map((r) => r.trim()) };
    }
    const thread = await channel.threads.create({
      name: opts.name,
      message: msgPayload,
    });

    const data = {
      id: thread.id,
      name: thread.name,
      channelId: channel.id,
      channel: channel.name,
      type: 'forum_post',
    };

    output(data, {
      json: opts.json,
      humanFormatter: (d) => console.log(`Forum post created: "${d.name}" (${d.id}) in #${d.channel}`),
    });
    return;
  }

  // Text channels: create a thread from a new message, or a standalone thread
  if (opts.messageId) {
    // Thread from existing message
    const message = await channel.messages.fetch(opts.messageId);
    const thread = await message.startThread({
      name: opts.name,
    });

    if (opts.message) {
      await thread.send(opts.message);
    }

    const data = {
      id: thread.id,
      name: thread.name,
      channelId: channel.id,
      channel: channel.name,
      parentMessageId: opts.messageId,
      type: 'message_thread',
    };

    output(data, {
      json: opts.json,
      humanFormatter: (d) => console.log(`Thread created: "${d.name}" (${d.id}) on message ${d.parentMessageId}`),
    });
  } else {
    // Standalone thread (no parent message)
    const thread = await channel.threads.create({
      name: opts.name,
      type: ChannelType.PublicThread,
    });

    if (opts.message) {
      await thread.send(opts.message);
    }

    const data = {
      id: thread.id,
      name: thread.name,
      channelId: channel.id,
      channel: channel.name,
      type: 'standalone_thread',
    };

    output(data, {
      json: opts.json,
      humanFormatter: (d) => console.log(`Thread created: "${d.name}" (${d.id}) in #${d.channel}`),
    });
  }
}

module.exports = threadCreate;
