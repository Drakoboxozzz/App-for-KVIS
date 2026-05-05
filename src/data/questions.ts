import { ExamQuestion } from '../types';

export const KVIS_INITIAL_QUESTIONS: Partial<ExamQuestion>[] = [
  {
    subject: "Mathematics",
    topicId: "mathematics-algebra",
    difficulty: 5,
    prompt: "An arithmetic progression has first term a and common difference d. The sum of the first n terms is S_n. If S_{3n} = 3(S_{2n} - S_n), prove that this identity holds for any arithmetic progression.",
    modelSolution: "Let S_k = (k/2)[2a + (k-1)d]. \nS_{2n} - S_n = (2n/2)[2a + (2n-1)d] - (n/2)[2a + (n-1)d] \n= n[2a + 2nd - d] - (n/2)[2a + nd - d] \n= 2an + 2n^2d - nd - an - n^2d/2 + nd/2 \n= an + (3/2)n^2d - (1/2)nd \n= (n/2)[2a + 3nd - d]. \n3(S_{2n} - S_n) = (3n/2)[2a + (3n-1)d]. \nThis is exactly the formula for S_{3n}. Q.E.D.",
  },
  {
    subject: "Physics",
    topicId: "physics-mechanics",
    difficulty: 5,
    prompt: "A block of mass m is placed on a frictionless inclined plane of angle θ. The plane itself has mass M and is free to slide on a frictionless horizontal floor. Find the acceleration of the block relative to the floor.",
    modelSolution: "Using pseudo-forces or Lagrangian mechanics. Let A be the acceleration of the wedge M and a' be the acceleration of block m relative to the wedge. \nHorizontal N2L for the system: m(a'cosθ - A) - MA = 0. \nN2L for block along the incline: mg sinθ + m A cosθ = m a'. \nSolving these simultaneous equations for A and a', then finding vector sum for total acceleration a = a' + A.",
  },
  {
    subject: "Chemistry",
    topicId: "chemistry-stoichiometry",
    difficulty: 4,
    prompt: "A 10.0 g sample of a mixture of Calcium Carbonate (CaCO3) and Magnesium Carbonate (MgCO3) is heated until all carbon dioxide is evolved. The residue weighs 5.2 g. Calculate the percentage by mass of CaCO3 in the original mixture.",
    modelSolution: "CaCO3 -> CaO + CO2 (44g CO2 lost per 100g CaCO3) \nMgCO3 -> MgO + CO2 (44g CO2 lost per 84.3g MgCO3) \nTotal mass loss = 10.0 - 5.2 = 4.8 g. \nLet x = mass of CaCO3. Let 10-x = mass of MgCO3. \nx(44/100) + (10-x)(44/84.3) = 4.8. \nSolve for x, then (x/10)*100.",
  },
  {
    subject: "Biology",
    topicId: "biology-genetics",
    difficulty: 5,
    prompt: "In a certain species of plant, red flowers (R) are dominant over white flowers (r), and tall stems (T) are dominant over short stems (t). A plant with genotype RrTt is test-crossed. If the genes are linked and 20 map units apart, what are the expected phenotypic ratios of the offspring?",
    modelSolution: "Test cross means RrTt x rrtt. \nRecombination frequency = 20% = 0.20. \nNon-recombinant gametes (RT and rt) = (1 - 0.20)/2 = 0.40 each. \nRecombinant gametes (Rt and rT) = 0.20/2 = 0.10 each. \nPhenotypic ratios: \nRed Tall: 40% \nWhite Short: 40% \nRed Short: 10% \nWhite Tall: 10%",
  }
];
