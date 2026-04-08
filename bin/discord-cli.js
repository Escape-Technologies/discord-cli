#!/usr/bin/env node

const { program } = require('commander');
const { getClient } = require('../lib/client');

function withClient(fn) {
  return async (...args) => {
    const client = await getClient();
    try {
      await fn(client, ...args);
    } finally {
      client.destroy();
    }
  };
}

program
  .name('discord-cli')
  .description('CLI to interact with Discord as a bot')
  .option('--json', 'Output as JSON (for machine consumption)');

program
  .command('guilds')
  .description('List all guilds (servers) this bot is a member of')
  .action(
    withClient(async (client, opts) => {
      const guilds = require('../lib/commands/guilds');
      await guilds(client, { ...opts, json: program.opts().json });
    })
  );

program
  .command('channels')
  .description('List channels in a server')
  .requiredOption('-s, --server <id>', 'Server (guild) ID')
  .action(
    withClient(async (client, opts) => {
      const channels = require('../lib/commands/channels');
      await channels(client, { ...opts, json: program.opts().json });
    })
  );

program
  .command('read')
  .description('Read messages from a channel')
  .requiredOption('-c, --channel <id>', 'Channel ID')
  .option('-n, --limit <number>', 'Number of messages (max 100)', parseInt)
  .option('--before <messageId>', 'Fetch messages before this message ID')
  .option('--after <messageId>', 'Fetch messages after this message ID')
  .action(
    withClient(async (client, opts) => {
      const read = require('../lib/commands/read');
      await read(client, { ...opts, json: program.opts().json });
    })
  );

program
  .command('channel-create')
  .description('Create a channel in a server')
  .requiredOption('-s, --server <id>', 'Server (guild) ID')
  .requiredOption('-n, --name <name>', 'Channel name')
  .option('--type <type>', 'Channel type: text, announcement, forum (default: text)')
  .option('--category <id>', 'Parent category ID')
  .option('--topic <text>', 'Channel topic')
  .action(
    withClient(async (client, opts) => {
      const channelCreate = require('../lib/commands/channel-create');
      await channelCreate(client, { ...opts, json: program.opts().json });
    })
  );

program
  .command('send')
  .description('Send a message to a channel')
  .requiredOption('-c, --channel <id>', 'Channel ID')
  .option('-m, --message <text>', 'Message content (use - for stdin)')
  .option('--reply <messageId>', 'Reply to a specific message')
  .option('-f, --file <path>', 'Attach a file')
  .option('--mention-roles <roleIds>', 'Comma-separated role IDs to allow mentioning')
  .action(
    withClient(async (client, opts) => {
      const send = require('../lib/commands/send');
      await send(client, { ...opts, json: program.opts().json });
    })
  );

program
  .command('delete')
  .description('Delete a bot message')
  .requiredOption('-c, --channel <id>', 'Channel ID')
  .requiredOption('--message-id <id>', 'Message ID to delete')
  .action(
    withClient(async (client, opts) => {
      const deleteMsg = require('../lib/commands/delete');
      await deleteMsg(client, { ...opts, json: program.opts().json });
    })
  );

program
  .command('threads')
  .description('List threads in a channel')
  .requiredOption('-c, --channel <id>', 'Channel ID')
  .option('-n, --limit <number>', 'Max archived threads to fetch (default 50)', parseInt)
  .action(
    withClient(async (client, opts) => {
      const threads = require('../lib/commands/threads');
      await threads(client, { ...opts, json: program.opts().json });
    })
  );

program
  .command('thread-create')
  .description('Create a thread or forum post in a channel')
  .requiredOption('-c, --channel <id>', 'Channel ID')
  .requiredOption('--name <name>', 'Thread name')
  .option('-m, --message <text>', 'First message in the thread (defaults to thread name for forums)')
  .option('--message-id <id>', 'Create thread from an existing message')
  .option('--mention-roles <roleIds>', 'Comma-separated role IDs to allow mentioning in the starter message')
  .action(
    withClient(async (client, opts) => {
      const threadCreate = require('../lib/commands/thread-create');
      await threadCreate(client, { ...opts, json: program.opts().json });
    })
  );

program
  .command('channel-delete')
  .description('Delete a channel')
  .requiredOption('-c, --channel <id>', 'Channel ID')
  .option('--reason <text>', 'Audit log reason')
  .action(
    withClient(async (client, opts) => {
      const channelDelete = require('../lib/commands/channel-delete');
      await channelDelete(client, { ...opts, json: program.opts().json });
    })
  );

program
  .command('roles')
  .description('List roles in a server')
  .requiredOption('-s, --server <id>', 'Server (guild) ID')
  .action(
    withClient(async (client, opts) => {
      const roles = require('../lib/commands/roles');
      await roles(client, { ...opts, json: program.opts().json });
    })
  );

program
  .command('search')
  .description('Search messages in a server')
  .requiredOption('-s, --server <id>', 'Server (guild) ID')
  .requiredOption('-q, --query <text>', 'Search query (case-insensitive substring)')
  .option('-c, --channel <id>', 'Limit search to a specific channel')
  .option('-a, --author <id>', 'Filter by author ID')
  .option('--before <date>', 'Messages before date (ISO or Nd for relative days)')
  .option('--after <date>', 'Messages after date (ISO or Nd for relative days)')
  .option('-n, --limit <number>', 'Max results (default 25)', parseInt)
  .option('--max-pages <number>', 'Max pages to scan per channel (default 10)', parseInt)
  .action(
    withClient(async (client, opts) => {
      const search = require('../lib/commands/search');
      await search(client, { ...opts, json: program.opts().json });
    })
  );

program.parseAsync().catch((err) => {
  console.error(`Error: ${err.message}`);
  process.exit(1);
});
