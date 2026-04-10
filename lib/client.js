const { Client, GatewayIntentBits } = require('discord.js');
require('dotenv').config({ path: require('path').join(__dirname, '..', '.env'), quiet: true });

async function getClient() {
  const client = new Client({
    intents: [
      GatewayIntentBits.Guilds,
      GatewayIntentBits.GuildMessages,
      GatewayIntentBits.MessageContent,
    ],
  });
  await client.login(process.env.DISCORD_TOKEN);
  return new Promise((resolve) => client.once('ready', () => resolve(client)));
}

module.exports = { getClient };
