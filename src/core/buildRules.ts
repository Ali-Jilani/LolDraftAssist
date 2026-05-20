import type {
  BuildTemplate,
  CompTrait,
  DataDragonChampion,
  DraftSnapshot,
  SuggestedBuildPath
} from "../shared/types";
import { inferOpponentTraits } from "./compTraits";

export function createSuggestedBuildPath(
  template: BuildTemplate | undefined,
  snapshot: DraftSnapshot,
  champions: DataDragonChampion[]
): SuggestedBuildPath | undefined {
  if (!template) return undefined;

  const traits = inferOpponentTraits(snapshot, champions);
  const pickedEnemyCount = snapshot.enemies.filter((slot) => slot.championId).length;
  const matchingRules = template.situationalRules
    .map((rule) => {
      const matchedTraits = rule.when.filter((trait) => traits.includes(trait));
      return { rule, matchedTraits };
    })
    .filter((entry) => entry.matchedTraits.length > 0)
    .sort((a, b) => b.rule.priority - a.rule.priority);

  return {
    starterItems: template.starterItems,
    coreItems: template.coreItems,
    situationalItems: matchingRules.map(({ rule, matchedTraits }) => ({
      label: rule.label,
      items: rule.items,
      reason: rule.reason,
      matchedTraits
    })),
    finalNotes: [
      ...(template.notes ? [template.notes] : []),
      pickedEnemyCount < 5 ? "Build path will firm up as the remaining enemy champions are visible." : "Enemy draft is complete."
    ]
  };
}

export function defaultSituationalRules(championName: string) {
  return [
    {
      id: `${championName}-armor`,
      label: "Armor check",
      when: ["HEAVY_AD" as CompTrait],
      priority: 80,
      items: ["Plated Steelcaps", "armor defensive item"],
      reason: "Enemy draft is skewed toward physical damage."
    },
    {
      id: `${championName}-mr`,
      label: "Magic resist check",
      when: ["HEAVY_AP" as CompTrait],
      priority: 80,
      items: ["Mercury's Treads", "magic resist defensive item"],
      reason: "Enemy draft is skewed toward magic damage."
    },
    {
      id: `${championName}-anti-heal`,
      label: "Anti-heal",
      when: ["HIGH_HEALING" as CompTrait],
      priority: 75,
      items: ["Oblivion Orb / Executioner's Calling / Bramble Vest"],
      reason: "Enemy draft has meaningful healing."
    },
    {
      id: `${championName}-anti-shield`,
      label: "Anti-shield",
      when: ["HIGH_SHIELDING" as CompTrait],
      priority: 65,
      items: ["Serpent's Fang if your champion can use it"],
      reason: "Enemy draft has repeated shielding."
    },
    {
      id: `${championName}-tenacity`,
      label: "Tenacity",
      when: ["HIGH_CC" as CompTrait],
      priority: 70,
      items: ["Mercury's Treads", "tenacity rune/shard if available"],
      reason: "Enemy draft has layered crowd control."
    },
    {
      id: `${championName}-tank-shred`,
      label: "Tank shred",
      when: ["TANK_STACK" as CompTrait],
      priority: 72,
      items: ["percent penetration item", "sustained damage option"],
      reason: "Enemy draft has multiple durable champions."
    }
  ];
}
