"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const fs_1 = __importDefault(require("fs"));
const path_1 = __importDefault(require("path"));
const client_1 = require("@prisma/client");
const prisma = new client_1.PrismaClient();
async function main() {
    var _a, _b, _c, _d, _e, _f;
    const filePath = path_1.default.join(__dirname, "..", "data", "cards.json");
    const jsonData = fs_1.default.readFileSync(filePath, "utf-8");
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
                        type: (_a = card.type) !== null && _a !== void 0 ? _a : [],
                        race: (_b = card.race) !== null && _b !== void 0 ? _b : [],
                        cost: (_c = card.cost) !== null && _c !== void 0 ? _c : null,
                        colour: (_d = card.colour) !== null && _d !== void 0 ? _d : [],
                        ATK: card.ATK && card.ATK !== "" ? parseInt(card.ATK) : null,
                        DEF: card.DEF && card.DEF !== "" ? parseInt(card.DEF) : null,
                        abilities: (_e = card.abilities) !== null && _e !== void 0 ? _e : [],
                        divinity: card.divinity || null,
                        flavour: card.flavour || null,
                        artists: (_f = card.artists) !== null && _f !== void 0 ? _f : [],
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
