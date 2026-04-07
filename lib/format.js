function output(data, opts = {}) {
  if (opts.json) {
    console.log(JSON.stringify(data, null, 2));
  } else if (typeof opts.humanFormatter === 'function') {
    opts.humanFormatter(data);
  } else {
    console.log(data);
  }
}

function formatChannels(data) {
  const grouped = {};
  for (const ch of data.channels) {
    const cat = ch.category || 'No Category';
    if (!grouped[cat]) grouped[cat] = [];
    grouped[cat].push(ch);
  }
  for (const [cat, channels] of Object.entries(grouped)) {
    console.log(`\n${cat}`);
    for (const ch of channels) {
      console.log(`  #${ch.name}  (${ch.id})  [${ch.type}]`);
    }
  }
}

function formatMessages(data) {
  for (const msg of data.messages) {
    const time = new Date(msg.timestamp).toLocaleString();
    const attachments = msg.attachments.length ? ` [${msg.attachments.length} attachment(s)]` : '';
    console.log(`[${time}] ${msg.author}: ${msg.content}${attachments}`);
  }
  if (data.messages.length === 0) {
    console.log('No messages found.');
  }
}

function formatSent(data) {
  console.log(`Message sent (id: ${data.id}) at ${new Date(data.timestamp).toLocaleString()}`);
}

function formatSearch(data) {
  if (data.results.length === 0) {
    console.log('No results found.');
    return;
  }
  console.log(`Found ${data.results.length} result(s):\n`);
  for (const msg of data.results) {
    const time = new Date(msg.timestamp).toLocaleString();
    console.log(`[${time}] #${msg.channel} | ${msg.author}: ${msg.content}`);
  }
}

module.exports = { output, formatChannels, formatMessages, formatSent, formatSearch };
