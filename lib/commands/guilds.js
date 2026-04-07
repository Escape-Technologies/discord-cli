const { output } = require('../format');

async function guilds(client, opts) {
  // Fetch all guilds the bot is a member of.
  const fetched = await client.guilds.fetch();
  const list = await Promise.all(
    [...fetched.values()].map(async (g) => {
      const full = await g.fetch();
      return {
        id: full.id,
        name: full.name,
        memberCount: full.memberCount ?? null,
        ownerId: full.ownerId ?? null,
      };
    }),
  );

  const data = { count: list.length, guilds: list };
  output(data, {
    json: opts.json,
    humanFormatter: (d) => {
      console.log(`${d.count} guild(s):`);
      for (const g of d.guilds) {
        console.log(`  ${g.id}  ${g.name}  (${g.memberCount ?? '?'} members)`);
      }
    },
  });
}

module.exports = guilds;
