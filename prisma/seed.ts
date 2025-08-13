
import fs from "fs";
import path from "path";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  const filePath = path.join(__dirname, "..", "data", "cards.json");
  const jsonData = fs.readFileSync(filePath, "utf-8");
  const data = JSON.parse(jsonData);

  for (const cluster of data.fow.clusters) {
    // Create or find cluster
    const dbCluster = await prisma.cluster.upsert({
      where: { name: cluster.name },
      update: {},
      create: { name: cluster.name }
    });

    for (const set of cluster.sets) {
      // Create or find set
      const dbSet = await prisma.set.upsert({
        where: { code: set.code },
        update: {},
        create: {
          name: set.name,
          code: set.code,
          clusterId: dbCluster.id
        }
      });

      // Create cards
      for (const card of set.cards) {
        await prisma.card.upsert({
          where: { fowId: card.id },
          update: {},
          create: {
            fowId: card.id,
            name: card.name,
            type: card.type ?? [],
            race: card.race ?? [],
            cost: card.cost ?? null,
            colour: card.colour ?? [],
                         ATK: card.ATK && card.ATK !== "" ? parseInt(card.ATK) : null,
             DEF: card.DEF && card.DEF !== "" ? parseInt(card.DEF) : null,
            abilities: card.abilities ?? [],
            divinity: card.divinity || null,
            flavour: card.flavour || null,
            artists: card.artists ?? [],
            rarity: card.rarity || null,
            setId: dbSet.id
          }
        });
      }
    }
  }

  console.log("✅ Seed completed!");
}

main()
  .catch(e => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
