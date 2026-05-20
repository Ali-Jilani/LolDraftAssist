import type { ChampionPoolEntry, ChampionTag, CompTrait, DataDragonChampion, DraftSnapshot } from "../shared/types";

const highHealingChampions = new Set([
  "Aatrox",
  "Briar",
  "Dr. Mundo",
  "Illaoi",
  "Milio",
  "Nami",
  "Nilah",
  "Raka",
  "Senna",
  "Seraphine",
  "Sona",
  "Soraka",
  "Swain",
  "Sylas",
  "Taric",
  "Vladimir",
  "Warwick",
  "Yuumi"
]);

const highShieldingChampions = new Set([
  "Ivern",
  "Janna",
  "Karma",
  "Lulu",
  "Milio",
  "Morgana",
  "Orianna",
  "Rakan",
  "Seraphine",
  "Sona",
  "Tahm Kench",
  "Taric",
  "Yuumi"
]);

const highCcChampions = new Set([
  "Alistar",
  "Amumu",
  "Ashe",
  "Braum",
  "Leona",
  "Lissandra",
  "Maokai",
  "Morgana",
  "Nautilus",
  "Ornn",
  "Rakan",
  "Rell",
  "Sejuani",
  "Seraphine",
  "Skarner",
  "Thresh",
  "Zac"
]);

const pokeChampions = new Set(["Caitlyn", "Jayce", "Karma", "Lux", "Nidalee", "Varus", "Vel'Koz", "Xerath", "Ziggs", "Zoe"]);
const diveChampions = new Set(["Akali", "Camille", "Diana", "Hecarim", "Irelia", "Jarvan IV", "Kai'Sa", "Nocturne", "Rakan", "Vi", "Wukong", "Xin Zhao", "Zac"]);
const pickChampions = new Set(["Ahri", "Ashe", "Blitzcrank", "Elise", "Morgana", "Nautilus", "Pyke", "Thresh", "Twisted Fate", "Varus"]);

export function championDamageProfile(champion?: DataDragonChampion) {
  if (!champion) return { ad: 0, ap: 0, durability: 0 };
  return {
    ad: champion.info.attack,
    ap: champion.info.magic,
    durability: champion.info.defense
  };
}

export function inferOpponentTraits(snapshot: DraftSnapshot, champions: DataDragonChampion[]): CompTrait[] {
  const championByKey = new Map(champions.map((champion) => [Number(champion.key), champion]));
  const picked = snapshot.enemies
    .map((slot) => (slot.championId ? championByKey.get(slot.championId) : undefined))
    .filter((champion): champion is DataDragonChampion => Boolean(champion));

  if (picked.length === 0) return [];

  const totals = picked.reduce(
    (acc, champion) => {
      const profile = championDamageProfile(champion);
      acc.ad += profile.ad;
      acc.ap += profile.ap;
      acc.durability += profile.durability;
      if (champion.tags.includes("Tank") || profile.durability >= 7) acc.tanks += 1;
      if (highHealingChampions.has(champion.name)) acc.healing += 1;
      if (highShieldingChampions.has(champion.name)) acc.shielding += 1;
      if (highCcChampions.has(champion.name)) acc.cc += 1;
      if (pokeChampions.has(champion.name)) acc.poke += 1;
      if (diveChampions.has(champion.name)) acc.dive += 1;
      if (pickChampions.has(champion.name)) acc.pick += 1;
      return acc;
    },
    { ad: 0, ap: 0, durability: 0, tanks: 0, healing: 0, shielding: 0, cc: 0, poke: 0, dive: 0, pick: 0 }
  );

  const traits = new Set<CompTrait>();
  if (totals.ad >= totals.ap + 8) traits.add("HEAVY_AD");
  if (totals.ap >= totals.ad + 8) traits.add("HEAVY_AP");
  if (Math.abs(totals.ad - totals.ap) < 8 && picked.length >= 3) traits.add("MIXED_DAMAGE");
  if (totals.tanks >= 2) traits.add("TANK_STACK");
  if (totals.durability / picked.length >= 6.5) traits.add("HIGH_ARMOR");
  if (totals.ap / picked.length >= 6) traits.add("HIGH_MR");
  if (totals.healing >= 1) traits.add("HIGH_HEALING");
  if (totals.shielding >= 1) traits.add("HIGH_SHIELDING");
  if (totals.cc >= 2) traits.add("HIGH_CC");
  if (totals.poke >= 2) traits.add("POKE_COMP");
  if (totals.dive >= 2) traits.add("DIVE_COMP");
  if (totals.pick >= 2) traits.add("PICK_COMP");
  if (totals.durability / picked.length <= 3.5 && picked.length >= 3) traits.add("SQUISHY_BACKLINE");
  if (totals.ad + totals.ap < picked.length * 7) traits.add("LOW_DAMAGE");

  return [...traits];
}

export function tagSynergyScore(tags: ChampionTag[], allyEntries: ChampionPoolEntry[]) {
  const allyTags = new Set(allyEntries.flatMap((entry) => entry.tags));
  let score = 0;
  const reasons: string[] = [];

  if (tags.includes("ENGAGE") && !allyTags.has("ENGAGE")) {
    score += 7;
    reasons.push("adds engage your pool snapshot is missing");
  }
  if (tags.includes("AP_DAMAGE") && !allyTags.has("AP_DAMAGE")) {
    score += 5;
    reasons.push("adds magic damage coverage");
  }
  if (tags.includes("AD_DAMAGE") && !allyTags.has("AD_DAMAGE")) {
    score += 5;
    reasons.push("adds physical damage coverage");
  }
  if (tags.includes("WAVE_CLEAR")) {
    score += 3;
    reasons.push("brings wave clear");
  }
  if (tags.includes("DISENGAGE") && allyTags.has("POKE")) {
    score += 4;
    reasons.push("protects a poke setup");
  }

  return { score, reasons };
}

export function tagCounterScore(tags: ChampionTag[], traits: CompTrait[]) {
  let score = 0;
  const reasons: string[] = [];
  const risks: string[] = [];

  if (traits.includes("TANK_STACK") && tags.includes("ANTI_TANK")) {
    score += 10;
    reasons.push("answers multiple tanks");
  }
  if (traits.includes("DIVE_COMP") && tags.includes("DISENGAGE")) {
    score += 8;
    reasons.push("has tools into dive");
  }
  if (traits.includes("POKE_COMP") && tags.includes("SUSTAIN")) {
    score += 7;
    reasons.push("can absorb poke pressure");
  }
  if (traits.includes("PICK_COMP") && tags.includes("MOBILITY")) {
    score += 5;
    reasons.push("has mobility into pick threat");
  }
  if (traits.includes("HIGH_CC") && !tags.includes("TANK") && !tags.includes("MOBILITY")) {
    score -= 5;
    risks.push("enemy crowd control may be hard to play through");
  }
  if (traits.includes("TANK_STACK") && !tags.includes("ANTI_TANK") && !tags.includes("TRUE_DAMAGE")) {
    score -= 5;
    risks.push("may struggle into tank stacking");
  }

  return { score, reasons, risks };
}
