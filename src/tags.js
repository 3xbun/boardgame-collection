// Canonical tag vocabulary — keeps every game to at most 3 broad genre tags.
// Raw BGG tags (categories + mechanics) are mapped onto these rules.
export const CANONICAL_TAGS = [
  "Party",
  "Family",
  "Strategy",
  "Abstract",
  "Card",
  "Co-op",
  "Deduction",
  "Thematic",
  "Dexterity",
  "Push Your Luck",
];

const RULES = {
  Party: ["party game", "humor", "real-time", "real time", "word game", "trivia", "communication limits", "acting", "voting", "bingo"],
  Family: ["children's game", "educational", "memory", "print & play", "speed matching", "hot potato"],
  Strategy: ["economic", "area majority", "worker placement", "civilization", "wargame", "city building", "network and route building", "territory building", "negotiation", "industry / manufacturing", "political", "auction / bidding", "market", "income", "trains", "farming", "renaissance", "medieval", "ancient"],
  Abstract: ["abstract strategy", "puzzle", "pattern building", "number", "paper-and-pencil", "grid coverage", "connections", "rock-paper-scissors", "tile placement"],
  Card: ["card game", "trick-taking", "deck construction", "deck, bag", "deck", "multi-use cards"],
  "Co-op": ["cooperative game"],
  Deduction: ["deduction", "traitor game", "murder / mystery", "hidden roles", "bluffing", "secret unit deployment", "hidden movement", "spies / secret agents"],
  Thematic: ["fantasy", "horror", "science fiction", "adventure", "comic book", "novel-based", "animals", "mythology", "zombies", "storytelling", "exploration", "space exploration", "nautical", "prehistoric", "aviation / flight", "video game theme"],
  Dexterity: ["action / dexterity", "flicking", "stacking and balancing", "three dimensional movement", "line drawing"],
  "Push Your Luck": ["push your luck", "betting and bluffing", "sudden death ending"],
};

const PRIORITY = [
  "Party",
  "Co-op",
  "Deduction",
  "Strategy",
  "Abstract",
  "Family",
  "Dexterity",
  "Push Your Luck",
  "Card",
  "Thematic",
];

const OVERRIDES = {
  "Ramen Extreme": ["Party", "Push Your Luck"],
  "Trash Dice": ["Push Your Luck", "Party"],
};

// links: BGG link array ({ type: "boardgamecategory" | "boardgamemechanic", value })
export const canonicalTagsFromLinks = (links, name = "") => {
  const values = Array.isArray(links) ? links.map((l) => l?.value || "") : [];
  const low = values.join(", ").toLowerCase();
  let hits = Object.keys(RULES).filter((tag) => RULES[tag].some((kw) => low.includes(kw)));
  if (!hits.length) hits = OVERRIDES[name] || ["Family"];
  hits.sort((a, b) => PRIORITY.indexOf(a) - PRIORITY.indexOf(b));
  return hits.slice(0, 3);
};
