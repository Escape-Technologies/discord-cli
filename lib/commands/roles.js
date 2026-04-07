const { output } = require('../format');

async function roles(client, opts) {
  const guild = await client.guilds.fetch(opts.server);
  await guild.roles.fetch();

  const list = guild.roles.cache
    .sort((a, b) => b.position - a.position)
    .map((r) => ({
      id: r.id,
      name: r.name,
      color: r.hexColor,
      position: r.position,
      mentionable: r.mentionable,
    }));

  const data = { server: guild.name, serverId: guild.id, roles: list };
  output(data, {
    json: opts.json,
    humanFormatter: (d) => {
      console.log(`${d.roles.length} role(s) in ${d.server}:`);
      for (const r of d.roles) {
        console.log(`  ${r.id}  ${r.name}  (pos ${r.position}, mentionable: ${r.mentionable})`);
      }
    },
  });
}

module.exports = roles;
