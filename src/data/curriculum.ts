export type ChapterList = string[];
export type SubjectMap = Record<string, { chapters: ChapterList }>;
export type StreamMap = Record<string, Record<string, { chapters: ChapterList }>>;

export const SEECurriculum: SubjectMap = {
  'Compulsory Mathematics': { chapters: ['Sets', 'Arithmetic', 'Mensuration', 'Algebra', 'Geometry', 'Statistics and Probability', 'Trigonometry', 'Coordinate Geometry'] },
  'Compulsory Science': { chapters: ['Measurement and Unit', 'Force', 'Pressure', 'Energy', 'Light', 'Sound', 'Current Electricity', 'Chemical Reaction', 'Classification of Living Organisms', 'Human Body Systems', 'Plant Biology', 'Environmental Science', 'Universe and Solar System'] },
  'Compulsory English': { chapters: ['Reading Comprehension', 'Grammar', 'Writing Skills - Essays', 'Writing Skills - Letters', 'Vocabulary', 'Literature'] },
  'Compulsory Nepali': { chapters: ['Gadya (गद्य)', 'Padya (पद्य)', 'Natak (नाटक)', 'Vyakaran (व्याकरण)', 'Nibandha (निबन्ध लेखन)', 'Patra Lekhan (पत्र लेखन)'] },
  'Social Studies': { chapters: ['Geography of Nepal', 'History of Nepal', 'Civics and Democracy', 'Economics', 'Global Issues', 'Environment and Disaster'] },
  'Optional Mathematics': { chapters: ['Algebra', 'Coordinate Geometry', 'Trigonometry', 'Statistics', 'Probability', 'Matrices', 'Vectors'] },
  'Computer Science': { chapters: ['Introduction to Computer', 'Number System', 'Boolean Algebra', 'Computer Software', 'Multimedia', 'Internet and Networking', 'Programming Concepts', 'Database'] }
};

export const Plus2Curriculum: StreamMap = {
  Science: {
    Physics: { chapters: ['Measurement', 'Vectors', 'Kinematics', 'Dynamics', 'Work Energy Power', 'Circular Motion', 'Gravitation', 'Elasticity', 'Fluid Mechanics', 'Heat and Temperature', 'Thermodynamics', 'Waves and Oscillation', 'Optics', 'Electricity', 'Magnetism', 'Modern Physics'] },
    Chemistry: { chapters: ['Language of Chemistry', 'Atomic Structure', 'Chemical Bonding', 'Oxidation and Reduction', 'Acids Bases and Salts', 'Periodic Table', 'Non-Metals', 'Metals', 'Organic Chemistry Introduction', 'Hydrocarbons', 'Haloalkanes', 'Alcohols', 'Aldehydes and Ketones', 'Carboxylic Acids', 'Applied Chemistry'] },
    Biology: { chapters: ['Biomolecules', 'Cell', 'Cell Division', 'Genetics', 'Evolution', 'Kingdom Monera and Virus', 'Kingdom Fungi', 'Kingdom Plantae', 'Kingdom Animalia', 'Human Physiology', 'Environmental Biology', 'Applied Biology'] },
    Mathematics: { chapters: ['Algebra', 'Trigonometry', 'Analytic Geometry - Straight Lines', 'Analytic Geometry - Conics', 'Vectors', 'Statistics', 'Probability', 'Differential Calculus', 'Integral Calculus', 'Differential Equations', 'Computational Methods'] },
    English: { chapters: ['Reading Comprehension', 'Grammar and Composition', 'Writing - Essays and Articles', 'Literature - Prose', 'Literature - Poetry', 'Literature - Drama'] }
  },
  Management: {
    'Business Studies': { chapters: ['Introduction to Business', 'Forms of Business Ownership', 'Management Functions', 'Marketing Management', 'Financial Management', 'Human Resource Management', 'Business Environment'] },
    Accountancy: { chapters: ['Introduction to Accounting', 'Accounting Concepts', 'Journal', 'Ledger', 'Trial Balance', 'Financial Statements', 'Bank Reconciliation', 'Non-Profit Organizations', 'Partnership Accounts'] },
    Economics: { chapters: ['Introduction to Economics', 'Consumer Theory - Demand', 'Producer Theory - Supply', 'Market Structure', 'National Income', 'Money and Banking', 'International Trade', 'Economic Development of Nepal'] },
    Mathematics: { chapters: ['Algebra', 'Financial Mathematics', 'Statistics', 'Probability', 'Linear Programming', 'Introduction to Calculus'] },
    English: { chapters: ['Reading Comprehension', 'Grammar and Composition', 'Business Writing', 'Literature - Prose', 'Literature - Poetry'] }
  },
  Humanities: {
    History: { chapters: ['Ancient History', 'Medieval History', 'Modern History', 'World Wars', 'History of Nepal', 'Contemporary World'] },
    'Political Science': { chapters: ['Political Concepts and Theories', 'Forms of Government', 'Nepali Political System', 'Constitution of Nepal', 'International Relations', 'Human Rights and Democracy'] },
    Sociology: { chapters: ['Introduction to Sociology', 'Culture and Society', 'Social Institutions', 'Social Stratification', 'Social Problems', 'Nepali Society'] },
    English: { chapters: ['Reading Comprehension', 'Grammar and Composition', 'Creative Writing', 'Literature - Prose', 'Literature - Poetry', 'Literature - Drama'] }
  }
};

export function getClassSubjects(userClass: 'SEE' | 'Plus2', stream?: string | null) {
  if (userClass === 'SEE') {
    return SEECurriculum;
  }

  if (stream && Plus2Curriculum[stream]) {
    return Plus2Curriculum[stream];
  }

  return {};
}

export function getChapters(userClass: 'SEE' | 'Plus2', subject: string, stream?: string | null) {
  const subjects = getClassSubjects(userClass, stream);
  return subjects[subject]?.chapters ?? [];
}

export function getDefaultSubject(userClass: 'SEE' | 'Plus2', stream?: string | null) {
  const subjects = getClassSubjects(userClass, stream);
  return Object.keys(subjects)[0] ?? '';
}

export function getFacultyOptions(userClass: 'SEE' | 'Plus2') {
  if (userClass === 'SEE') {
    return [];
  }

  return Object.keys(Plus2Curriculum);
}