// Built-in menu structure: categories in display order, each with its subcategories in order.
// The live list is stored in the database and edited in the dashboard; this one seeds an empty
// database and is the website's fallback. Keep the website and dashboard copies identical.
export const SUBCATEGORY_ORDER: Record<string, string[]> = {
  "South Indian": ["Dosa varieties", "Oothapam", "Meals / thali", "Variety rice", "Kid's menu"],
  "North Indian": ["Naan and breads", "Side dishes", "Soup", "Starters", "Salad", "Variety noodles"],
  Snacks: ["Vadai", "Samosa, bonda", "Bajji", "Sri Vihar spl", "Chaat"],
  Breakfast: ["Idli, hoppers", "Kal dosa", "Pongal, kichadi", "Poori, parata", "Vihar tiffin"],
  Cafe: ["Juice, shakes", "Ice cream", "Cold beverages", "Hot beverages", "Sweets"],
};

// Guesses a dish's subcategory from its name: the first matching rule wins, otherwise the fallback
const RULES: Record<string, { rules: [RegExp, string][]; fallback: string }> = {
  "South Indian": {
    rules: [
      [/\bkid/, "Kid's menu"],
      [/oothap|uthap|uttap/, "Oothapam"],
      [/meal|thali/, "Meals / thali"],
      [/\brice\b|biri?yani|sadam/, "Variety rice"],
    ],
    fallback: "Dosa varieties",
  },
  "North Indian": {
    rules: [
      [/soup/, "Soup"],
      [/salad/, "Salad"],
      [/noodle/, "Variety noodles"],
      [/naan|nann|kulcha|\broti|chapat|parat|batur|bhatur/, "Naan and breads"],
      [/starter|\b65\b|manchurian|tikka/, "Starters"],
    ],
    fallback: "Side dishes",
  },
  Snacks: {
    rules: [
      [/chaa?t\b|\bpav\b|papdi|poori|\bpuri/, "Chaat"],
      [/vada/, "Vadai"],
      [/samosa|bonda/, "Samosa, bonda"],
      [/bajji|bhaji/, "Bajji"],
    ],
    fallback: "Sri Vihar spl",
  },
  Breakfast: {
    rules: [
      [/idl[iy]|hopper|appam/, "Idli, hoppers"],
      [/dosa/, "Kal dosa"],
      [/pongal|kh?ich/, "Pongal, kichadi"],
      [/poori|\bpuri|parat/, "Poori, parata"],
    ],
    fallback: "Vihar tiffin",
  },
  Cafe: {
    rules: [
      [/cake|halwa|ladoo|laddu|burfi|jamun|papdi|mysore|maysoor|sweet/, "Sweets"],
      [/juice|shake|smoothie/, "Juice, shakes"],
      [/frappe|mocha|soda|sharu?bh?at|\bcold\b|\biced\b|lassi/, "Cold beverages"],
      [/ice cream|sundae|kulfi|scoop|cream\b/, "Ice cream"],
    ],
    fallback: "Hot beverages",
  },
};

export function getSubcategory(title: string, category: string): string {
  const entry = RULES[category];
  if (!entry) return category;
  const name = title.toLowerCase();
  return entry.rules.find(([pattern]) => pattern.test(name))?.[1] ?? entry.fallback;
}
