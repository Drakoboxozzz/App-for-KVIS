export interface Topic {
  id: string;
  subject: string;
  title: string;
  description: string;
}

export const KVIS_SUBJECTS: Record<string, string[]> = {
  Mathematics: ["Algebra", "Functions", "Trigonometry", "Calculus basics", "Problem solving"],
  Physics: ["Mechanics", "Energy", "Waves", "Electricity (basic)"],
  Chemistry: ["Atomic structure", "Bonding", "Reactions", "Stoichiometry"],
  Biology: ["Cells", "Genetics", "Systems"],
};

export const KVIS_TOPICS: Topic[] = Object.entries(KVIS_SUBJECTS).flatMap(([subject, titles]) =>
  titles.map((title) => ({
    id: `${subject.toLowerCase()}-${title.toLowerCase().replace(/\s+/g, "-")}`,
    subject,
    title,
    description: `Mastery of ${title} within ${subject}.`,
  }))
);

// Mock questions for the "Active Recall" mode initially
export const SAMPLE_QUESTIONS: Record<string, { question: string; answer: string }[]> = {
  "mathematics-algebra": [
    { question: "Solve for x: 2x + 5 = 15", answer: "x = 5" },
    { question: "Factorize: x² - 9", answer: "(x - 3)(x + 3)" },
  ],
  "physics-mechanics": [
    { question: "What is the formula for force?", answer: "F = ma (Force = mass × acceleration)" },
    { question: "State Newton's first law.", answer: "An object remains at rest or in motion unless acted upon by an external force." },
  ],
  // ... more can be added
};

export const DEFAULT_DECAY_RATE = 0.5; // per day

import { GradeLevel, GradeTopic } from './types';

export const GRADE_CURRICULUM: GradeTopic[] = [
  // MATHEMATICS - Grade 7
  { id: 'g7-math-integers', grade: GradeLevel.G7, subject: 'Math', title: 'Integers and Rational Numbers' },
  { id: 'g7-math-fractions', grade: GradeLevel.G7, subject: 'Math', title: 'Fractions, Decimals, Percentages' },
  { id: 'g7-math-algebra-basic', grade: GradeLevel.G7, subject: 'Math', title: 'Basic Algebra (Expressions & Substitution)' },
  { id: 'g7-math-linear-basic', grade: GradeLevel.G7, subject: 'Math', title: 'Simple Linear Equations' },
  { id: 'g7-math-geometry-basic', grade: GradeLevel.G7, subject: 'Math', title: 'Geometry Basics (Angles, Polygons)' },
  { id: 'g7-math-area-perimeter', grade: GradeLevel.G7, subject: 'Math', title: 'Area and Perimeter' },
  { id: 'g7-math-data', grade: GradeLevel.G7, subject: 'Math', title: 'Data Handling (Mean, Median, Mode)' },
  
  // MATHEMATICS - Grade 8
  { id: 'g8-math-linear-adv', grade: GradeLevel.G8, subject: 'Math', title: 'Advanced Linear Equations' },
  { id: 'g8-math-simultaneous', grade: GradeLevel.G8, subject: 'Math', title: 'Simultaneous Equations (Intro)' },
  { id: 'g8-math-exponents', grade: GradeLevel.G8, subject: 'Math', title: 'Exponents and Powers' },
  { id: 'g8-math-factorization-basic', grade: GradeLevel.G8, subject: 'Math', title: 'Factorization Basics' },
  { id: 'g8-math-ratio-proportion', grade: GradeLevel.G8, subject: 'Math', title: 'Ratio, Rate, and Proportion' },
  { id: 'g8-math-pythagoras', grade: GradeLevel.G8, subject: 'Math', title: 'Pythagorean Theorem' },
  { id: 'g8-math-coord-geometry', grade: GradeLevel.G8, subject: 'Math', title: 'Coordinate Geometry' },
  { id: 'g8-math-volume-surface', grade: GradeLevel.G8, subject: 'Math', title: 'Volume and Surface Area' },

  // MATHEMATICS - Grade 9
  { id: 'g9-math-quad-exp', grade: GradeLevel.G9, subject: 'Math', title: 'Quadratic Expressions' },
  { id: 'g9-math-quad-eq', grade: GradeLevel.G9, subject: 'Math', title: 'Quadratic Equations' },
  { id: 'g9-math-functions', grade: GradeLevel.G9, subject: 'Math', title: 'Functions Intro' },
  { id: 'g9-math-trigo', grade: GradeLevel.G9, subject: 'Math', title: 'Trigonometry Basics (Sin, Cos, Tan)' },
  { id: 'g9-math-circles', grade: GradeLevel.G9, subject: 'Math', title: 'Advanced Geometry (Circles, Theorems)' },
  { id: 'g9-math-inequalities', grade: GradeLevel.G9, subject: 'Math', title: 'Inequalities' },
  { id: 'g9-math-probability', grade: GradeLevel.G9, subject: 'Math', title: 'Probability (Compound)' },
  { id: 'g9-math-problem-solving', grade: GradeLevel.G9, subject: 'Math', title: 'Algebraic Problem Solving' },

  // SCIENCE - Grade 7
  { id: 'g7-science-method', grade: GradeLevel.G7, subject: 'Science', title: 'Scientific Method' },
  { id: 'g7-science-matter', grade: GradeLevel.G7, subject: 'Science', title: 'Matter and Its States' },
  { id: 'g7-science-force-motion', grade: GradeLevel.G7, subject: 'Science', title: 'Basic Forces and Motion' },
  { id: 'g7-science-energy', grade: GradeLevel.G7, subject: 'Science', title: 'Energy Forms' },
  { id: 'g7-science-cells', grade: GradeLevel.G7, subject: 'Science', title: 'Cells and Basic Biology' },
  { id: 'g7-science-human-intro', grade: GradeLevel.G7, subject: 'Science', title: 'Human Body Systems Intro' },
  { id: 'g7-science-earth-space', grade: GradeLevel.G7, subject: 'Science', title: 'Earth and Space Basics' },

  // SCIENCE - Grade 8
  { id: 'g8-science-atoms', grade: GradeLevel.G8, subject: 'Science', title: 'Atomic Structure' },
  { id: 'g8-science-reactions-intro', grade: GradeLevel.G8, subject: 'Science', title: 'Chemical Reactions Intro' },
  { id: 'g8-science-heat', grade: GradeLevel.G8, subject: 'Science', title: 'Heat and Temperature' },
  { id: 'g8-science-waves', grade: GradeLevel.G8, subject: 'Science', title: 'Light and Sound Waves' },
  { id: 'g8-science-electricity-basic', grade: GradeLevel.G8, subject: 'Science', title: 'Electricity Basics (Circuits)' },
  { id: 'g8-science-plants', grade: GradeLevel.G8, subject: 'Science', title: 'Plant Systems' },
  { id: 'g8-science-digestive', grade: GradeLevel.G8, subject: 'Science', title: 'Digestive & Respiratory Systems' },
  { id: 'g8-science-earth-processes', grade: GradeLevel.G8, subject: 'Science', title: 'Earth Processes (Rocks, Weathering)' },

  // SCIENCE - Grade 9
  { id: 'g9-science-chem-adv', grade: GradeLevel.G9, subject: 'Science', title: 'Advanced Chemistry' },
  { id: 'g9-science-stoichiometry', grade: GradeLevel.G9, subject: 'Science', title: 'Stoichiometry Basics' },
  { id: 'g9-science-newton', grade: GradeLevel.G9, subject: 'Science', title: 'Newton’s Laws of Motion' },
  { id: 'g9-science-work-power', grade: GradeLevel.G9, subject: 'Science', title: 'Work, Energy, and Power' },
  { id: 'g9-science-electricity-magnet', grade: GradeLevel.G9, subject: 'Science', title: 'Electricity and Magnetism' },
  { id: 'g9-science-genetics', grade: GradeLevel.G9, subject: 'Science', title: 'Genetics and Heredity' },
  { id: 'g9-science-evolution', grade: GradeLevel.G9, subject: 'Science', title: 'Evolution Basics' },
  { id: 'g9-science-ecology', grade: GradeLevel.G9, subject: 'Science', title: 'Ecology and Ecosystems' },
  { id: 'g9-science-waves-adv', grade: GradeLevel.G9, subject: 'Science', title: 'Waves and Sound Analysis' },
];
