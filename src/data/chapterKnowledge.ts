import { Plus2Curriculum, SEECurriculum } from './curriculum';

export interface ChapterKnowledgeQuestion {
  question: string;
  answer: string;
  explanation: string;
}

export interface ChapterKnowledge {
  userClass: 'SEE' | 'Plus2';
  stream: string | null;
  subject: string;
  chapter: string;
  shortConceptNotes: string;
  definitions: string[];
  examples: string[];
  formulas: string[];
  commonQuestions: string[];
  pastQuestions: ChapterKnowledgeQuestion[];
  keywords: string[];
}

export interface ChapterKnowledgeInput {
  userClass: 'SEE' | 'Plus2';
  stream?: string | null;
  subject: string;
  chapter: string;
}

interface TopicProfile {
  match: RegExp;
  shortConceptNotes: string;
  definitions: string[];
  examples: string[];
  formulas: string[];
  commonQuestions: string[];
  pastQuestions: ChapterKnowledgeQuestion[];
  keywords: string[];
}

const topicProfiles: TopicProfile[] = [
  {
    match: /sets?/i,
    shortConceptNotes: 'Sets group distinct objects together. Focus on element, subset, union, intersection, and complement.',
    definitions: ['Set: a well-defined collection of objects.', 'Subset: a set whose every element is also in another set.'],
    examples: ['Venn diagram of students who like math and science.', 'A set of prime numbers less than 10.'],
    formulas: ['n(A ∪ B) = n(A) + n(B) - n(A ∩ B)'],
    commonQuestions: ['Define set and subset.', 'Differentiate union and intersection.', 'Represent a simple set using roster form.'],
    pastQuestions: [
      {
        question: 'Define a set and give one example.',
        answer: 'A set is a well-defined collection of objects. Example: the set of vowels in the English alphabet.',
        explanation: 'A strong answer states the definition and one exact example.'
      },
      {
        question: 'Write the meaning of union and intersection of sets.',
        answer: 'Union combines all distinct elements from both sets, while intersection contains only the common elements.',
        explanation: 'These are the two most frequently tested set operations in basic exam questions.'
      }
    ],
    keywords: ['venn', 'subset', 'union', 'intersection', 'complement']
  },
  {
    match: /arithmetic/i,
    shortConceptNotes: 'Arithmetic is the study of numbers and calculations. Focus on fractions, ratios, percentage, profit-loss, and speed-time style applications.',
    definitions: ['Percentage: a number expressed out of 100.', 'Ratio: a comparison of two quantities of the same kind.'],
    examples: ['Finding 15% of a shopping bill.', 'Comparing boys and girls in a class using a ratio.'],
    formulas: ['Percentage = (part / whole) x 100', 'Speed = distance / time'],
    commonQuestions: ['Define ratio and percentage.', 'Solve a simple profit-loss question.', 'Use the speed-time-distance relation in one example.'],
    pastQuestions: [
      {
        question: 'What is percentage? Write one use of it.',
        answer: 'Percentage means a number out of 100. It is used in discounts, marks, and growth calculations.',
        explanation: 'A good answer gives the definition and one real-life use.'
      },
      {
        question: 'State the formula for speed and explain the symbols.',
        answer: 'Speed = distance / time, where distance is the path covered and time is the duration taken.',
        explanation: 'Formula questions usually want the relation plus the meaning of each symbol.'
      }
    ],
    keywords: ['percentage', 'ratio', 'profit', 'loss', 'speed', 'time', 'distance']
  },
  {
    match: /algebra/i,
    shortConceptNotes: 'Algebra uses letters and symbols to represent numbers. Focus on expressions, equations, identities, and factorization.',
    definitions: ['Variable: a symbol that can take different values.', 'Equation: a statement that two expressions are equal.'],
    examples: ['x + 5 = 12', 'a² - b² = (a - b)(a + b)'],
    formulas: ['(a + b)² = a² + 2ab + b²', '(a - b)² = a² - 2ab + b²'],
    commonQuestions: ['Define variable and equation.', 'Expand a square identity.', 'Solve a simple linear equation.'],
    pastQuestions: [
      {
        question: 'What is a variable in algebra?',
        answer: 'A variable is a letter or symbol used to represent an unknown or changing number.',
        explanation: 'The examiner wants the idea of a symbol that can vary, not a fixed value.'
      },
      {
        question: 'Expand (a + b)².',
        answer: '(a + b)² = a² + 2ab + b².',
        explanation: 'This is a standard identity used in many algebra questions.'
      }
    ],
    keywords: ['equation', 'identity', 'expression', 'factor', 'variable']
  },
  {
    match: /geometry|mensuration/i,
    shortConceptNotes: 'Geometry and mensuration study shapes, lines, angles, area, surface area, and volume. Most questions ask for definitions, formulas, and careful substitution.',
    definitions: ['Angle: the figure formed by two rays meeting at a common point.', 'Volume: the space occupied by a solid body.'],
    examples: ['Area of a rectangle using length and breadth.', 'Volume of a cuboid using length, breadth, and height.'],
    formulas: ['Area of triangle = 1/2 x base x height', 'Volume of cuboid = l x b x h', 'Area of circle = πr²'],
    commonQuestions: ['Define complementary and supplementary angles.', 'Find the area of a given shape.', 'Differentiate area and perimeter.'],
    pastQuestions: [
      {
        question: 'What is the sum of angles in a triangle?',
        answer: 'The sum of interior angles of a triangle is 180 degrees.',
        explanation: 'This is one of the most common geometry facts used in proofs and short answers.'
      },
      {
        question: 'How do you find the area of a rectangle?',
        answer: 'Area of a rectangle = length x breadth.',
        explanation: 'Use the correct unit and square the final unit.'
      }
    ],
    keywords: ['angle', 'triangle', 'circle', 'polygon', 'area', 'volume', 'perimeter']
  },
  {
    match: /trigonometry/i,
    shortConceptNotes: 'Trigonometry relates angles to side ratios in right-angled triangles. Focus on sine, cosine, tangent, and the identities built from them.',
    definitions: ['Sine: opposite / hypotenuse.', 'Cosine: adjacent / hypotenuse.'],
    examples: ['Using sin theta to find a side in a right triangle.', 'Comparing angles and sides in surveying problems.'],
    formulas: ['sin θ = opposite / hypotenuse', 'cos θ = adjacent / hypotenuse', 'tan θ = opposite / adjacent'],
    commonQuestions: ['Write the basic trigonometric ratios.', 'Find a side using a trigonometric ratio.', 'State one identity involving sine and cosine.'],
    pastQuestions: [
      {
        question: 'Write the formulas for sin, cos, and tan.',
        answer: 'sin θ = opposite / hypotenuse, cos θ = adjacent / hypotenuse, tan θ = opposite / adjacent.',
        explanation: 'These are the first formulas expected in a trigonometry answer.'
      },
      {
        question: 'What does trigonometry study?',
        answer: 'Trigonometry studies the relation between angles and sides of triangles, especially right-angled triangles.',
        explanation: 'A good definition should mention both angles and sides.'
      }
    ],
    keywords: ['sine', 'cosine', 'tangent', 'triangle', 'identity']
  },
  {
    match: /statistics|probability/i,
    shortConceptNotes: 'Statistics organizes and summarizes data, while probability measures how likely an event is. Focus on mean, median, mode, and basic probability rules.',
    definitions: ['Mean: sum of values divided by the number of values.', 'Probability: the likelihood that an event occurs.'],
    examples: ['Finding the mean score of five students.', 'Working out the chance of drawing a red ball from a bag.'],
    formulas: ['Probability = favorable outcomes / total outcomes', 'Mean = sum of observations / number of observations'],
    commonQuestions: ['Define mean, median, and mode.', 'State the probability formula.', 'Interpret a small data table.'],
    pastQuestions: [
      {
        question: 'What is probability?',
        answer: 'Probability is the measure of how likely an event is to happen.',
        explanation: 'State the meaning first, then mention the formula if needed.'
      },
      {
        question: 'Write the formula for mean.',
        answer: 'Mean = sum of observations / number of observations.',
        explanation: 'This is often used together with data interpretation questions.'
      }
    ],
    keywords: ['mean', 'median', 'mode', 'data', 'chance', 'event']
  },
  {
    match: /force|dynamics|kinematics|motion/i,
    shortConceptNotes: 'Motion chapters explain how objects move and why their motion changes. Focus on force, velocity, acceleration, and the standard equations of motion.',
    definitions: ['Force: a push or pull that can change the state of motion.', 'Acceleration: the rate of change of velocity with time.'],
    examples: ['Pushing a trolley to start it moving.', 'A car speeding up on a straight road.'],
    formulas: ['F = ma', 'v = u + at', 's = ut + 1/2 at²'],
    commonQuestions: ['Define force and acceleration.', 'State Newton’s second law.', 'Write one equation of motion.'],
    pastQuestions: [
      {
        question: 'State Newton’s second law.',
        answer: 'The acceleration produced in a body is directly proportional to the force applied and inversely proportional to its mass.',
        explanation: 'This law is usually written with the relation F = ma.'
      },
      {
        question: 'What is acceleration?',
        answer: 'Acceleration is the rate of change of velocity with time.',
        explanation: 'This definition is the core of kinematics questions.'
      }
    ],
    keywords: ['newton', 'mass', 'acceleration', 'motion', 'velocity']
  },
  {
    match: /pressure|fluid mechanics/i,
    shortConceptNotes: 'Pressure is force acting on a unit area. In fluids, pressure changes with depth and explains hydraulics, buoyancy, and atmospheric pressure.',
    definitions: ['Pressure: force per unit area.', 'Density: mass per unit volume.'],
    examples: ['A sharp knife cuts better than a blunt one.', 'Water pressure increasing with depth.'],
    formulas: ['P = F / A', 'ρ = m / V', 'p = ρgh'],
    commonQuestions: ['Define pressure and density.', 'Explain why a sharp object cuts better.', 'State one formula related to fluid pressure.'],
    pastQuestions: [
      {
        question: 'What is pressure?',
        answer: 'Pressure is the force acting on unit area.',
        explanation: 'The answer should show that pressure depends on both force and area.'
      },
      {
        question: 'Why does a sharp knife cut better than a blunt knife?',
        answer: 'A sharp knife has a smaller area, so the same force produces greater pressure.',
        explanation: 'This is a standard application of pressure = force / area.'
      }
    ],
    keywords: ['area', 'density', 'fluid', 'hydraulic', 'depth']
  },
  {
    match: /energy|work power/i,
    shortConceptNotes: 'Energy is the capacity to do work. Work, energy, and power questions usually focus on the relation between force, displacement, time, and useful output.',
    definitions: ['Work: force applied through a distance.', 'Power: rate of doing work.'],
    examples: ['Lifting a bucket from a well.', 'An electric bulb converting electrical energy into light and heat.'],
    formulas: ['W = F x s', 'P = W / t', 'KE = 1/2 mv²'],
    commonQuestions: ['Define work and power.', 'State one formula for kinetic energy.', 'Explain energy conversion in a real device.'],
    pastQuestions: [
      {
        question: 'What is power?',
        answer: 'Power is the rate at which work is done.',
        explanation: 'Mentioning the relation to time strengthens the answer.'
      },
      {
        question: 'Write one formula for kinetic energy.',
        answer: 'KE = 1/2 mv².',
        explanation: 'This formula is often expected when the chapter asks about energy types.'
      }
    ],
    keywords: ['work', 'power', 'energy', 'kinetic', 'potential', 'conversion']
  },
  {
    match: /light|optics/i,
    shortConceptNotes: 'Light explains reflection, refraction, and image formation. Focus on ray diagrams, mirrors, lenses, and the way light travels through different media.',
    definitions: ['Reflection: bouncing back of light from a surface.', 'Refraction: bending of light when it moves from one medium to another.'],
    examples: ['Image in a plane mirror.', 'A pencil appearing bent in water.'],
    formulas: ['1 / f = 1 / v + 1 / u', 'n = sin i / sin r'],
    commonQuestions: ['Define reflection and refraction.', 'Differentiate concave and convex lenses or mirrors.', 'Draw or explain a simple ray diagram.'],
    pastQuestions: [
      {
        question: 'What is refraction of light?',
        answer: 'Refraction is the bending of light when it passes from one medium to another.',
        explanation: 'This is a direct conceptual definition question.'
      },
      {
        question: 'Why does a pencil look bent in water?',
        answer: 'Because light changes direction when it moves from water to air, creating refraction.',
        explanation: 'Use a real-life example to show understanding of refraction.'
      }
    ],
    keywords: ['mirror', 'lens', 'refraction', 'reflection', 'ray']
  },
  {
    match: /electricity|current electricity/i,
    shortConceptNotes: 'Electricity explains the flow of charge in circuits. Focus on current, potential difference, resistance, and how series and parallel circuits behave.',
    definitions: ['Current: the rate of flow of electric charge.', 'Resistance: the opposition to the flow of current.'],
    examples: ['A battery-bulb-switch circuit.', 'House wiring with parallel branches.'],
    formulas: ['V = IR', 'P = VI', 'Q = It'],
    commonQuestions: ['State Ohm’s law.', 'Differentiate series and parallel circuits.', 'Define current and resistance.'],
    pastQuestions: [
      {
        question: 'State Ohm’s law.',
        answer: 'At constant temperature, current through a conductor is directly proportional to the potential difference across it.',
        explanation: 'The mathematical form is V = IR.'
      },
      {
        question: 'What is electric current?',
        answer: 'Electric current is the rate of flow of electric charge.',
        explanation: 'A short definition is usually enough, but mentioning charge flow makes it precise.'
      }
    ],
    keywords: ['ohm', 'current', 'voltage', 'resistance', 'circuit', 'series', 'parallel']
  },
  {
    match: /chemic|reaction|bonding|metals|non-metals|acids|bases|salts|oxidation|reduction|organic|hydrocarbon/i,
    shortConceptNotes: 'This chemistry group explains how atoms combine, how substances react, and how reaction patterns are classified. Focus on symbols, valency, ions, and reaction change.',
    definitions: ['Atom: the smallest unit of an element that retains its properties.', 'Chemical reaction: a process that changes reactants into new products.'],
    examples: ['Rusting of iron.', 'Neutralization of an acid and a base.'],
    formulas: ['Use the balanced chemical equation given in the chapter.', 'moles = mass / molar mass'],
    commonQuestions: ['Define atom and molecule.', 'Balance a simple chemical equation.', 'Explain oxidation or reduction in one line.'],
    pastQuestions: [
      {
        question: 'What is a chemical reaction?',
        answer: 'A chemical reaction is a process in which reactants change into new substances called products.',
        explanation: 'The answer should show that new substances are formed.'
      },
      {
        question: 'What is an atom?',
        answer: 'An atom is the smallest unit of an element that still retains the properties of that element.',
        explanation: 'This definition works across most chemistry chapters.'
      }
    ],
    keywords: ['atom', 'molecule', 'ion', 'acid', 'base', 'salt', 'reaction', 'oxide']
  },
  {
    match: /cell|genetics|evolution|kingdom|human physiology|body systems|plant biology|biomolecules/i,
    shortConceptNotes: 'Biology chapters focus on living systems, structures, and functions. Start with the basic definition, then mention parts, processes, and one real example.',
    definitions: ['Cell: the basic structural and functional unit of life.', 'Tissue: a group of similar cells performing a common function.'],
    examples: ['Plant and animal cells.', 'Human digestion or respiration as a system example.'],
    formulas: [],
    commonQuestions: ['Define cell or tissue.', 'Explain one function of a body system.', 'Differentiate plant and animal cells or structures.'],
    pastQuestions: [
      {
        question: 'What is a cell?',
        answer: 'A cell is the basic structural and functional unit of life.',
        explanation: 'Biology definitions should be short, precise, and easy to memorize.'
      },
      {
        question: 'Why is the cell called the basic unit of life?',
        answer: 'Because all living organisms are made of cells and all life processes happen within cells.',
        explanation: 'This explanation connects structure and function.'
      }
    ],
    keywords: ['cell', 'tissue', 'organ', 'system', 'genetics', 'evolution', 'plant', 'animal']
  },
  {
    match: /measurement|unit/i,
    shortConceptNotes: 'Measurement and units teach how to express physical quantities correctly. Focus on SI units, conversion, and reading instruments accurately.',
    definitions: ['Measurement: comparing an unknown quantity with a standard unit.', 'SI unit: the internationally accepted standard unit.'],
    examples: ['Measuring length in metres.', 'Converting centimetres to metres.'],
    formulas: ['1 km = 1000 m', '1 m = 100 cm', '1 kg = 1000 g'],
    commonQuestions: ['Define measurement and SI unit.', 'Convert one unit into another.', 'Name the unit of a physical quantity.'],
    pastQuestions: [
      {
        question: 'What is an SI unit?',
        answer: 'An SI unit is the standard unit used internationally for measuring a physical quantity.',
        explanation: 'The answer should stress standardization and international use.'
      },
      {
        question: 'Why are units important in measurement?',
        answer: 'Units make measurements meaningful, comparable, and universally understandable.',
        explanation: 'This is a common short concept question.'
      }
    ],
    keywords: ['si', 'unit', 'conversion', 'length', 'mass', 'time']
  },
  {
    match: /waves|oscillation|sound/i,
    shortConceptNotes: 'Wave chapters explain how disturbances travel and transfer energy. Focus on amplitude, frequency, wavelength, time period, and the speed relation.',
    definitions: ['Wave: a disturbance that transfers energy without transferring matter permanently.', 'Frequency: the number of oscillations per second.'],
    examples: ['Sound from a tuning fork.', 'Ripples on water after a stone is dropped.'],
    formulas: ['v = fλ', 'T = 1 / f'],
    commonQuestions: ['Define wave and frequency.', 'State the wave speed relation.', 'Differentiate sound waves and light waves.'],
    pastQuestions: [
      {
        question: 'What is frequency?',
        answer: 'Frequency is the number of complete oscillations per second.',
        explanation: 'It is measured in hertz (Hz).'
      },
      {
        question: 'Write the relation between wave speed, frequency, and wavelength.',
        answer: 'v = fλ.',
        explanation: 'This is the core formula in wave questions.'
      }
    ],
    keywords: ['frequency', 'wavelength', 'oscillation', 'sound', 'wave', 'amplitude']
  },
  {
    match: /heat|temperature|thermodynamics/i,
    shortConceptNotes: 'Thermal physics studies heat, temperature, and energy transfer. Focus on specific heat, thermal equilibrium, and how heat moves from hotter to colder bodies.',
    definitions: ['Heat: energy transferred because of temperature difference.', 'Temperature: a measure of the degree of hotness of a body.'],
    examples: ['A metal spoon getting hot in soup.', 'Water warming on a stove.'],
    formulas: ['Q = mcΔT'],
    commonQuestions: ['Define heat and temperature.', 'State the specific heat formula.', 'Explain conduction, convection, or radiation.'],
    pastQuestions: [
      {
        question: 'What is heat?',
        answer: 'Heat is the energy transferred from a body at higher temperature to a body at lower temperature.',
        explanation: 'The direction of transfer is the important part of the definition.'
      },
      {
        question: 'Write the formula for heat absorbed or released.',
        answer: 'Q = mcΔT.',
        explanation: 'This formula appears in many numerical questions on temperature change.'
      }
    ],
    keywords: ['heat', 'temperature', 'specific heat', 'conduction', 'convection', 'radiation']
  }
];

export function getChapterKnowledge(input: ChapterKnowledgeInput): ChapterKnowledge {
  const base = createTopicProfile(input.subject, input.chapter);
  return buildChapterKnowledge(input, base);
}

export function buildChapterKnowledgeIndex() {
  const index = new Map<string, ChapterKnowledge>();

  for (const [subject, { chapters }] of Object.entries(SEECurriculum)) {
    for (const chapter of chapters) {
      const entry = getChapterKnowledge({ userClass: 'SEE', subject, chapter, stream: null });
      index.set(chapterKnowledgeKey('SEE', null, subject, chapter), entry);
    }
  }

  for (const [stream, subjects] of Object.entries(Plus2Curriculum)) {
    for (const [subject, { chapters }] of Object.entries(subjects)) {
      for (const chapter of chapters) {
        const entry = getChapterKnowledge({ userClass: 'Plus2', stream, subject, chapter });
        index.set(chapterKnowledgeKey('Plus2', stream, subject, chapter), entry);
      }
    }
  }

  return index;
}

function createTopicProfile(subject: string, chapter: string): Partial<ChapterKnowledge> {
  const normalized = `${subject} ${chapter}`;
  return topicProfiles.find((entry) => entry.match.test(normalized)) ?? {};
}

function buildChapterKnowledge(input: ChapterKnowledgeInput, profile: Partial<ChapterKnowledge>): ChapterKnowledge {
  return {
    userClass: input.userClass,
    stream: input.stream ?? null,
    subject: input.subject,
    chapter: input.chapter,
    shortConceptNotes:
      profile.shortConceptNotes ??
      `${input.chapter} is a core topic in ${input.subject}. Start with the main idea, then one definition or example, and finally a small exam-style application.`,
    definitions:
      profile.definitions ??
      [`${input.chapter}: the part of ${input.subject} that focuses on the chapter's main ideas and applications.`, 'Key term: a word or symbol that carries the main meaning in this chapter.'],
    examples:
      profile.examples ??
      [`Example 1: a simple textbook case from ${input.chapter}.`, `Example 2: a real-life use of ${input.chapter} in ${input.subject}.`],
    formulas: profile.formulas ?? [],
    commonQuestions:
      profile.commonQuestions ??
      [`What is ${input.chapter}?`, `Give one example from ${input.chapter}.`, `How is ${input.chapter} used in an exam question?`],
    pastQuestions: profile.pastQuestions ?? buildGenericPastQuestions(input.subject, input.chapter),
    keywords: buildKeywords(input.subject, input.chapter, profile.keywords ?? [])
  };
}

function buildGenericPastQuestions(subject: string, chapter: string): ChapterKnowledgeQuestion[] {
  return [
    {
      question: `What is the main idea of ${chapter}?`,
      answer: `${chapter} is a core topic in ${subject}. Start with the definition, then add one clear example.`,
      explanation: 'This checks whether the learner can explain the chapter in one clean answer.'
    },
    {
      question: `Give one exam-style use of ${chapter}.`,
      answer: `A good answer should connect ${chapter} to a chapter-relevant example, formula, or process.`,
      explanation: 'This encourages application instead of memorized lines only.'
    }
  ];
}

function buildKeywords(subject: string, chapter: string, extraKeywords: string[]) {
  const tokens = `${subject} ${chapter}`
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .split(' ')
    .map((token) => token.trim())
    .filter(Boolean);

  return Array.from(new Set([...tokens, ...extraKeywords.map((keyword) => keyword.toLowerCase())]));
}

export function chapterKnowledgeKey(userClass: 'SEE' | 'Plus2', stream: string | null | undefined, subject: string, chapter: string) {
  return [userClass, stream ?? '', subject.trim().toLowerCase(), chapter.trim().toLowerCase()].join('::');
}
