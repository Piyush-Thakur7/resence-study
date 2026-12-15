export interface McqQuestion {
  id: string;
  unit: 'Unit I' | 'Unit II' | 'Unit III' | 'Unit IV';
  question: string;
  options: [string, string, string, string];
  correctIndex: 0 | 1 | 2 | 3;
  explanation: string;
}

export const EVS_MCQ_UNITS: Array<McqQuestion['unit']> = [
  'Unit I',
  'Unit II',
  'Unit III',
  'Unit IV',
];

export const EVS_MCQS: McqQuestion[] = [
  // Unit I: Understanding Environment, Natural Resources, and Sustainability
  {
    id: 'evs-u1-1',
    unit: 'Unit I',
    question: 'Which principle of sustainability emphasizes fairness in resource use between present and future generations?',
    options: [
      'Carrying capacity',
      'Intergenerational equity',
      'Demographic transition',
      'Monoculture farming',
    ],
    correctIndex: 1,
    explanation: 'Intergenerational equity means meeting current needs without compromising the ability of future generations to meet theirs.',
  },
  {
    id: 'evs-u1-2',
    unit: 'Unit I',
    question: 'Which of the following is a biomass energy source derived from agricultural waste?',
    options: ['Anthracite coal', 'Agro-residues', 'Uranium-235', 'Natural gas'],
    correctIndex: 1,
    explanation: 'Agro-residues (crop stalks, husks, bagasse) are renewable biomass sources used for bioenergy.',
  },
  {
    id: 'evs-u1-3',
    unit: 'Unit I',
    question: 'Large-scale dam building and mining most directly threaten which combination listed in the CCSU syllabus?',
    options: [
      'Ozone layer and marine tides',
      'Forests, biodiversity, and tribal communities',
      'Geothermal vents and glaciers',
      'Stratospheric winds and coral reefs',
    ],
    correctIndex: 1,
    explanation: 'Mining and dam construction cause deforestation, habitat/biodiversity loss, and displacement of local tribal communities.',
  },
  {
    id: 'evs-u1-4',
    unit: 'Unit I',
    question: 'What is the primary cause of desertification in arid and semi-arid regions?',
    options: [
      'Soil erosion, deforestation, and unsustainable land-use change',
      'Excessive glacial melting',
      'Deep-sea oil drilling',
      'Urban noise pollution',
    ],
    correctIndex: 0,
    explanation: 'Land degradation, deforestation, overgrazing, and soil erosion strip fertile topsoil and drive desertification.',
  },
  {
    id: 'evs-u1-5',
    unit: 'Unit I',
    question: 'Which gas is the primary combustible component of biogas?',
    options: ['Nitrogen', 'Methane', 'Sulfur dioxide', 'Chlorofluorocarbon'],
    correctIndex: 1,
    explanation: 'Biogas is produced by anaerobic digestion of organic matter and consists mainly of methane (CH₄) and CO₂.',
  },

  // Unit II: Ecosystems, Biodiversity, and Sustainable Practices
  {
    id: 'evs-u2-1',
    unit: 'Unit II',
    question: 'Which of the following is an example of ex-situ biodiversity conservation?',
    options: [
      'National Park',
      'Biosphere Reserve',
      'Seed Bank / Botanical Garden',
      'Wildlife Sanctuary',
    ],
    correctIndex: 2,
    explanation: 'Ex-situ conservation protects species outside their natural habitat (e.g., seed banks, botanical gardens, zoos).',
  },
  {
    id: 'evs-u2-2',
    unit: 'Unit II',
    question: 'What does "carrying capacity" of an ecosystem refer to?',
    options: [
      'Total number of predators in a food web',
      'Maximum population size an environment can sustain indefinitely',
      'Annual rainfall received by a forest biome',
      'Rate of primary succession after a flood',
    ],
    correctIndex: 1,
    explanation: 'Carrying capacity is the maximum population an ecosystem can support given available food, water, habitat, and resources.',
  },
  {
    id: 'evs-u2-3',
    unit: 'Unit II',
    question: 'Protecting species within their natural habitats via National Parks and Biosphere Reserves is known as:',
    options: [
      'Ex-situ conservation',
      'In-situ conservation',
      'Cryopreservation',
      'Captive breeding',
    ],
    correctIndex: 1,
    explanation: 'In-situ conservation preserves organisms in their native ecosystems (National Parks, Sanctuaries, Biosphere Reserves).',
  },
  {
    id: 'evs-u2-4',
    unit: 'Unit II',
    question: 'The ability of an ecosystem to recover and return to equilibrium after a disturbance is called:',
    options: ['Bioaccumulation', 'Ecosystem resilience', 'Eutrophication', 'Biomagnification'],
    correctIndex: 1,
    explanation: 'Ecosystem resilience measures how quickly and effectively an ecosystem absorbs disturbance and restores homeostasis.',
  },
  {
    id: 'evs-u2-5',
    unit: 'Unit II',
    question: 'Why is India recognized as a mega-diverse nation?',
    options: [
      'It has only desert and tundra biomes',
      'It hosts high species richness and endemism across diverse biogeographic zones',
      'It has no endangered species',
      'All its forests are monoculture plantations',
    ],
    correctIndex: 1,
    explanation: 'India is one of the world’s mega-diverse countries due to rich biodiversity and multiple biodiversity hotspots.',
  },

  // Unit III: Social Issues, Legislation, and Practical Applications
  {
    id: 'evs-u3-1',
    unit: 'Unit III',
    question: 'In which year was the Environment (Protection) Act enacted in India?',
    options: ['1974', '1981', '1986', '1992'],
    correctIndex: 2,
    explanation: 'The Environment (Protection) Act was enacted in 1986 as an umbrella legislation for environmental protection in India.',
  },
  {
    id: 'evs-u3-2',
    unit: 'Unit III',
    question: 'Match the Indian environmental laws to their enactment years: Water Act and Air Act.',
    options: [
      'Water Act 1974, Air Act 1981',
      'Water Act 1981, Air Act 1974',
      'Water Act 1986, Air Act 1991',
      'Water Act 1972, Air Act 1986',
    ],
    correctIndex: 0,
    explanation: 'The Water (Prevention and Control of Pollution) Act was passed in 1974, and the Air Act in 1981.',
  },
  {
    id: 'evs-u3-3',
    unit: 'Unit III',
    question: 'What does PAP stand for in development–environment displacement and rehabilitation policies?',
    options: [
      'Protected Area Permit',
      'Project Affected People',
      'Pollution Abatement Program',
      'Public Awareness Plan',
    ],
    correctIndex: 1,
    explanation: 'PAP refers to Project Affected People who face displacement and require fair compensation and rehabilitation.',
  },
  {
    id: 'evs-u3-4',
    unit: 'Unit III',
    question: 'Which national framework outlines India’s major missions on solar energy, energy efficiency, and sustainable habitat?',
    options: [
      'National Action Plan on Climate Change (NAPCC)',
      'Montreal Protocol',
      'Basel Convention',
      'Ramsar Convention',
    ],
    correctIndex: 0,
    explanation: 'India’s NAPCC coordinates national missions including Solar Mission, Enhanced Energy Efficiency, and Green India.',
  },
  {
    id: 'evs-u3-5',
    unit: 'Unit III',
    question: 'Which Sustainable Development Goal (SDG) theme directly aligns with responsible business consumption and production?',
    options: [
      'SDG 12 (Responsible Consumption and Production)',
      'SDG 1 (No Poverty)',
      'SDG 4 (Quality Education)',
      'SDG 14 (Life Below Water) only',
    ],
    correctIndex: 0,
    explanation: 'SDG 12 focuses on sustainable consumption and production patterns across businesses and society.',
  },

  // Unit IV: Environmental Pollution, Waste Management, and Sustainable Development
  {
    id: 'evs-u4-1',
    unit: 'Unit IV',
    question: 'Which atmospheric pollutants are the primary cause of acid rain?',
    options: [
      'Methane and Argon',
      'Sulfur dioxide (SO₂) and Nitrogen oxides (NOₓ)',
      'Oxygen and Helium',
      'Ozone and Neon',
    ],
    correctIndex: 1,
    explanation: 'SO₂ and NOₓ react with atmospheric moisture to form sulfuric and nitric acids, causing acid rain.',
  },
  {
    id: 'evs-u4-2',
    unit: 'Unit IV',
    question: 'Depletion of the stratospheric ozone layer is mainly caused by:',
    options: [
      'Chlorofluorocarbons (CFCs) and halons',
      'Nitrogen gas',
      'Water vapour from rivers',
      'Biodegradable kitchen waste',
    ],
    correctIndex: 0,
    explanation: 'CFCs release chlorine radicals in the stratosphere that catalytically destroy ozone (O₃) molecules.',
  },
  {
    id: 'evs-u4-3',
    unit: 'Unit IV',
    question: 'Which gas is a major contributor to the enhanced greenhouse effect and global climate change?',
    options: ['Carbon dioxide (CO₂)', 'Argon', 'Neon', 'Hydrogen'],
    correctIndex: 0,
    explanation: 'Rising CO₂ (alongside methane and nitrous oxide) traps outgoing infrared radiation, driving global warming.',
  },
  {
    id: 'evs-u4-4',
    unit: 'Unit IV',
    question: 'In solid waste management, what is the preferred hierarchy order from most to least desirable?',
    options: [
      'Landfill → Burn → Reuse → Reduce',
      'Reduce → Reuse → Recycle → Safe Disposal',
      'Incineration → Dumping → Reduce → Recycle',
      'Ocean dumping → Landfill → Reuse',
    ],
    correctIndex: 1,
    explanation: 'Source reduction (Reduce), Reuse, and Recycling minimize waste volume before final safe disposal.',
  },
  {
    id: 'evs-u4-5',
    unit: 'Unit IV',
    question: 'Which Indian pollution episode is a classic example of an industrial man-made disaster?',
    options: [
      'Bhopal Gas Tragedy (1984)',
      'Bhuj Earthquake (2001)',
      '2004 Indian Ocean Tsunami',
      '2013 Uttarakhand Cloudburst',
    ],
    correctIndex: 0,
    explanation: 'The 1984 Bhopal Gas Tragedy (methyl isocyanate leak) is a landmark man-made industrial disaster in India.',
  },
];
