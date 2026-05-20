import type { AppData, DataDragonChampion, MetaPayload } from "../shared/types";
import { defaultSituationalRules } from "./buildRules";

export const sampleChampions: DataDragonChampion[] = [
  { id: "Aatrox", key: "266", name: "Aatrox", title: "the Darkin Blade", tags: ["Fighter", "Tank"], info: { attack: 8, defense: 4, magic: 3, difficulty: 4 } },
  { id: "Ahri", key: "103", name: "Ahri", title: "the Nine-Tailed Fox", tags: ["Mage", "Assassin"], info: { attack: 3, defense: 4, magic: 8, difficulty: 5 } },
  { id: "Ashe", key: "22", name: "Ashe", title: "the Frost Archer", tags: ["Marksman", "Support"], info: { attack: 7, defense: 3, magic: 2, difficulty: 4 } },
  { id: "Caitlyn", key: "51", name: "Caitlyn", title: "the Sheriff of Piltover", tags: ["Marksman"], info: { attack: 8, defense: 2, magic: 2, difficulty: 6 } },
  { id: "Diana", key: "131", name: "Diana", title: "Scorn of the Moon", tags: ["Fighter", "Mage"], info: { attack: 7, defense: 6, magic: 8, difficulty: 4 } },
  { id: "Janna", key: "40", name: "Janna", title: "the Storm's Fury", tags: ["Support", "Mage"], info: { attack: 3, defense: 5, magic: 7, difficulty: 7 } },
  { id: "JarvanIV", key: "59", name: "Jarvan IV", title: "the Exemplar of Demacia", tags: ["Tank", "Fighter"], info: { attack: 6, defense: 8, magic: 3, difficulty: 5 } },
  { id: "Jinx", key: "222", name: "Jinx", title: "the Loose Cannon", tags: ["Marksman"], info: { attack: 9, defense: 2, magic: 4, difficulty: 6 } },
  { id: "Kaisa", key: "145", name: "Kai'Sa", title: "Daughter of the Void", tags: ["Marksman"], info: { attack: 8, defense: 5, magic: 3, difficulty: 6 } },
  { id: "Leona", key: "89", name: "Leona", title: "the Radiant Dawn", tags: ["Tank", "Support"], info: { attack: 4, defense: 8, magic: 3, difficulty: 4 } },
  { id: "Orianna", key: "61", name: "Orianna", title: "the Lady of Clockwork", tags: ["Mage", "Support"], info: { attack: 4, defense: 3, magic: 9, difficulty: 7 } },
  { id: "Sett", key: "875", name: "Sett", title: "the Boss", tags: ["Fighter", "Tank"], info: { attack: 8, defense: 5, magic: 1, difficulty: 2 } },
  { id: "Soraka", key: "16", name: "Soraka", title: "the Starchild", tags: ["Support", "Mage"], info: { attack: 2, defense: 5, magic: 7, difficulty: 3 } },
  { id: "Thresh", key: "412", name: "Thresh", title: "the Chain Warden", tags: ["Support", "Fighter"], info: { attack: 5, defense: 6, magic: 6, difficulty: 7 } },
  { id: "Vayne", key: "67", name: "Vayne", title: "the Night Hunter", tags: ["Marksman", "Assassin"], info: { attack: 10, defense: 1, magic: 1, difficulty: 8 } },
  { id: "Viktor", key: "112", name: "Viktor", title: "the Machine Herald", tags: ["Mage"], info: { attack: 2, defense: 4, magic: 10, difficulty: 9 } },
  { id: "Vi", key: "254", name: "Vi", title: "the Piltover Enforcer", tags: ["Fighter", "Assassin"], info: { attack: 8, defense: 5, magic: 3, difficulty: 4 } },
  { id: "Yasuo", key: "157", name: "Yasuo", title: "the Unforgiven", tags: ["Fighter", "Assassin"], info: { attack: 8, defense: 4, magic: 4, difficulty: 10 } }
];

export const sampleMeta: MetaPayload = {
  version: "16.10.1-sample",
  champions: sampleChampions,
  items: []
};

export const emptyAppData: AppData = {
  schemaVersion: 1,
  championPool: [],
  buildTemplates: []
};

export const starterAppData: AppData = {
  schemaVersion: 1,
  championPool: [
    {
      championId: 222,
      championName: "Jinx",
      roles: ["BOTTOM"],
      enabled: true,
      comfortScore: 82,
      blindPickScore: 74,
      tags: ["AD_DAMAGE", "SCALING", "WAVE_CLEAR"],
      preferredStyle: "front-to-back scaling",
      notes: "Strong if team can peel."
    },
    {
      championId: 145,
      championName: "Kai'Sa",
      roles: ["BOTTOM"],
      enabled: true,
      comfortScore: 78,
      blindPickScore: 64,
      tags: ["AD_DAMAGE", "AP_DAMAGE", "DIVE", "MOBILITY"],
      preferredStyle: "skirmish and backline access",
      notes: "Better when support/jungle can help start fights."
    },
    {
      championId: 67,
      championName: "Vayne",
      roles: ["BOTTOM", "TOP"],
      enabled: true,
      comfortScore: 70,
      blindPickScore: 45,
      tags: ["AD_DAMAGE", "TRUE_DAMAGE", "ANTI_TANK", "SCALING", "MOBILITY"],
      preferredStyle: "tank shred",
      notes: "Hold for tank-heavy lobbies."
    },
    {
      championId: 112,
      championName: "Viktor",
      roles: ["MIDDLE"],
      enabled: true,
      comfortScore: 74,
      blindPickScore: 68,
      tags: ["AP_DAMAGE", "SCALING", "POKE", "WAVE_CLEAR"],
      preferredStyle: "control mage",
      notes: "Stable blind when team has frontline."
    }
  ],
  buildTemplates: [
    {
      id: "jinx-bottom-default",
      championId: 222,
      championName: "Jinx",
      role: "BOTTOM",
      starterItems: ["Doran's Blade", "Health Potion"],
      coreItems: ["Kraken Slayer", "Berserker's Greaves", "Infinity Edge"],
      situationalRules: defaultSituationalRules("Jinx"),
      notes: "Prioritize safe DPS uptime over greedy damage when enemy engage is heavy."
    },
    {
      id: "kaisa-bottom-default",
      championId: 145,
      championName: "Kai'Sa",
      role: "BOTTOM",
      starterItems: ["Doran's Blade", "Health Potion"],
      coreItems: ["Statikk Shiv", "Berserker's Greaves", "Nashor's Tooth"],
      situationalRules: defaultSituationalRules("Kai'Sa"),
      notes: "Choose hybrid or AP follow-up based on enemy resistance profile."
    },
    {
      id: "vayne-bottom-default",
      championId: 67,
      championName: "Vayne",
      role: "BOTTOM",
      starterItems: ["Doran's Blade", "Health Potion"],
      coreItems: ["Blade of the Ruined King", "Berserker's Greaves", "Guinsoo's Rageblade"],
      situationalRules: defaultSituationalRules("Vayne"),
      notes: "Respect early lane pressure; value defensive timing against dive."
    }
  ]
};
