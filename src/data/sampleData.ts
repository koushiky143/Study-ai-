import { StudyAppData } from '../types/study';

function dateOffset(days: number): string {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return d.toISOString().split('T')[0];
}

function dayLabel(days: number): string {
  const d = new Date();
  d.setDate(d.getDate() + days);
  if (days === 0) return 'Today';
  if (days === 1) return 'Tomorrow';
  return d.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
}

export const SAMPLE_NOTE_FOR_UPLOAD = {
  title: 'Thermodynamics & Entropy',
  subject: 'Physics',
  text: `Thermodynamics governs the relationships between heat, work, temperature, and energy in physical systems.

First Law of Thermodynamics: Energy cannot be created or destroyed, only transformed from one form to another. Mathematically, ΔU = Q - W, where ΔU is the change in internal energy, Q is heat added to the system, and W is work done by the system.

Second Law of Thermodynamics: In any spontaneous process, the total entropy (disorder) of an isolated system always increases or remains constant (ΔS ≥ 0). This law explains why heat flows spontaneously from hot objects to cold objects and why no heat engine can achieve 100% thermal efficiency.

Carnot Cycle: A theoretical reversible thermodynamic cycle representing the maximum possible efficiency between a hot reservoir (T_H) and a cold reservoir (T_C). Its efficiency is η = 1 - (T_C / T_H), with temperatures expressed in Kelvin.

Enthalpy (H): Defined as H = U + PV. At constant pressure, the change in enthalpy (ΔH) equals the heat transferred into or out of the system. Exothermic reactions release heat (ΔH < 0), while endothermic reactions absorb heat (ΔH > 0).

Gibbs Free Energy (G): Defined as G = H - TS. It predicts reaction spontaneity at constant temperature and pressure. A process is spontaneous when ΔG < 0, at equilibrium when ΔG = 0, and non-spontaneous when ΔG > 0.

Entropy (S): A measure of the number of microscopic configurations (microstates, Ω) corresponding to a macroscopic state, captured by Boltzmann's formula S = k_B ln(Ω).`,
};

export function createInitialSampleData(): StudyAppData {
  return {
    materials: [
      {
        id: 'mat-bio-101',
        title: 'Cellular Respiration & ATP Synthesis',
        subject: 'Biology',
        fileName: 'cellular-respiration-lecture-04.pdf',
        sourceType: 'pdf',
        uploadedAt: dateOffset(-6),
        wordCount: 1420,
        rawText:
          'Cellular respiration converts biochemical energy from nutrients into ATP through glycolysis, the citric acid cycle, and oxidative phosphorylation. Glycolysis occurs in the cytoplasm without oxygen and nets 2 ATP and 2 pyruvate molecules. The citric acid cycle operates in the mitochondrial matrix generating NADH and FADH2. Oxidative phosphorylation takes place across the inner mitochondrial membrane where the electron transport chain builds a proton gradient driving ATP synthase.',
        summary: {
          overview:
            'Cellular respiration is the multi-stage metabolic pathway that harvests energy from glucose to synthesize ATP. It progresses from anaerobic glycolysis in the cytosol to aerobic oxidation inside the mitochondria, producing roughly 30 to 32 ATP per glucose molecule.',
          sections: [
            {
              heading: 'Glycolysis (Cytoplasm)',
              bullets: [
                'Splits one 6-carbon glucose molecule into two 3-carbon pyruvate molecules.',
                'Requires an investment of 2 ATP and yields 4 ATP gross (2 ATP net), plus 2 NADH.',
                'Occurs anaerobically without requiring molecular oxygen.',
              ],
            },
            {
              heading: 'Citric Acid Cycle (Mitochondrial Matrix)',
              bullets: [
                'Pyruvate is oxidized to Acetyl-CoA before entering the cycle.',
                'Each glucose yields 2 turns, producing 6 NADH, 2 FADH2, 2 GTP/ATP, and 4 CO2.',
                'Supplies high-energy electron carriers to the electron transport chain.',
              ],
            },
            {
              heading: 'Oxidative Phosphorylation (Inner Membrane)',
              bullets: [
                'Complexes I–IV transfer electrons from NADH/FADH2 to oxygen, forming water.',
                'Energy released pumps protons (H+) into the intermembrane space, creating an electrochemical gradient.',
                'ATP synthase harnesses proton flow back into the matrix (chemiosmosis) to produce ~26–28 ATP.',
              ],
            },
          ],
          definitions: [
            {
              term: 'Chemiosmosis',
              definition:
                'Movement of protons down an electrochemical gradient across a membrane to drive ATP synthesis.',
            },
            {
              term: 'Substrate-Level Phosphorylation',
              definition:
                'Direct transfer of a phosphate group from a phosphorylated intermediate to ADP to form ATP.',
            },
            {
              term: 'Proton Motive Force',
              definition:
                'Combined electrical and concentration gradient of H+ ions stored across the inner mitochondrial membrane.',
            },
          ],
          keyTakeaways: [
            'Oxygen acts as the final electron acceptor in the electron transport chain; without it, the chain stalls.',
            'Most ATP is generated during oxidative phosphorylation rather than glycolysis.',
            'NADH yields more ATP than FADH2 because it donates electrons at Complex I rather than Complex II.',
          ],
        },
      },
      {
        id: 'mat-ml-202',
        title: 'Neural Networks & Backpropagation',
        subject: 'Computer Science',
        fileName: 'cs229-backprop-notes.txt',
        sourceType: 'txt',
        uploadedAt: dateOffset(-3),
        wordCount: 1680,
        rawText:
          'Deep neural networks learn representations by stacking linear transformations and nonlinear activations. Forward propagation computes layer activations and evaluates a loss function. Backpropagation applies the chain rule of calculus backward from the loss to compute gradients for every weight and bias. Gradient descent and Adam update parameters to minimize loss. Vanishing gradients arise with saturating activations like sigmoid, motivating ReLU and residual connections.',
        summary: {
          overview:
            'Neural networks optimize stacked differentiable layers by coupling forward evaluation with reverse-mode automatic differentiation (backpropagation). Proper initialization, activation selection, and regularization stabilize learning and improve generalization.',
          sections: [
            {
              heading: 'Forward Pass & Activation Functions',
              bullets: [
                'Each layer computes z = Wx + b followed by a nonlinearity a = σ(z).',
                'ReLU (max(0, z)) avoids saturation for positive inputs and accelerates training.',
                'Softmax normalizes output logits into a categorical probability distribution.',
              ],
            },
            {
              heading: 'Backpropagation & Chain Rule',
              bullets: [
                'Computes ∂L/∂W efficiently by reusing upstream error terms δ across layers.',
                'Gradient magnitude shrinks exponentially in deep sigmoid networks (vanishing gradients).',
                'Gradient clipping prevents unstable parameter jumps caused by exploding gradients.',
              ],
            },
            {
              heading: 'Optimization & Regularization',
              bullets: [
                'Adam combines momentum (first moment) with adaptive scaling (second moment).',
                'L2 weight decay penalizes large weights to reduce overfitting.',
                'Dropout randomly zeros activations during training to prevent co-adaptation.',
              ],
            },
          ],
          definitions: [
            {
              term: 'Chain Rule',
              definition:
                'Calculus rule expressing the derivative of a composite function as the product of derivatives along the computational graph.',
            },
            {
              term: 'Vanishing Gradient',
              definition:
                'Exponential decay of gradients flowing backward through early layers, stalling weight updates.',
            },
            {
              term: 'Batch Normalization',
              definition:
                'Normalization of intermediate layer inputs per mini-batch to stabilize gradient flow.',
            },
          ],
          keyTakeaways: [
            'Backpropagation computes gradients; an optimizer like SGD or Adam actually updates weights.',
            'ReLU mitigates vanishing gradients compared to tanh or sigmoid.',
            'Always evaluate validation loss separately to detect overfitting early.',
          ],
        },
      },
      {
        id: 'mat-econ-105',
        title: 'Monetary Policy & Macroeconomic Equilibrium',
        subject: 'Economics',
        fileName: 'macro-monetary-policy.notes',
        sourceType: 'notes',
        uploadedAt: dateOffset(-1),
        wordCount: 980,
        rawText:
          'Central banks steer inflation and employment using open market operations, reserve requirements, and the policy interest rate. The IS-LM framework illustrates equilibrium between goods and money markets. Expansionary monetary policy lowers interest rates, boosting investment and shifting aggregate demand right. In a liquidity trap near the zero lower bound, interest rates cannot fall further and fiscal policy becomes more potent.',
        summary: {
          overview:
            'Central banks manage aggregate demand, price stability, and output gaps by adjusting interest rates and liquidity conditions. The IS-LM model connects interest rate changes to investment and real GDP.',
          sections: [
            {
              heading: 'Core Central Bank Instruments',
              bullets: [
                'Open market operations buy or sell government securities to alter bank reserves.',
                'Policy rate (e.g., federal funds rate) anchors borrowing costs across the economy.',
                'Reserve requirement dictates the fraction of deposits commercial banks must hold.',
              ],
            },
            {
              heading: 'IS-LM & Transmission Mechanism',
              bullets: [
                'Lower interest rates increase investment and consumer durable spending (IS curve movement).',
                'Money supply expansion shifts the LM curve rightward, reducing equilibrium interest rates.',
                'Currency depreciation accompanying lower rates boosts net exports.',
              ],
            },
          ],
          definitions: [
            {
              term: 'Liquidity Trap',
              definition:
                'A situation where nominal interest rates approach zero and additional money supply fails to stimulate spending.',
            },
            {
              term: 'Taylor Rule',
              definition:
                'A monetary policy guideline linking the target nominal rate to inflation gaps and output gaps.',
            },
          ],
          keyTakeaways: [
            'Expansionary monetary policy shifts the LM curve right; fiscal expansion shifts the IS curve right.',
            'Inflation expectations heavily influence the real interest rate (Fisher equation: r ≈ i - π).',
          ],
        },
      },
    ],
    flashcards: [
      {
        id: 'fc-1',
        materialId: 'mat-bio-101',
        topic: 'Glycolysis',
        front: 'What is the net ATP and pyruvate yield from one glucose molecule in glycolysis?',
        back: '2 net ATP (4 produced minus 2 invested), 2 NADH, and 2 pyruvate molecules.',
        difficulty: 'easy',
        rating: 'mastered',
        reviewCount: 4,
        lastReviewedAt: dateOffset(-1),
      },
      {
        id: 'fc-2',
        materialId: 'mat-bio-101',
        topic: 'Oxidative Phosphorylation',
        front: 'What role does molecular oxygen (O2) play in the electron transport chain?',
        back: 'Oxygen is the terminal electron acceptor at Complex IV, combining with electrons and protons to form water.',
        difficulty: 'medium',
        rating: 'mastered',
        reviewCount: 3,
        lastReviewedAt: dateOffset(-2),
      },
      {
        id: 'fc-3',
        materialId: 'mat-bio-101',
        topic: 'Chemiosmosis',
        front: 'How does the proton motive force produce ATP?',
        back: 'Protons flow down their electrochemical gradient through ATP synthase, driving rotational catalysis that phosphorylates ADP to ATP.',
        difficulty: 'medium',
        rating: 'review',
        reviewCount: 2,
        lastReviewedAt: dateOffset(-1),
      },
      {
        id: 'fc-4',
        materialId: 'mat-bio-101',
        topic: 'Citric Acid Cycle',
        front: 'Where does the citric acid cycle occur and what electron carriers does it generate?',
        back: 'It occurs in the mitochondrial matrix and generates NADH and FADH2 (6 NADH and 2 FADH2 per glucose).',
        difficulty: 'easy',
        rating: 'good',
        reviewCount: 2,
      },
      {
        id: 'fc-5',
        materialId: 'mat-ml-202',
        topic: 'Backpropagation',
        front: 'Why does the sigmoid activation cause vanishing gradients in deep networks?',
        back: 'Its maximum derivative is 0.25, so multiplying many derivatives during backpropagation shrinks gradients exponentially toward zero.',
        difficulty: 'hard',
        rating: 'review',
        reviewCount: 3,
        lastReviewedAt: dateOffset(-1),
      },
      {
        id: 'fc-6',
        materialId: 'mat-ml-202',
        topic: 'Optimization',
        front: 'What two mechanisms does the Adam optimizer combine?',
        back: 'Momentum (exponentially weighted mean of gradients) and RMSProp (adaptive per-parameter scaling using squared gradients).',
        difficulty: 'medium',
        rating: 'mastered',
        reviewCount: 3,
      },
      {
        id: 'fc-7',
        materialId: 'mat-ml-202',
        topic: 'Regularization',
        front: 'How does dropout prevent overfitting during training?',
        back: 'By randomly setting a fraction of neuron activations to zero each step, forcing redundant, co-adaptation-free representations.',
        difficulty: 'easy',
        rating: 'good',
        reviewCount: 1,
      },
      {
        id: 'fc-8',
        materialId: 'mat-ml-202',
        topic: 'Backpropagation',
        front: 'Distinguish between backpropagation and gradient descent.',
        back: 'Backpropagation efficiently computes partial derivatives (gradients) via the chain rule; gradient descent uses those gradients to update weights.',
        difficulty: 'medium',
        rating: 'mastered',
        reviewCount: 4,
      },
      {
        id: 'fc-9',
        materialId: 'mat-econ-105',
        topic: 'IS-LM Model',
        front: 'Which curve shifts when the central bank expands the money supply?',
        back: 'The LM curve shifts rightward, lowering the equilibrium interest rate and encouraging higher investment and output.',
        difficulty: 'medium',
        rating: 'review',
        reviewCount: 1,
      },
      {
        id: 'fc-10',
        materialId: 'mat-econ-105',
        topic: 'Monetary Policy',
        front: 'What defines a liquidity trap in macroeconomics?',
        back: 'When nominal interest rates hit near zero, leaving households indifferent between cash and bonds so monetary expansion loses traction.',
        difficulty: 'hard',
        rating: 'new',
        reviewCount: 0,
      },
    ],
    quizzes: [
      {
        id: 'quiz-bio-1',
        materialId: 'mat-bio-101',
        title: 'Cellular Respiration Mastery Check',
        subject: 'Biology',
        createdAt: dateOffset(-5),
        difficulty: 'medium',
        formats: ['mcq', 'true_false', 'short_answer'],
        questions: [
          {
            id: 'qb-1',
            type: 'mcq',
            question: 'Which stage of cellular respiration produces the largest share of ATP?',
            options: [
              'Glycolysis',
              'Pyruvate Oxidation',
              'Citric Acid Cycle',
              'Oxidative Phosphorylation',
            ],
            correctAnswer: 'Oxidative Phosphorylation',
            explanation:
              'Oxidative phosphorylation yields roughly 26–28 ATP per glucose using the proton gradient built by the electron transport chain.',
            topic: 'Oxidative Phosphorylation',
          },
          {
            id: 'qb-2',
            type: 'true_false',
            question: 'Glycolysis requires oxygen in order to break glucose into pyruvate.',
            options: ['True', 'False'],
            correctAnswer: 'False',
            explanation: 'Glycolysis is an anaerobic process occurring in the cytoplasm.',
            topic: 'Glycolysis',
          },
          {
            id: 'qb-3',
            type: 'mcq',
            question: 'Where are protons (H+) pumped by the electron transport chain?',
            options: [
              'Cytosol',
              'Intermembrane space',
              'Mitochondrial matrix',
              'Nucleus',
            ],
            correctAnswer: 'Intermembrane space',
            explanation:
              'Complexes I, III, and IV pump protons from the matrix into the intermembrane space to establish the proton motive force.',
            topic: 'Chemiosmosis',
          },
          {
            id: 'qb-4',
            type: 'short_answer',
            question: 'Briefly explain why NADH generates more ATP than FADH2.',
            options: [],
            correctAnswer:
              'NADH donates electrons to Complex I, pumping more protons across the inner membrane than FADH2, which enters at Complex II.',
            explanation:
              'Because Complex I pumps protons and Complex II does not, NADH supports a stronger proton gradient.',
            topic: 'Chemiosmosis',
          },
        ],
      },
      {
        id: 'quiz-ml-1',
        materialId: 'mat-ml-202',
        title: 'Backpropagation & Optimization Quiz',
        subject: 'Computer Science',
        createdAt: dateOffset(-2),
        difficulty: 'mixed',
        formats: ['mcq', 'true_false'],
        questions: [
          {
            id: 'qm-1',
            type: 'mcq',
            question: 'What is the maximum derivative of the standard sigmoid function?',
            options: ['1.0', '0.5', '0.25', '0.1'],
            correctAnswer: '0.25',
            explanation: 'σ′(0) = σ(0)(1 − σ(0)) = 0.5 × 0.5 = 0.25, leading to rapid shrinkage across layers.',
            topic: 'Backpropagation',
          },
          {
            id: 'qm-2',
            type: 'true_false',
            question: 'ReLU outputs a constant gradient of 1 for all positive inputs.',
            options: ['True', 'False'],
            correctAnswer: 'True',
            explanation: 'For z > 0, ReLU(z) = z so its derivative is exactly 1, alleviating vanishing gradients.',
            topic: 'Backpropagation',
          },
          {
            id: 'qm-3',
            type: 'mcq',
            question: 'Which technique randomly disables activations during training to reduce overfitting?',
            options: ['Dropout', 'Gradient Clipping', 'Batch Size Tuning', 'Softmax'],
            correctAnswer: 'Dropout',
            explanation: 'Dropout breaks brittle feature co-adaptation by sampling thinned sub-networks each batch.',
            topic: 'Regularization',
          },
          {
            id: 'qm-4',
            type: 'mcq',
            question: 'Adam maintains running averages of which two quantities?',
            options: [
              'Weights and biases',
              'First and second moments of gradients',
              'Training and test loss',
              'Learning rate and batch size',
            ],
            correctAnswer: 'First and second moments of gradients',
            explanation: 'Adam combines momentum (mean gradient) with adaptive variance scaling (squared gradient).',
            topic: 'Optimization',
          },
        ],
      },
      {
        id: 'quiz-econ-1',
        materialId: 'mat-econ-105',
        title: 'Monetary Policy Essentials',
        subject: 'Economics',
        createdAt: dateOffset(-1),
        difficulty: 'medium',
        formats: ['mcq', 'true_false'],
        questions: [
          {
            id: 'qe-1',
            type: 'mcq',
            question: 'When a central bank purchases government bonds on the open market, what happens immediately?',
            options: [
              'Bank reserves increase',
              'Reserve requirements rise',
              'Policy rates jump sharply',
              'Money supply contracts',
            ],
            correctAnswer: 'Bank reserves increase',
            explanation: 'Buying securities injects reserves into the banking system, expanding liquidity.',
            topic: 'Monetary Policy',
          },
          {
            id: 'qe-2',
            type: 'true_false',
            question: 'In a liquidity trap, monetary policy becomes strictly more effective than fiscal policy.',
            options: ['True', 'False'],
            correctAnswer: 'False',
            explanation: 'Near the zero lower bound, monetary expansion cannot lower rates further, making fiscal stimulus more effective.',
            topic: 'IS-LM Model',
          },
        ],
      },
    ],
    quizHistory: [
      {
        id: 'hist-1',
        quizTitle: 'Intro Cell Biology Check',
        subject: 'Biology',
        date: dateOffset(-12),
        score: 72,
        topicScores: {
          Glycolysis: { correct: 3, total: 4 },
          Chemiosmosis: { correct: 1, total: 3 },
        },
      },
      {
        id: 'hist-2',
        quizTitle: 'Linear Algebra Warmup',
        subject: 'Computer Science',
        date: dateOffset(-9),
        score: 81,
        topicScores: {
          Optimization: { correct: 4, total: 5 },
          Regularization: { correct: 3, total: 4 },
        },
      },
      {
        id: 'hist-3',
        quizTitle: 'Cellular Respiration Mastery Check',
        subject: 'Biology',
        date: dateOffset(-6),
        score: 78,
        topicScores: {
          Glycolysis: { correct: 3, total: 3 },
          'Oxidative Phosphorylation': { correct: 2, total: 2 },
          Chemiosmosis: { correct: 1, total: 3 },
        },
      },
      {
        id: 'hist-4',
        quizTitle: 'Backpropagation & Optimization Quiz',
        subject: 'Computer Science',
        date: dateOffset(-3),
        score: 64,
        topicScores: {
          Backpropagation: { correct: 2, total: 4 },
          Optimization: { correct: 3, total: 3 },
          Regularization: { correct: 1, total: 2 },
        },
      },
      {
        id: 'hist-5',
        quizTitle: 'Monetary Policy Essentials',
        subject: 'Economics',
        date: dateOffset(-1),
        score: 86,
        topicScores: {
          'Monetary Policy': { correct: 4, total: 4 },
          'IS-LM Model': { correct: 2, total: 4 },
        },
      },
    ],
    exams: [
      {
        id: 'exam-bio',
        subject: 'Biology',
        title: 'Biology Midterm: Cellular Energetics',
        date: dateOffset(6),
        materialId: 'mat-bio-101',
      },
      {
        id: 'exam-cs',
        subject: 'Computer Science',
        title: 'Neural Networks Lab Exam',
        date: dateOffset(11),
        materialId: 'mat-ml-202',
      },
      {
        id: 'exam-econ',
        subject: 'Economics',
        title: 'Macroeconomics Quiz 3',
        date: dateOffset(18),
        materialId: 'mat-econ-105',
      },
    ],
    dailyStudyHours: 2.5,
    schedule: [
      {
        id: 'task-1',
        date: dateOffset(0),
        dayLabel: dayLabel(0),
        title: 'Re-drill Chemiosmosis flashcards',
        subject: 'Biology',
        topic: 'Chemiosmosis',
        materialId: 'mat-bio-101',
        durationMinutes: 30,
        taskType: 'flashcards',
        priority: 'high',
        completed: true,
      },
      {
        id: 'task-2',
        date: dateOffset(0),
        dayLabel: dayLabel(0),
        title: 'Work through chain rule backprop derivations',
        subject: 'Computer Science',
        topic: 'Backpropagation',
        materialId: 'mat-ml-202',
        durationMinutes: 45,
        taskType: 'review',
        priority: 'high',
        completed: false,
      },
      {
        id: 'task-3',
        date: dateOffset(0),
        dayLabel: dayLabel(0),
        title: 'Take IS-LM quick assessment',
        subject: 'Economics',
        topic: 'IS-LM Model',
        materialId: 'mat-econ-105',
        durationMinutes: 25,
        taskType: 'quiz',
        priority: 'medium',
        completed: false,
      },
      {
        id: 'task-4',
        date: dateOffset(1),
        dayLabel: dayLabel(1),
        title: 'Full Cellular Respiration mock quiz',
        subject: 'Biology',
        topic: 'Oxidative Phosphorylation',
        materialId: 'mat-bio-101',
        durationMinutes: 40,
        taskType: 'quiz',
        priority: 'high',
        completed: false,
      },
      {
        id: 'task-5',
        date: dateOffset(1),
        dayLabel: dayLabel(1),
        title: 'Review Regularization & Dropout summary',
        subject: 'Computer Science',
        topic: 'Regularization',
        materialId: 'mat-ml-202',
        durationMinutes: 35,
        taskType: 'reading',
        priority: 'medium',
        completed: false,
      },
      {
        id: 'task-6',
        date: dateOffset(2),
        dayLabel: dayLabel(2),
        title: 'Flashcard mastery sprint: Monetary Policy',
        subject: 'Economics',
        topic: 'Monetary Policy',
        materialId: 'mat-econ-105',
        durationMinutes: 30,
        taskType: 'flashcards',
        priority: 'normal',
        completed: false,
      },
    ],
    studyMetrics: [
      { day: 'Mon', minutes: 95, sessionsCompleted: 3 },
      { day: 'Tue', minutes: 120, sessionsCompleted: 4 },
      { day: 'Wed', minutes: 75, sessionsCompleted: 2 },
      { day: 'Thu', minutes: 140, sessionsCompleted: 4 },
      { day: 'Fri', minutes: 110, sessionsCompleted: 3 },
      { day: 'Sat', minutes: 85, sessionsCompleted: 2 },
      { day: 'Sun', minutes: 100, sessionsCompleted: 3 },
    ],
  };
}
