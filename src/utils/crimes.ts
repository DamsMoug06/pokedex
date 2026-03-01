import { PokemonCrimes, PokemonCrime, CrimeLevel } from '@/types/crimes';
import { PokemonWithSpecies } from '@/types/pokemon';

const CRIMES_BY_TYPE: { [type: string]: { crimes: string[]; levels: CrimeLevel[] } } = {
  grass: {
    crimes: [
      'Trafic de feuilles',
      'Déforestation illégale',
      'Vente de baies contrefaites',
      'Pollinisation non autorisée',
      'Invasion de propriété privée',
      'Vol de nutriments du sol',
      'Contamination de l\'eau',
      'Croissance excessive non déclarée'
    ],
    levels: ['pokeball', 'superball', 'hyperball', 'masterball']
  },
  fire: {
    crimes: [
      'Incendie volontaire',
      'Pyromanie',
      'Destruction de propriété',
      'Émission de fumée toxique',
      'Chauffage illégal',
      'Brûlure de forêt',
      'Arson',
      'Pollution atmosphérique'
    ],
    levels: ['superball', 'hyperball', 'masterball', 'masterball']
  },
  water: {
    crimes: [
      'Pollution des eaux',
      'Inondation non autorisée',
      'Pêche illégale',
      'Contamination de source',
      'Déversement toxique',
      'Noyade assistée',
      'Vol d\'eau',
      'Piratage maritime'
    ],
    levels: ['pokeball', 'superball', 'hyperball', 'masterball']
  },
  electric: {
    crimes: [
      'Coupure de courant',
      'Vol d\'électricité',
      'Électrocution',
      'Piratage informatique',
      'Surcharge de réseau',
      'Décharge électrique illégale',
      'Sabotage d\'infrastructure',
      'Attaque de centrale'
    ],
    levels: ['superball', 'hyperball', 'hyperball', 'masterball']
  },
  psychic: {
    crimes: [
      'Manipulation mentale',
      'Intrusion télépathique',
      'Vol de pensées',
      'Hypnose non consentie',
      'Lecture d\'esprit illégale',
      'Contrôle mental',
      'Espionnage psychique',
      'Violation de l\'intimité mentale'
    ],
    levels: ['hyperball', 'hyperball', 'masterball', 'masterball']
  },
  dark: {
    crimes: [
      'Vol à l\'étalage',
      'Escroquerie',
      'Chantage',
      'Intimidation',
      'Trafic d\'objets sombres',
      'Corruption',
      'Complot',
      'Crime organisé'
    ],
    levels: ['superball', 'hyperball', 'masterball', 'masterball']
  },
  ghost: {
    crimes: [
      'Intrusion dans propriété privée',
      'Hantise non autorisée',
      'Vol d\'âme',
      'Possession illégale',
      'Terrorisme nocturne',
      'Piratage dimensionnel',
      'Vol de souvenirs',
      'Invasion spirituelle'
    ],
    levels: ['hyperball', 'hyperball', 'masterball', 'masterball']
  },
  dragon: {
    crimes: [
      'Destruction massive',
      'Terrorisme aérien',
      'Vol de trésor',
      'Invasion de territoire',
      'Domination illégale',
      'Crime contre l\'humanité',
      'Génocide de population',
      'Destruction de civilisation'
    ],
    levels: ['hyperball', 'masterball', 'masterball', 'masterball']
  },
  fighting: {
    crimes: [
      'Agression',
      'Bagarre de rue',
      'Violence gratuite',
      'Destruction de biens',
      'Combat illégal',
      'Terrorisme physique',
      'Massacre',
      'Guerre non déclarée'
    ],
    levels: ['superball', 'hyperball', 'hyperball', 'masterball']
  },
  poison: {
    crimes: [
      'Empoisonnement',
      'Trafic de substances',
      'Contamination',
      'Toxicité environnementale',
      'Pollution chimique',
      'Attaque biologique',
      'Crime chimique',
      'Terrorisme biologique'
    ],
    levels: ['superball', 'hyperball', 'masterball', 'masterball']
  },
  ground: {
    crimes: [
      'Tremblement de terre',
      'Destruction de routes',
      'Éboulement volontaire',
      'Creusement illégal',
      'Séisme provoqué',
      'Destruction d\'infrastructure',
      'Sabotage géologique',
      'Catastrophe naturelle provoquée'
    ],
    levels: ['superball', 'hyperball', 'hyperball', 'masterball']
  },
  rock: {
    crimes: [
      'Lancement de pierres',
      'Destruction de monuments',
      'Éboulement provoqué',
      'Vandalisme minéral',
      'Attaque de rochers',
      'Destruction de bâtiments',
      'Terrorisme géologique',
      'Catastrophe rocheuse'
    ],
    levels: ['pokeball', 'superball', 'hyperball', 'masterball']
  },
  bug: {
    crimes: [
      'Invasion de domicile',
      'Infestation',
      'Vol de nourriture',
      'Piratage de réseau',
      'Espionnage',
      'Sabotage informatique',
      'Invasion massive',
      'Terrorisme entomologique'
    ],
    levels: ['pokeball', 'superball', 'hyperball', 'hyperball']
  },
  flying: {
    crimes: [
      'Vol sans permis',
      'Survol interdit',
      'Collision aérienne',
      'Terrorisme aérien',
      'Invasion d\'espace aérien',
      'Attaque aérienne',
      'Piratage de ciel',
      'Crime aérien majeur'
    ],
    levels: ['superball', 'hyperball', 'hyperball', 'masterball']
  },
  ice: {
    crimes: [
      'Gel de propriété',
      'Blocage de route',
      'Destruction par froid',
      'Congélation illégale',
      'Catastrophe glaciaire',
      'Terrorisme climatique',
      'Gel de civilisation',
      'Crime contre l\'environnement'
    ],
    levels: ['superball', 'hyperball', 'hyperball', 'masterball']
  },
  steel: {
    crimes: [
      'Vol de métal',
      'Sabotage industriel',
      'Destruction mécanique',
      'Piratage technologique',
      'Attaque de machines',
      'Terrorisme industriel',
      'Crime technologique',
      'Destruction d\'infrastructure'
    ],
    levels: ['superball', 'hyperball', 'hyperball', 'masterball']
  },
  fairy: {
    crimes: [
      'Enchantement illégal',
      'Manipulation magique',
      'Vol de bonheur',
      'Charme non autorisé',
      'Corruption de l\'innocence',
      'Terrorisme magique',
      'Crime contre la nature',
      'Destruction de l\'harmonie'
    ],
    levels: ['pokeball', 'superball', 'hyperball', 'masterball']
  },
  normal: {
    crimes: [
      'Désobéissance civile',
      'Trouble à l\'ordre public',
      'Vandalisme mineur',
      'Vol simple',
      'Fraude',
      'Escroquerie',
      'Complot',
      'Crime organisé'
    ],
    levels: ['pokeball', 'pokeball', 'superball', 'hyperball']
  }
};

function seededRandom(seed: number): () => number {
  let value = seed;
  return function() {
    value = (value * 9301 + 49297) % 233280;
    return value / 233280;
  };
}

function getRandomElement<T>(array: T[], random: () => number): T {
  return array[Math.floor(random() * array.length)];
}

function getCrimesForType(type: string, count: number = 2, seed: number = 0): PokemonCrime[] {
  const random = seededRandom(seed);
  const typeData = CRIMES_BY_TYPE[type.toLowerCase()];
  if (!typeData) {
    return CRIMES_BY_TYPE.normal.crimes.slice(0, count).map((crime, index) => ({
      description: crime,
      level: CRIMES_BY_TYPE.normal.levels[index % CRIMES_BY_TYPE.normal.levels.length] as CrimeLevel
    }));
  }

  const crimes: PokemonCrime[] = [];
  const availableCrimes = [...typeData.crimes];
  const availableLevels = [...typeData.levels];

  for (let i = 0; i < count && availableCrimes.length > 0; i++) {
    const crimeIndex = Math.floor(random() * availableCrimes.length);
    const levelIndex = Math.floor(random() * availableLevels.length);
    
    crimes.push({
      description: availableCrimes.splice(crimeIndex, 1)[0],
      level: availableLevels[levelIndex] as CrimeLevel
    });
  }

  return crimes;
}

export function generateCrimesForPokemon(pokemon: PokemonWithSpecies): PokemonCrime[] {
  const types = (pokemon.types || []).map(t => t?.type?.name || '').filter(Boolean);
  const pokemonId = pokemon.id || 0;
  
  if (types.length === 0) {
    return getCrimesForType('normal', 2, pokemonId);
  }

  const allCrimes: PokemonCrime[] = [];
  
  types.forEach((type, typeIndex) => {
    const seed = pokemonId * 1000 + typeIndex * 100 + type.charCodeAt(0);
    const typeCrimes = getCrimesForType(type, 1, seed);
    allCrimes.push(...typeCrimes);
  });

  if (allCrimes.length === 0) {
    return getCrimesForType('normal', 2, pokemonId);
  }

  return allCrimes.slice(0, Math.min(3, allCrimes.length));
}

export function getCrimeLevelColor(level: CrimeLevel): string {
  switch (level) {
    case 'pokeball':
      return '#FF0000';
    case 'superball':
      return '#0066FF';
    case 'hyperball':
      return '#FF00FF';
    case 'masterball':
      return '#9900FF';
    default:
      return '#000000';
  }
}

export function getCrimeLevelLabel(level: CrimeLevel): string {
  switch (level) {
    case 'pokeball':
      return 'Pokéball';
    case 'superball':
      return 'Superball';
    case 'hyperball':
      return 'Hyperball';
    case 'masterball':
      return 'Masterball';
    default:
      return level;
  }
}

