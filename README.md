# discord-cli

A CLI to interact with Discord as a bot. Designed to be used by both humans and AI agents (like Claude Code).

## Setup

```bash
npm install
cp .env.example .env
# Add your Discord bot token to .env
```

## Usage

```bash
# List channels in a server
discord-cli channels -s <server-id>

# Read messages from a channel or thread
discord-cli read -c <channel-id> [-n limit] [--before id] [--after id]

# Send a message (optionally with a file attachment)
discord-cli send -c <channel-id> -m "message" [--reply <id>] [-f <filepath>]

# Delete a bot message
discord-cli delete -c <channel-id> --message-id <id>

# List threads in a channel
discord-cli threads -c <channel-id>

# Create a thread or forum post
discord-cli thread-create -c <channel-id> --name "Title" [-m "first message"] [--message-id <id>]

# Search messages across a server
discord-cli search -s <server-id> -q "query" [-c channel] [--after 7d] [-n limit]
```

Add `--json` to any command for machine-readable output.

## Global install

```bash
npm link
```

Then use `discord-cli` from anywhere.

## Environment variables

| Variable | Description |
|----------|-------------|
| `DISCORD_TOKEN` | Your Discord bot token |

## Bot permissions

The bot needs these Discord permissions:
- View Channels
- Read Message History
- Send Messages
- Create Public Threads
- Manage Messages (for delete)

And these privileged gateway intents enabled in the [Developer Portal](https://discord.com/developers/applications):
- Guilds
- Guild Messages
- Message Content
