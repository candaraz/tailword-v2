// The game's whole vocabulary. No network, no dictionary service: every word the
// player can play lives here. Words are uppercase, 3 to 9 letters, and chosen so
// that the chain can always keep moving: each letter a word can end on begins at
// least three words in this list.

export const WORD_LIST = Object.freeze([
  // A
  'ACORN', 'ACTOR', 'AGENT', 'AMBER', 'ANCHOR', 'ANGLE', 'ANKLE', 'APPLE',
  'ARROW', 'ASPEN', 'ATLAS', 'ATOM', 'ATTIC', 'AUTUMN',
  // B
  'BADGE', 'BAKER', 'BAMBOO', 'BANANA', 'BANJO', 'BASKET', 'BEACH', 'BEACON',
  'BELL', 'BENCH', 'BERRY', 'BIKE', 'BIRD', 'BLADE', 'BLANKET', 'BLEND',
  'BLOCK', 'BLOOM', 'BOAT', 'BONE', 'BONUS', 'BOOK', 'BOTTLE', 'BOWL',
  'BRAIN', 'BREAD', 'BRICK', 'BRIDGE', 'BRUSH', 'BUCKET', 'BUNDLE', 'BUNNY',
  'BUTTER',
  // C
  'CABIN', 'CAMEL', 'CANDLE', 'CASTLE', 'CEDAR', 'CHALK', 'CHERRY', 'CHICKEN',
  'CLOCK', 'CLOUD', 'COFFEE', 'CORAL', 'CRAYON', 'CRICKET', 'CRUMB', 'CRYSTAL',
  'CUP', 'CUSHION',
  // D
  'DAISY', 'DANCE', 'DAWN', 'DEAD', 'DEER', 'DESK', 'DIAMOND', 'DICE',
  'DOLPHIN', 'DOOR', 'DRAGON', 'DRUM', 'DUNE', 'DUST',
  // E
  'EAGLE', 'EARTH', 'EASEL', 'ECHO', 'EIGHT', 'ELBOW', 'ELDER', 'EMBER',
  'ENGINE', 'ENVELOPE', 'ESSAY', 'ETHICS', 'EXIT',
  // F
  'FABRIC', 'FALCON', 'FARM', 'FEATHER', 'FENCE', 'FIDDLE', 'FIELD', 'FIRE',
  'FLAG', 'FLAME', 'FLUTE', 'FOREST', 'FROG', 'FROST', 'FRUIT',
  // G
  'GARLIC', 'GARDEN', 'GATE', 'GIANT', 'GIRAFFE', 'GLASS', 'GLOBE', 'GLOVE',
  'GOOSE', 'GRAIN', 'GRAPE', 'GREEN', 'GUITAR',
  // H
  'HAMMER', 'HARBOR', 'HAT', 'HAZEL', 'HONEY', 'HORSE', 'HOUND', 'HOUSE',
  'HUMOR', 'HUNTER', 'HURRICANE', 'HARVEST',
  // I
  'ICE', 'ICICLE', 'IGLOO', 'INK', 'INSECT', 'IRON', 'ISLAND', 'IVORY',
  // J
  'JACKET', 'JAM', 'JAZZ', 'JELLY', 'JEWEL', 'JOURNEY', 'JUDGE', 'JUICE',
  'JUNGLE',
  // K
  'KALE', 'KAYAK', 'KETTLE', 'KEY', 'KING', 'KITE', 'KITTEN', 'KIWI',
  'KNIFE', 'KNIGHT', 'KOALA',
  // L
  'LABEL', 'LADDER', 'LAGOON', 'LAMP', 'LASSO', 'LAVA', 'LEMON', 'LEMUR',
  'LETTER', 'LILAC', 'LIMIT', 'LINEN', 'LIZARD', 'LOBSTER', 'LOTUS',
  // M
  'MAGIC', 'MAMMOTH', 'MANGO', 'MAPLE', 'MARBLE', 'MARKET', 'MEADOW', 'MELON',
  'METAL', 'MIRROR', 'MONKEY', 'MOON', 'MUSEUM', 'MUSHROOM',
  // N
  'NAVY', 'NECTAR', 'NEEDLE', 'NEST', 'NICKEL', 'NIGHT', 'NOBLE', 'NOISE',
  'NOMAD', 'NOODLE', 'NORTH', 'NOTE', 'NOVEL', 'NURSE',
  // O
  'OASIS', 'OCEAN', 'OFFICE', 'OLIVE', 'ONION', 'ORANGE', 'ORCHID', 'OTTER',
  'OVEN', 'OWL',
  // P
  'PADDLE', 'PALACE', 'PANDA', 'PAPER', 'PARROT', 'PEACH', 'PEBBLE', 'PENCIL',
  'PEPPER', 'PIANO', 'PIGEON', 'PILOT', 'PLANET', 'POCKET', 'PUMPKIN', 'PUZZLE',
  // Q
  'QUARTZ', 'QUEEN', 'QUICK', 'QUIET', 'QUILT',
  // R
  'RADIO', 'RADISH', 'RANCH', 'RAVEN', 'RIBBON', 'RIVER', 'ROBIN', 'ROCKET',
  'ROPE', 'ROSE', 'RUBBER', 'RULER', 'RUMOR',
  // S
  'SAILOR', 'SALAD', 'SALMON', 'SCHOOL', 'SHADOW', 'SHELL', 'SHIRT', 'SILVER',
  'SOCKET', 'SPIDER', 'SPOON', 'SPRING', 'SQUARE', 'STONE', 'STORM', 'SUMMER',
  'SWORD',
  // T
  'TABLE', 'THREAD', 'TIDE', 'TIGER', 'TOAD', 'TOAST', 'TOMATO', 'TOPAZ',
  'TOWER', 'TRAIL', 'TRAIN', 'TREE', 'TREND', 'TULIP', 'TURTLE',
  // U
  'UDDER', 'UMBRELLA', 'UNCLE', 'UNIFORM', 'URBAN', 'USHER', 'UTENSIL',
  // V
  'VALLEY', 'VAN', 'VASE', 'VELVET', 'VILLAGE', 'VINE', 'VIOLIN', 'VISIT',
  'VOICE',
  // W
  'WAGON', 'WALNUT', 'WATER', 'WHALE', 'WHEAT', 'WHEEL', 'WINDOW', 'WINTER',
  'WISDOM', 'WOLF', 'WONDER', 'WOOD', 'WORM',
  // X
  'XENON', 'XYLOPHONE',
  // Y
  'YACHT', 'YAM', 'YARD', 'YEAST', 'YELLOW', 'YOGURT',
  // Z
  'ZEBRA', 'ZERO', 'ZIPPER', 'ZONE', 'ZOO',
]);

/** Membership test for the whole list, built once. */
export const WORD_SET = new Set(WORD_LIST);

/** Opening words: common, five or six letters, each with a busy tail. */
export const START_WORDS = Object.freeze([
  'GARDEN', 'LEMON', 'MARBLE', 'SILVER', 'WINTER', 'POCKET',
  'ORANGE', 'CASTLE', 'CANDLE', 'MIRROR', 'SUMMER', 'PLANET',
  'GARLIC', 'FABRIC',
]);

/** Letters a round can crown: each one ends many words in this list. */
export const GOLDEN_LETTERS = Object.freeze([
  'D', 'E', 'R', 'N', 'T', 'S', 'L', 'G', 'H', 'K', 'C', 'M', 'P', 'W',
]);
