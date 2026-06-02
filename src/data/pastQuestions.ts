export interface PastQuestion {
  id: string;
  userClass: 'SEE' | 'Plus2';
  stream?: string;
  subject: string;
  chapter: string;
  topic: string;
  question: string;
  answer?: string;
  marks: number;
  examYear: number;
  examYearBS: string;
  board: string;
  type: 'short' | 'long' | 'very_short' | 'mcq' | 'numerical';
  difficulty: 'easy' | 'medium' | 'hard';
}

// SEE Compulsory Mathematics Past Questions (2067-2080 BS / 2010-2024 AD)
const seeMath: PastQuestion[] = [
  { id: 'see-math-001', userClass: 'SEE', subject: 'Compulsory Mathematics', chapter: 'Set', topic: 'Set Operations', question: 'If A = {1, 2, 3, 4} and B = {3, 4, 5, 6}, find A∪B and A∩B.', marks: 2, examYear: 2023, examYearBS: '2080', board: 'NEB', type: 'short', difficulty: 'easy' },
  { id: 'see-math-002', userClass: 'SEE', subject: 'Compulsory Mathematics', chapter: 'Set', topic: 'Venn Diagram', question: 'In a survey of 100 students, 60 like football, 40 like cricket and 20 like both. Draw a Venn diagram and find how many like neither.', marks: 4, examYear: 2023, examYearBS: '2080', board: 'NEB', type: 'long', difficulty: 'medium' },
  { id: 'see-math-003', userClass: 'SEE', subject: 'Compulsory Mathematics', chapter: 'Set', topic: 'Cardinality', question: 'If n(U) = 100, n(A) = 50, n(B) = 60, n(A∩B) = 20, find n(A∪B) and n_o(A).', marks: 3, examYear: 2022, examYearBS: '2079', board: 'NEB', type: 'short', difficulty: 'medium' },
  { id: 'see-math-004', userClass: 'SEE', subject: 'Compulsory Mathematics', chapter: 'Set', topic: 'Venn Diagram', question: 'In a class of 50 students, 30 passed in Mathematics, 25 passed in Science and 10 passed in both. Using Venn diagram, find how many passed in at least one subject.', marks: 4, examYear: 2021, examYearBS: '2078', board: 'NEB', type: 'long', difficulty: 'medium' },
  { id: 'see-math-005', userClass: 'SEE', subject: 'Compulsory Mathematics', chapter: 'Arithmetic', topic: 'Profit and Loss', question: 'A shopkeeper bought an article for Rs. 500 and sold it at 20% profit. Find the selling price.', marks: 2, examYear: 2023, examYearBS: '2080', board: 'NEB', type: 'short', difficulty: 'easy' },
  { id: 'see-math-006', userClass: 'SEE', subject: 'Compulsory Mathematics', chapter: 'Arithmetic', topic: 'Compound Interest', question: 'Find the compound amount and compound interest on Rs. 10,000 for 2 years at 10% per annum compounded annually.', marks: 4, examYear: 2022, examYearBS: '2079', board: 'NEB', type: 'long', difficulty: 'medium' },
  { id: 'see-math-007', userClass: 'SEE', subject: 'Compulsory Mathematics', chapter: 'Arithmetic', topic: 'Compound Interest', question: 'The compound interest on a sum for 2 years at 10% per annum is Rs. 2100. Find the principal.', marks: 4, examYear: 2021, examYearBS: '2078', board: 'NEB', type: 'long', difficulty: 'hard' },
  { id: 'see-math-008', userClass: 'SEE', subject: 'Compulsory Mathematics', chapter: 'Arithmetic', topic: 'Discount and VAT', question: 'The marked price of a watch is Rs. 5000. If 10% discount is allowed and 13% VAT is added, find the price including VAT.', marks: 3, examYear: 2023, examYearBS: '2080', board: 'NEB', type: 'short', difficulty: 'medium' },
  { id: 'see-math-009', userClass: 'SEE', subject: 'Compulsory Mathematics', chapter: 'Algebra', topic: 'Factorization', question: 'Factorize: x² - 5x + 6', marks: 2, examYear: 2023, examYearBS: '2080', board: 'NEB', type: 'short', difficulty: 'easy' },
  { id: 'see-math-010', userClass: 'SEE', subject: 'Compulsory Mathematics', chapter: 'Algebra', topic: 'HCF and LCM', question: 'Find the HCF of (x² - 4) and (x² + 4x + 4).', marks: 3, examYear: 2022, examYearBS: '2079', board: 'NEB', type: 'short', difficulty: 'medium' },
  { id: 'see-math-011', userClass: 'SEE', subject: 'Compulsory Mathematics', chapter: 'Algebra', topic: 'Simultaneous Equations', question: 'Solve: 2x + 3y = 12 and 3x - y = 7', marks: 4, examYear: 2021, examYearBS: '2078', board: 'NEB', type: 'long', difficulty: 'medium' },
  { id: 'see-math-012', userClass: 'SEE', subject: 'Compulsory Mathematics', chapter: 'Algebra', topic: 'Quadratic Equations', question: 'Solve: x² - 7x + 12 = 0', marks: 3, examYear: 2020, examYearBS: '2077', board: 'NEB', type: 'short', difficulty: 'medium' },
  { id: 'see-math-013', userClass: 'SEE', subject: 'Compulsory Mathematics', chapter: 'Geometry', topic: 'Circle Theorems', question: 'Prove that the angle at the centre is double the angle at the circumference standing on the same arc.', marks: 5, examYear: 2023, examYearBS: '2080', board: 'NEB', type: 'long', difficulty: 'hard' },
  { id: 'see-math-014', userClass: 'SEE', subject: 'Compulsory Mathematics', chapter: 'Geometry', topic: 'Triangles', question: 'Prove that the sum of angles of a triangle is 180°.', marks: 4, examYear: 2022, examYearBS: '2079', board: 'NEB', type: 'long', difficulty: 'medium' },
  { id: 'see-math-015', userClass: 'SEE', subject: 'Compulsory Mathematics', chapter: 'Geometry', topic: 'Parallelogram', question: 'Prove that the diagonals of a parallelogram bisect each other.', marks: 5, examYear: 2019, examYearBS: '2076', board: 'NEB', type: 'long', difficulty: 'hard' },
  { id: 'see-math-016', userClass: 'SEE', subject: 'Compulsory Mathematics', chapter: 'Mensuration', topic: 'Surface Area and Volume', question: 'Find the total surface area and volume of a cylinder with radius 7 cm and height 10 cm.', marks: 4, examYear: 2023, examYearBS: '2080', board: 'NEB', type: 'long', difficulty: 'medium' },
  { id: 'see-math-017', userClass: 'SEE', subject: 'Compulsory Mathematics', chapter: 'Mensuration', topic: 'Combined Solids', question: 'A solid is formed by joining a hemisphere of radius 7 cm on top of a cylinder of same radius and height 10 cm. Find its total surface area.', marks: 5, examYear: 2022, examYearBS: '2079', board: 'NEB', type: 'long', difficulty: 'hard' },
  { id: 'see-math-018', userClass: 'SEE', subject: 'Compulsory Mathematics', chapter: 'Trigonometry', topic: 'Height and Distance', question: 'The angle of elevation of the top of a tower from a point 30 m away from its base is 60°. Find the height of the tower.', marks: 4, examYear: 2023, examYearBS: '2080', board: 'NEB', type: 'long', difficulty: 'medium' },
  { id: 'see-math-019', userClass: 'SEE', subject: 'Compulsory Mathematics', chapter: 'Trigonometry', topic: 'Trigonometric Identities', question: 'Prove that: (sin²A + cos²A) = 1', marks: 2, examYear: 2021, examYearBS: '2078', board: 'NEB', type: 'short', difficulty: 'easy' },
  { id: 'see-math-020', userClass: 'SEE', subject: 'Compulsory Mathematics', chapter: 'Statistics', topic: 'Mean Median Mode', question: 'Find the mean, median and mode of: 2, 3, 5, 7, 5, 3, 5, 8, 5', marks: 4, examYear: 2023, examYearBS: '2080', board: 'NEB', type: 'long', difficulty: 'medium' },
  { id: 'see-math-021', userClass: 'SEE', subject: 'Compulsory Mathematics', chapter: 'Statistics', topic: 'Probability', question: 'A bag contains 3 red and 5 blue balls. If a ball is drawn at random, find the probability of getting a red ball.', marks: 2, examYear: 2022, examYearBS: '2079', board: 'NEB', type: 'short', difficulty: 'easy' },
  { id: 'see-math-022', userClass: 'SEE', subject: 'Compulsory Mathematics', chapter: 'Coordinate Geometry', topic: 'Distance Formula', question: 'Find the distance between points A(2, 3) and B(5, 7).', marks: 2, examYear: 2023, examYearBS: '2080', board: 'NEB', type: 'short', difficulty: 'easy' },
  { id: 'see-math-023', userClass: 'SEE', subject: 'Compulsory Mathematics', chapter: 'Coordinate Geometry', topic: 'Equation of Line', question: 'Find the equation of a line passing through (2, 3) with slope 4.', marks: 3, examYear: 2021, examYearBS: '2078', board: 'NEB', type: 'short', difficulty: 'medium' },
  { id: 'see-math-024', userClass: 'SEE', subject: 'Compulsory Mathematics', chapter: 'Transformation', topic: 'Reflection', question: 'Find the image of point P(3, 4) when reflected about the x-axis.', marks: 2, examYear: 2020, examYearBS: '2077', board: 'NEB', type: 'short', difficulty: 'easy' },
  { id: 'see-math-025', userClass: 'SEE', subject: 'Compulsory Mathematics', chapter: 'Transformation', topic: 'Rotation', question: 'Find the image of A(2, 3) when rotated through 90° about origin in positive direction.', marks: 3, examYear: 2019, examYearBS: '2076', board: 'NEB', type: 'short', difficulty: 'medium' },
  { id: 'see-math-026', userClass: 'SEE', subject: 'Compulsory Mathematics', chapter: 'Set', topic: 'Venn Diagram', question: 'In a group of 80 people, 50 speak Nepali, 35 speak English and 15 speak both. Using Venn diagram find those who speak Nepali only.', marks: 4, examYear: 2018, examYearBS: '2075', board: 'NEB', type: 'long', difficulty: 'medium' },
  { id: 'see-math-027', userClass: 'SEE', subject: 'Compulsory Mathematics', chapter: 'Arithmetic', topic: 'Simple Interest', question: 'Find the simple interest on Rs. 50,000 for 3 years at the rate of 12% per annum.', marks: 2, examYear: 2017, examYearBS: '2074', board: 'NEB', type: 'short', difficulty: 'easy' },
  { id: 'see-math-028', userClass: 'SEE', subject: 'Compulsory Mathematics', chapter: 'Arithmetic', topic: 'Ratio and Proportion', question: 'Divide Rs. 3600 in the ratio 2:3:4.', marks: 2, examYear: 2016, examYearBS: '2073', board: 'NEB', type: 'short', difficulty: 'easy' },
  { id: 'see-math-029', userClass: 'SEE', subject: 'Compulsory Mathematics', chapter: 'Algebra', topic: 'Indices', question: 'Simplify: (2^3 × 2^4) / 2^5', marks: 2, examYear: 2015, examYearBS: '2072', board: 'NEB', type: 'short', difficulty: 'easy' },
  { id: 'see-math-030', userClass: 'SEE', subject: 'Compulsory Mathematics', chapter: 'Mensuration', topic: 'Cone', question: 'Find the curved surface area and volume of a cone with radius 7 cm and slant height 14 cm.', marks: 4, examYear: 2014, examYearBS: '2071', board: 'NEB', type: 'long', difficulty: 'medium' },
];

// SEE Science Past Questions
const seeScience: PastQuestion[] = [
  { id: 'see-sci-001', userClass: 'SEE', subject: 'Science', chapter: 'Force', topic: 'Newton Laws', question: 'State Newton\'s second law of motion and derive F = ma.', marks: 4, examYear: 2023, examYearBS: '2080', board: 'NEB', type: 'long', difficulty: 'medium' },
  { id: 'see-sci-002', userClass: 'SEE', subject: 'Science', chapter: 'Force', topic: 'Gravity', question: 'What is acceleration due to gravity? The mass of earth is 6×10²⁴ kg and radius is 6400 km. Calculate g.', marks: 4, examYear: 2022, examYearBS: '2079', board: 'NEB', type: 'long', difficulty: 'hard' },
  { id: 'see-sci-003', userClass: 'SEE', subject: 'Science', chapter: 'Force', topic: 'Pressure', question: 'Define pressure. Why is it easier to cut with a sharp knife than a blunt one?', marks: 3, examYear: 2021, examYearBS: '2078', board: 'NEB', type: 'short', difficulty: 'medium' },
  { id: 'see-sci-004', userClass: 'SEE', subject: 'Science', chapter: 'Light', topic: 'Reflection', question: 'State the laws of reflection of light. Draw a ray diagram showing reflection from a plane mirror.', marks: 4, examYear: 2023, examYearBS: '2080', board: 'NEB', type: 'long', difficulty: 'medium' },
  { id: 'see-sci-005', userClass: 'SEE', subject: 'Science', chapter: 'Light', topic: 'Lens', question: 'Differentiate between convex and concave lens. An object is placed 20 cm from a convex lens of focal length 10 cm. Find image distance.', marks: 5, examYear: 2022, examYearBS: '2079', board: 'NEB', type: 'long', difficulty: 'hard' },
  { id: 'see-sci-006', userClass: 'SEE', subject: 'Science', chapter: 'Electricity', topic: 'Ohms Law', question: 'State Ohm\'s law. A current of 2A flows through a resistance of 5 ohms. Find the potential difference.', marks: 3, examYear: 2023, examYearBS: '2080', board: 'NEB', type: 'short', difficulty: 'medium' },
  { id: 'see-sci-007', userClass: 'SEE', subject: 'Science', chapter: 'Electricity', topic: 'Electric Circuit', question: 'Three resistances 2Ω, 3Ω and 6Ω are connected in parallel. Find the equivalent resistance.', marks: 4, examYear: 2021, examYearBS: '2078', board: 'NEB', type: 'long', difficulty: 'medium' },
  { id: 'see-sci-008', userClass: 'SEE', subject: 'Science', chapter: 'Chemical Reactions', topic: 'Acid Base', question: 'What is neutralization reaction? Write a balanced equation for reaction between HCl and NaOH.', marks: 3, examYear: 2023, examYearBS: '2080', board: 'NEB', type: 'short', difficulty: 'medium' },
  { id: 'see-sci-009', userClass: 'SEE', subject: 'Science', chapter: 'Chemical Reactions', topic: 'Types of Reactions', question: 'What is oxidation and reduction? Give two examples of each.', marks: 4, examYear: 2022, examYearBS: '2079', board: 'NEB', type: 'long', difficulty: 'medium' },
  { id: 'see-sci-010', userClass: 'SEE', subject: 'Science', chapter: 'Metal and Non-Metal', topic: 'Properties', question: 'Write any four differences between metals and non-metals with examples.', marks: 4, examYear: 2023, examYearBS: '2080', board: 'NEB', type: 'long', difficulty: 'easy' },
  { id: 'see-sci-011', userClass: 'SEE', subject: 'Science', chapter: 'Classification of Living Things', topic: 'Taxonomy', question: 'What is the binomial nomenclature? Write the scientific name of human being and frog.', marks: 3, examYear: 2022, examYearBS: '2079', board: 'NEB', type: 'short', difficulty: 'easy' },
  { id: 'see-sci-012', userClass: 'SEE', subject: 'Science', chapter: 'Human Body', topic: 'Digestive System', question: 'Describe the process of digestion of food in the human stomach with a diagram.', marks: 5, examYear: 2023, examYearBS: '2080', board: 'NEB', type: 'long', difficulty: 'medium' },
  { id: 'see-sci-013', userClass: 'SEE', subject: 'Science', chapter: 'Human Body', topic: 'Circulatory System', question: 'Draw a well-labeled diagram of human heart and explain double circulation.', marks: 5, examYear: 2021, examYearBS: '2078', board: 'NEB', type: 'long', difficulty: 'hard' },
  { id: 'see-sci-014', userClass: 'SEE', subject: 'Science', chapter: 'Reproduction', topic: 'Human Reproduction', question: 'Describe the process of fertilization in human beings.', marks: 4, examYear: 2022, examYearBS: '2079', board: 'NEB', type: 'long', difficulty: 'medium' },
  { id: 'see-sci-015', userClass: 'SEE', subject: 'Science', chapter: 'Earth and Space', topic: 'Solar System', question: 'What are the differences between stars and planets? Name the planets in our solar system.', marks: 3, examYear: 2023, examYearBS: '2080', board: 'NEB', type: 'short', difficulty: 'easy' },
  { id: 'see-sci-016', userClass: 'SEE', subject: 'Science', chapter: 'Earth and Space', topic: 'Eclipse', question: 'What is solar eclipse? With a diagram explain how solar eclipse occurs.', marks: 4, examYear: 2020, examYearBS: '2077', board: 'NEB', type: 'long', difficulty: 'medium' },
  { id: 'see-sci-017', userClass: 'SEE', subject: 'Science', chapter: 'Environment', topic: 'Ecosystem', question: 'What is food chain? Draw a food chain of pond ecosystem with four trophic levels.', marks: 4, examYear: 2019, examYearBS: '2076', board: 'NEB', type: 'long', difficulty: 'medium' },
  { id: 'see-sci-018', userClass: 'SEE', subject: 'Science', chapter: 'Magnetism', topic: 'Electromagnetic Induction', question: 'State Faraday\'s law of electromagnetic induction. How does a generator work?', marks: 4, examYear: 2023, examYearBS: '2080', board: 'NEB', type: 'long', difficulty: 'hard' },
  { id: 'see-sci-019', userClass: 'SEE', subject: 'Science', chapter: 'Wave', topic: 'Sound', question: 'What is echo? Under what conditions is echo heard? Calculate the minimum distance for echo if speed of sound is 340 m/s.', marks: 4, examYear: 2022, examYearBS: '2079', board: 'NEB', type: 'long', difficulty: 'medium' },
  { id: 'see-sci-020', userClass: 'SEE', subject: 'Science', chapter: 'Carbon Compounds', topic: 'Hydrocarbons', question: 'What is homologous series? Write the molecular formula and structural formula of first three members of alkane series.', marks: 4, examYear: 2021, examYearBS: '2078', board: 'NEB', type: 'long', difficulty: 'medium' },
];

// Plus2 Physics Past Questions (Science Stream)
const plus2Physics: PastQuestion[] = [
  { id: 'p2-phy-001', userClass: 'Plus2', stream: 'Science', subject: 'Physics', chapter: 'Mechanics', topic: 'Projectile Motion', question: 'Derive the expression for the range and maximum height of a projectile thrown at angle θ with horizontal.', marks: 5, examYear: 2023, examYearBS: '2080', board: 'NEB', type: 'long', difficulty: 'hard' },
  { id: 'p2-phy-002', userClass: 'Plus2', stream: 'Science', subject: 'Physics', chapter: 'Mechanics', topic: 'Newtons Laws', question: 'State and prove the law of conservation of linear momentum.', marks: 5, examYear: 2022, examYearBS: '2079', board: 'NEB', type: 'long', difficulty: 'hard' },
  { id: 'p2-phy-003', userClass: 'Plus2', stream: 'Science', subject: 'Physics', chapter: 'Mechanics', topic: 'Work Energy', question: 'State work-energy theorem and prove it for a variable force.', marks: 5, examYear: 2021, examYearBS: '2078', board: 'NEB', type: 'long', difficulty: 'hard' },
  { id: 'p2-phy-004', userClass: 'Plus2', stream: 'Science', subject: 'Physics', chapter: 'Heat', topic: 'Kinetic Theory of Gases', question: 'Derive the expression for pressure exerted by an ideal gas using kinetic theory.', marks: 5, examYear: 2023, examYearBS: '2080', board: 'NEB', type: 'long', difficulty: 'hard' },
  { id: 'p2-phy-005', userClass: 'Plus2', stream: 'Science', subject: 'Physics', chapter: 'Heat', topic: 'Thermodynamics', question: 'State and explain the second law of thermodynamics. What is a Carnot engine?', marks: 5, examYear: 2022, examYearBS: '2079', board: 'NEB', type: 'long', difficulty: 'hard' },
  { id: 'p2-phy-006', userClass: 'Plus2', stream: 'Science', subject: 'Physics', chapter: 'Waves', topic: 'Stationary Waves', question: 'Derive the expression for the frequency of vibration of a string fixed at both ends.', marks: 5, examYear: 2023, examYearBS: '2080', board: 'NEB', type: 'long', difficulty: 'hard' },
  { id: 'p2-phy-007', userClass: 'Plus2', stream: 'Science', subject: 'Physics', chapter: 'Optics', topic: 'Interference', question: "Describe Young's double slit experiment and derive the expression for fringe width.", marks: 5, examYear: 2022, examYearBS: '2079', board: 'NEB', type: 'long', difficulty: 'hard' },
  { id: 'p2-phy-008', userClass: 'Plus2', stream: 'Science', subject: 'Physics', chapter: 'Electricity', topic: 'Kirchhoffs Laws', question: "State Kirchhoff's laws. Using Kirchhoff's laws find the current through each branch of the given Wheatstone bridge.", marks: 5, examYear: 2023, examYearBS: '2080', board: 'NEB', type: 'long', difficulty: 'hard' },
  { id: 'p2-phy-009', userClass: 'Plus2', stream: 'Science', subject: 'Physics', chapter: 'Magnetism', topic: 'Biot-Savart Law', question: 'State Biot-Savart law. Use it to find the magnetic field at the centre of a circular coil carrying current.', marks: 5, examYear: 2021, examYearBS: '2078', board: 'NEB', type: 'long', difficulty: 'hard' },
  { id: 'p2-phy-010', userClass: 'Plus2', stream: 'Science', subject: 'Physics', chapter: 'Modern Physics', topic: 'Photoelectric Effect', question: "Explain photoelectric effect. State Einstein's photoelectric equation and explain each term.", marks: 5, examYear: 2023, examYearBS: '2080', board: 'NEB', type: 'long', difficulty: 'medium' },
  { id: 'p2-phy-011', userClass: 'Plus2', stream: 'Science', subject: 'Physics', chapter: 'Modern Physics', topic: 'Nuclear Physics', question: 'What is radioactivity? Derive the expression for half-life of a radioactive element.', marks: 5, examYear: 2022, examYearBS: '2079', board: 'NEB', type: 'long', difficulty: 'hard' },
  { id: 'p2-phy-012', userClass: 'Plus2', stream: 'Science', subject: 'Physics', chapter: 'Mechanics', topic: 'Rotational Motion', question: 'Define moment of inertia. Derive expression for moment of inertia of a uniform disc about an axis passing through its centre.', marks: 5, examYear: 2020, examYearBS: '2077', board: 'NEB', type: 'long', difficulty: 'hard' },
  { id: 'p2-phy-013', userClass: 'Plus2', stream: 'Science', subject: 'Physics', chapter: 'Gravity', topic: 'Gravitational Field', question: 'Derive the expression for acceleration due to gravity at a height h above the earth surface.', marks: 4, examYear: 2019, examYearBS: '2076', board: 'NEB', type: 'long', difficulty: 'medium' },
  { id: 'p2-phy-014', userClass: 'Plus2', stream: 'Science', subject: 'Physics', chapter: 'Electricity', topic: 'Capacitance', question: 'Derive the expression for energy stored in a charged capacitor. Three capacitors 2μF, 3μF, 6μF are in series. Find equivalent capacitance.', marks: 5, examYear: 2018, examYearBS: '2075', board: 'NEB', type: 'long', difficulty: 'medium' },
  { id: 'p2-phy-015', userClass: 'Plus2', stream: 'Science', subject: 'Physics', chapter: 'Electromagnetic Induction', topic: 'Faradays Law', question: "State Faraday's laws of electromagnetic induction. Derive the expression for EMF induced in a coil rotating in a uniform magnetic field.", marks: 5, examYear: 2023, examYearBS: '2080', board: 'NEB', type: 'long', difficulty: 'hard' },
];

// Plus2 Chemistry Past Questions
const plus2Chemistry: PastQuestion[] = [
  { id: 'p2-chem-001', userClass: 'Plus2', stream: 'Science', subject: 'Chemistry', chapter: 'Atomic Structure', topic: 'Quantum Numbers', question: 'State the four quantum numbers. How many electrons can have n=3 in an atom?', marks: 4, examYear: 2023, examYearBS: '2080', board: 'NEB', type: 'long', difficulty: 'medium' },
  { id: 'p2-chem-002', userClass: 'Plus2', stream: 'Science', subject: 'Chemistry', chapter: 'Chemical Bonding', topic: 'Hybridization', question: 'What is hybridization? Explain sp³ hybridization in methane with diagram.', marks: 5, examYear: 2023, examYearBS: '2080', board: 'NEB', type: 'long', difficulty: 'medium' },
  { id: 'p2-chem-003', userClass: 'Plus2', stream: 'Science', subject: 'Chemistry', chapter: 'Chemical Equilibrium', topic: 'Le Chatelier Principle', question: "State Le Chatelier's principle. Explain the effect of temperature, pressure, and concentration on equilibrium N₂ + 3H₂ ⇌ 2NH₃.", marks: 5, examYear: 2022, examYearBS: '2079', board: 'NEB', type: 'long', difficulty: 'medium' },
  { id: 'p2-chem-004', userClass: 'Plus2', stream: 'Science', subject: 'Chemistry', chapter: 'Electrochemistry', topic: 'Nernst Equation', question: 'Derive Nernst equation. Calculate the EMF of a cell at 25°C given E° = 1.1V for Zn-Cu cell.', marks: 5, examYear: 2021, examYearBS: '2078', board: 'NEB', type: 'long', difficulty: 'hard' },
  { id: 'p2-chem-005', userClass: 'Plus2', stream: 'Science', subject: 'Chemistry', chapter: 'Organic Chemistry', topic: 'IUPAC Naming', question: 'Write IUPAC names of: CH₃CH₂CH(CH₃)CH₂OH, CH₃COCH₂CH₃, CH₃CH=CHCOOH', marks: 3, examYear: 2023, examYearBS: '2080', board: 'NEB', type: 'short', difficulty: 'medium' },
  { id: 'p2-chem-006', userClass: 'Plus2', stream: 'Science', subject: 'Chemistry', chapter: 'Organic Chemistry', topic: 'Reaction Mechanisms', question: 'Explain the SN1 and SN2 mechanisms with examples. What factors favor each?', marks: 5, examYear: 2022, examYearBS: '2079', board: 'NEB', type: 'long', difficulty: 'hard' },
  { id: 'p2-chem-007', userClass: 'Plus2', stream: 'Science', subject: 'Chemistry', chapter: 'Acids and Bases', topic: 'pH Scale', question: 'Define pH. Calculate the pH of 0.01 M HCl and 0.1 M NaOH solutions.', marks: 4, examYear: 2023, examYearBS: '2080', board: 'NEB', type: 'long', difficulty: 'medium' },
  { id: 'p2-chem-008', userClass: 'Plus2', stream: 'Science', subject: 'Chemistry', chapter: 'Thermochemistry', topic: 'Hess Law', question: "State Hess's law of constant heat summation. Calculate the enthalpy of formation of CO₂ given relevant data.", marks: 5, examYear: 2021, examYearBS: '2078', board: 'NEB', type: 'long', difficulty: 'hard' },
  { id: 'p2-chem-009', userClass: 'Plus2', stream: 'Science', subject: 'Chemistry', chapter: 'Chemical Kinetics', topic: 'Rate of Reaction', question: 'Define order and molecularity of a reaction. Derive integrated rate law for first order reaction.', marks: 5, examYear: 2023, examYearBS: '2080', board: 'NEB', type: 'long', difficulty: 'hard' },
  { id: 'p2-chem-010', userClass: 'Plus2', stream: 'Science', subject: 'Chemistry', chapter: 'Periodic Table', topic: 'Periodic Properties', question: 'What is ionization energy? How does it vary along a period and down a group? Explain.', marks: 4, examYear: 2020, examYearBS: '2077', board: 'NEB', type: 'long', difficulty: 'medium' },
];

// Plus2 Biology Past Questions
const plus2Biology: PastQuestion[] = [
  { id: 'p2-bio-001', userClass: 'Plus2', stream: 'Science', subject: 'Biology', chapter: 'Cell Biology', topic: 'Cell Division', question: 'Describe the stages of mitosis with diagrams. What is the significance of mitosis?', marks: 5, examYear: 2023, examYearBS: '2080', board: 'NEB', type: 'long', difficulty: 'medium' },
  { id: 'p2-bio-002', userClass: 'Plus2', stream: 'Science', subject: 'Biology', chapter: 'Cell Biology', topic: 'Meiosis', question: 'Describe the process of meiosis I. How is it different from mitosis?', marks: 5, examYear: 2022, examYearBS: '2079', board: 'NEB', type: 'long', difficulty: 'hard' },
  { id: 'p2-bio-003', userClass: 'Plus2', stream: 'Science', subject: 'Biology', chapter: 'Genetics', topic: 'Mendels Laws', question: "State Mendel's law of independent assortment. A cross is made between RrYy × RrYy. Show the phenotypic ratio using a Punnett square.", marks: 5, examYear: 2023, examYearBS: '2080', board: 'NEB', type: 'long', difficulty: 'hard' },
  { id: 'p2-bio-004', userClass: 'Plus2', stream: 'Science', subject: 'Biology', chapter: 'Genetics', topic: 'DNA Structure', question: 'Describe the Watson and Crick model of DNA. Explain semi-conservative replication.', marks: 5, examYear: 2022, examYearBS: '2079', board: 'NEB', type: 'long', difficulty: 'hard' },
  { id: 'p2-bio-005', userClass: 'Plus2', stream: 'Science', subject: 'Biology', chapter: 'Evolution', topic: 'Natural Selection', question: "Explain Darwin's theory of natural selection. How does it differ from Lamarckism?", marks: 5, examYear: 2021, examYearBS: '2078', board: 'NEB', type: 'long', difficulty: 'medium' },
  { id: 'p2-bio-006', userClass: 'Plus2', stream: 'Science', subject: 'Biology', chapter: 'Ecology', topic: 'Ecosystem', question: 'Describe energy flow in an ecosystem. Explain the 10% law with diagram.', marks: 5, examYear: 2023, examYearBS: '2080', board: 'NEB', type: 'long', difficulty: 'medium' },
  { id: 'p2-bio-007', userClass: 'Plus2', stream: 'Science', subject: 'Biology', chapter: 'Plant Physiology', topic: 'Photosynthesis', question: 'Describe the light reaction of photosynthesis. What is photophosphorylation?', marks: 5, examYear: 2022, examYearBS: '2079', board: 'NEB', type: 'long', difficulty: 'hard' },
  { id: 'p2-bio-008', userClass: 'Plus2', stream: 'Science', subject: 'Biology', chapter: 'Human Physiology', topic: 'Nervous System', question: 'Describe the structure and function of a neuron. Explain the mechanism of nerve impulse transmission.', marks: 5, examYear: 2023, examYearBS: '2080', board: 'NEB', type: 'long', difficulty: 'hard' },
  { id: 'p2-bio-009', userClass: 'Plus2', stream: 'Science', subject: 'Biology', chapter: 'Human Physiology', topic: 'Excretory System', question: 'Describe the structure of a nephron with diagram. Explain the process of urine formation.', marks: 5, examYear: 2021, examYearBS: '2078', board: 'NEB', type: 'long', difficulty: 'hard' },
  { id: 'p2-bio-010', userClass: 'Plus2', stream: 'Science', subject: 'Biology', chapter: 'Biotechnology', topic: 'Genetic Engineering', question: 'What is genetic engineering? Describe the steps involved in recombinant DNA technology.', marks: 5, examYear: 2023, examYearBS: '2080', board: 'NEB', type: 'long', difficulty: 'medium' },
];

// Plus2 Mathematics Past Questions
const plus2Math: PastQuestion[] = [
  { id: 'p2-math-001', userClass: 'Plus2', stream: 'Science', subject: 'Mathematics', chapter: 'Algebra', topic: 'Complex Numbers', question: 'If z = 2 + 3i, find |z|, z̄, and z·z̄.', marks: 4, examYear: 2023, examYearBS: '2080', board: 'NEB', type: 'long', difficulty: 'medium' },
  { id: 'p2-math-002', userClass: 'Plus2', stream: 'Science', subject: 'Mathematics', chapter: 'Algebra', topic: 'Matrices', question: 'Using Cramer\'s rule, solve: 2x + y = 5, 3x - 2y = 4', marks: 4, examYear: 2022, examYearBS: '2079', board: 'NEB', type: 'long', difficulty: 'medium' },
  { id: 'p2-math-003', userClass: 'Plus2', stream: 'Science', subject: 'Mathematics', chapter: 'Trigonometry', topic: 'Inverse Trig', question: 'Prove: tan⁻¹(1/2) + tan⁻¹(1/3) = π/4', marks: 4, examYear: 2023, examYearBS: '2080', board: 'NEB', type: 'long', difficulty: 'hard' },
  { id: 'p2-math-004', userClass: 'Plus2', stream: 'Science', subject: 'Mathematics', chapter: 'Calculus', topic: 'Differentiation', question: 'Find dy/dx if y = x^x. Also find dy/dx if x² + y² = a².', marks: 5, examYear: 2023, examYearBS: '2080', board: 'NEB', type: 'long', difficulty: 'hard' },
  { id: 'p2-math-005', userClass: 'Plus2', stream: 'Science', subject: 'Mathematics', chapter: 'Calculus', topic: 'Integration', question: 'Evaluate: ∫(x² + 1)/(x⁴ + 1) dx', marks: 5, examYear: 2022, examYearBS: '2079', board: 'NEB', type: 'long', difficulty: 'hard' },
  { id: 'p2-math-006', userClass: 'Plus2', stream: 'Science', subject: 'Mathematics', chapter: 'Coordinate Geometry', topic: 'Conic Sections', question: 'Find the equation of the ellipse with foci (±3, 0) and the length of semi-major axis 5.', marks: 4, examYear: 2021, examYearBS: '2078', board: 'NEB', type: 'long', difficulty: 'medium' },
  { id: 'p2-math-007', userClass: 'Plus2', stream: 'Science', subject: 'Mathematics', chapter: 'Vectors', topic: 'Vector Product', question: 'Find the area of triangle with vertices A(1,2,3), B(2,3,1), C(3,1,2) using vector method.', marks: 4, examYear: 2023, examYearBS: '2080', board: 'NEB', type: 'long', difficulty: 'hard' },
  { id: 'p2-math-008', userClass: 'Plus2', stream: 'Science', subject: 'Mathematics', chapter: 'Statistics', topic: 'Correlation', question: 'Calculate Karl Pearson\'s coefficient of correlation for given data and interpret the result.', marks: 5, examYear: 2022, examYearBS: '2079', board: 'NEB', type: 'long', difficulty: 'medium' },
  { id: 'p2-math-009', userClass: 'Plus2', stream: 'Science', subject: 'Mathematics', chapter: 'Probability', topic: 'Binomial Distribution', question: 'If X follows binomial distribution with n=5, p=1/3, find P(X=2) and mean of the distribution.', marks: 4, examYear: 2023, examYearBS: '2080', board: 'NEB', type: 'long', difficulty: 'medium' },
  { id: 'p2-math-010', userClass: 'Plus2', stream: 'Science', subject: 'Mathematics', chapter: 'Linear Programming', topic: 'Graphical Method', question: 'Maximize Z = 3x + 5y subject to: x + y ≤ 4, x + 3y ≤ 6, x ≥ 0, y ≥ 0', marks: 5, examYear: 2021, examYearBS: '2078', board: 'NEB', type: 'long', difficulty: 'medium' },
];

// SEE Social Studies Past Questions
const seeSocial: PastQuestion[] = [
  { id: 'see-soc-001', userClass: 'SEE', subject: 'Social Studies', chapter: 'Our Earth', topic: 'Climate', question: 'What are the factors affecting the climate of Nepal? Explain any four.', marks: 4, examYear: 2023, examYearBS: '2080', board: 'NEB', type: 'long', difficulty: 'medium' },
  { id: 'see-soc-002', userClass: 'SEE', subject: 'Social Studies', chapter: 'Our Earth', topic: 'Natural Disaster', question: 'What is earthquake? Describe the measures to reduce the effects of earthquake.', marks: 4, examYear: 2022, examYearBS: '2079', board: 'NEB', type: 'long', difficulty: 'medium' },
  { id: 'see-soc-003', userClass: 'SEE', subject: 'Social Studies', chapter: 'Civic Consciousness', topic: 'Constitution', question: 'What are fundamental rights? List the fundamental rights guaranteed by the Constitution of Nepal 2072.', marks: 4, examYear: 2023, examYearBS: '2080', board: 'NEB', type: 'long', difficulty: 'medium' },
  { id: 'see-soc-004', userClass: 'SEE', subject: 'Social Studies', chapter: 'Civic Consciousness', topic: 'Federalism', question: 'What is federalism? Write any four features of federal system in Nepal.', marks: 4, examYear: 2022, examYearBS: '2079', board: 'NEB', type: 'long', difficulty: 'medium' },
  { id: 'see-soc-005', userClass: 'SEE', subject: 'Social Studies', chapter: 'History', topic: 'Unification', question: 'Describe the role of Prithvi Narayan Shah in the unification of Nepal.', marks: 5, examYear: 2023, examYearBS: '2080', board: 'NEB', type: 'long', difficulty: 'medium' },
  { id: 'see-soc-006', userClass: 'SEE', subject: 'Social Studies', chapter: 'History', topic: 'Democracy Movement', question: 'Write the causes and consequences of the peoples movement (Jana Andolan) 2046 BS.', marks: 5, examYear: 2021, examYearBS: '2078', board: 'NEB', type: 'long', difficulty: 'medium' },
  { id: 'see-soc-007', userClass: 'SEE', subject: 'Social Studies', chapter: 'Economics', topic: 'Development', question: 'What is sustainable development? Write any four goals of sustainable development.', marks: 4, examYear: 2023, examYearBS: '2080', board: 'NEB', type: 'long', difficulty: 'medium' },
  { id: 'see-soc-008', userClass: 'SEE', subject: 'Social Studies', chapter: 'Social Issues', topic: 'Population', question: 'What are the effects of rapid population growth in Nepal? Suggest measures to control it.', marks: 4, examYear: 2022, examYearBS: '2079', board: 'NEB', type: 'long', difficulty: 'medium' },
  { id: 'see-soc-009', userClass: 'SEE', subject: 'Social Studies', chapter: 'International Relations', topic: 'UN', question: 'What is the United Nations? Write the functions of the General Assembly.', marks: 4, examYear: 2020, examYearBS: '2077', board: 'NEB', type: 'long', difficulty: 'easy' },
  { id: 'see-soc-010', userClass: 'SEE', subject: 'Social Studies', chapter: 'Geography', topic: 'Map of Nepal', question: 'Draw an outline map of Nepal and show any 5 development regions with their headquarters.', marks: 4, examYear: 2019, examYearBS: '2076', board: 'NEB', type: 'long', difficulty: 'medium' },
];

export const ALL_PAST_QUESTIONS: PastQuestion[] = [
  ...seeMath,
  ...seeScience,
  ...seeSocial,
  ...plus2Physics,
  ...plus2Chemistry,
  ...plus2Biology,
  ...plus2Math,
];

export function getPastQuestions(opts: {
  userClass: 'SEE' | 'Plus2';
  subject?: string;
  chapter?: string;
  topic?: string;
  year?: number;
}): PastQuestion[] {
  let results = ALL_PAST_QUESTIONS.filter(q => q.userClass === opts.userClass);
  if (opts.subject) results = results.filter(q => q.subject.toLowerCase().includes(opts.subject!.toLowerCase()));
  if (opts.chapter) results = results.filter(q => q.chapter.toLowerCase().includes(opts.chapter!.toLowerCase()));
  if (opts.topic) results = results.filter(q => q.topic.toLowerCase().includes(opts.topic!.toLowerCase()));
  if (opts.year) results = results.filter(q => q.examYear === opts.year);
  return results;
}

export function getTopicFrequency(userClass: 'SEE' | 'Plus2', subject: string): { topic: string; chapter: string; count: number; years: number[]; lastYear: number }[] {
  const questions = ALL_PAST_QUESTIONS.filter(q => q.userClass === userClass && q.subject.toLowerCase().includes(subject.toLowerCase()));
  const topicMap = new Map<string, { chapter: string; count: number; years: Set<number> }>();

  for (const q of questions) {
    const existing = topicMap.get(q.topic);
    if (existing) {
      existing.count++;
      existing.years.add(q.examYear);
    } else {
      topicMap.set(q.topic, { chapter: q.chapter, count: 1, years: new Set([q.examYear]) });
    }
  }

  return Array.from(topicMap.entries())
    .map(([topic, data]) => ({
      topic,
      chapter: data.chapter,
      count: data.count,
      years: Array.from(data.years).sort((a, b) => b - a),
      lastYear: Math.max(...data.years)
    }))
    .sort((a, b) => b.count - a.count);
}

export function getAvailableSubjects(userClass: 'SEE' | 'Plus2'): string[] {
  const subjects = new Set(ALL_PAST_QUESTIONS.filter(q => q.userClass === userClass).map(q => q.subject));
  return Array.from(subjects).sort();
}

export function getAvailableYears(userClass: 'SEE' | 'Plus2', subject?: string): number[] {
  let questions = ALL_PAST_QUESTIONS.filter(q => q.userClass === userClass);
  if (subject) questions = questions.filter(q => q.subject.toLowerCase().includes(subject.toLowerCase()));
  const years = new Set(questions.map(q => q.examYear));
  return Array.from(years).sort((a, b) => b - a);
}
