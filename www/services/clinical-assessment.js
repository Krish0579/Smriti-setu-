/**
 * Clinical Assessment Module for ASHA/Nurse Portal
 * ===================================================
 * 
 * Comprehensive cognitive assessment tools:
 * - MoCA (Montreal Cognitive Assessment) - 30 points
 * - MMSE (Mini-Mental State Examination) - 30 points
 * - Clock Drawing Test
 * - Verbal Fluency Test
 * - Memory Recall Tests
 * - Executive Function Tests
 * 
 * All assessments follow internationally validated protocols
 * and are adapted for Northern Indian languages.
 */

const now = () => new Date().toISOString();
const id = prefix => `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;

// ============================================
// MoCA (Montreal Cognitive Assessment)
// ============================================

export const MOCA_ASSESSMENT = {
  id: 'moca',
  name: 'Montreal Cognitive Assessment (MoCA)',
  version: '8.1',
  totalPoints: 30,
  passingScore: 26,
  mildCognitiveImpairmentRange: [18, 25],
  duration: '10-15 minutes',
  
  sections: [
    {
      id: 'visuospatial',
      name: 'Visuospatial/Executive',
      maxPoints: 5,
      tests: [
        {
          id: 'trail_making',
          name: 'Trail Making Test',
          points: 1,
          instruction: 'Connect numbers and letters in alternating order: 1-A-2-B-3-C-4-D-5-E',
          scoring: 'Complete correctly without errors'
        },
        {
          id: 'cube_copy',
          name: 'Cube Copy',
          points: 1,
          instruction: 'Copy this 3D cube exactly',
          scoring: 'All lines drawn, 3D perspective correct'
        },
        {
          id: 'clock_drawing',
          name: 'Clock Drawing',
          points: 3,
          instruction: 'Draw a clock showing 10 past 11',
          scoring: {
            contour: 1,
            numbers: 1,
            hands: 1
          }
        }
      ]
    },
    {
      id: 'naming',
      name: 'Naming',
      maxPoints: 3,
      tests: [
        {
          id: 'animal_naming',
          name: 'Animal Naming',
          points: 3,
          instruction: 'Name these animals: Lion, Rhinoceros, Camel',
          images: ['lion.jpg', 'rhino.jpg', 'camel.jpg']
        }
      ]
    },
    {
      id: 'memory',
      name: 'Memory',
      maxPoints: 5,
      tests: [
        {
          id: 'word_recall_registration',
          name: 'Word Recall - Registration',
          points: 0, // No points for registration
          instruction: 'I will read 5 words. Listen carefully and repeat them back.',
          words: ['Face', 'Velvet', 'Church', 'Daisy', 'Red'],
          hindiWords: ['चेहरा', 'मखमल', 'मंदिर', 'फूल', 'लाल'],
          trials: 2
        },
        {
          id: 'word_recall_delayed',
          name: 'Word Recall - Delayed',
          points: 5,
          instruction: 'Now tell me the 5 words I asked you to remember.',
          scoring: '1 point per word recalled without cues'
        }
      ]
    },
    {
      id: 'attention',
      name: 'Attention',
      maxPoints: 6,
      tests: [
        {
          id: 'digit_forward',
          name: 'Digit Span - Forward',
          points: 1,
          instruction: 'Repeat these numbers: 2-1-8-5-4',
          sequence: [2, 1, 8, 5, 4]
        },
        {
          id: 'digit_backward',
          name: 'Digit Span - Backward',
          points: 1,
          instruction: 'Repeat these numbers backward: 7-4-2',
          sequence: [7, 4, 2]
        },
        {
          id: 'vigilance',
          name: 'Vigilance',
          points: 1,
          instruction: 'Tap when you hear the letter A',
          sequence: 'F B A C M N A A J K L B A F A K D E A A A J A M O F A A B'
        },
        {
          id: 'serial_7s',
          name: 'Serial 7 Subtraction',
          points: 3,
          instruction: 'Start at 100 and subtract 7 each time',
          answers: [93, 86, 79, 72, 65]
        }
      ]
    },
    {
      id: 'language',
      name: 'Language',
      maxPoints: 3,
      tests: [
        {
          id: 'sentence_repeat',
          name: 'Sentence Repetition',
          points: 2,
          sentences: [
            'I only know that John is the one to help today.',
            'The cat always hid under the couch when dogs were in the room.'
          ]
        },
        {
          id: 'verbal_fluency',
          name: 'Verbal Fluency',
          points: 1,
          instruction: 'Name as many animals as you can in 60 seconds',
          scoring: '11 or more animals = 1 point'
        }
      ]
    },
    {
      id: 'abstraction',
      name: 'Abstraction',
      maxPoints: 2,
      tests: [
        {
          id: 'similarities',
          name: 'Similarities',
          points: 2,
          questions: [
            { q: 'How are a train and bicycle alike?', answer: 'Both are transportation' },
            { q: 'How are a watch and ruler alike?', answer: 'Both are measuring instruments' }
          ]
        }
      ]
    },
    {
      id: 'orientation',
      name: 'Orientation',
      maxPoints: 6,
      tests: [
        {
          id: 'orientation_time_place',
          name: 'Time and Place Orientation',
          points: 6,
          questions: [
            { q: 'What is the date today?', points: 1 },
            { q: 'What month is it?', points: 1 },
            { q: 'What year is it?', points: 1 },
            { q: 'What day of the week is it?', points: 1 },
            { q: 'What place are we in?', points: 1 },
            { q: 'What city are we in?', points: 1 }
          ]
        }
      ]
    }
  ]
};

// ============================================
// MMSE (Mini-Mental State Examination)
// ============================================

export const MMSE_ASSESSMENT = {
  id: 'mmse',
  name: 'Mini-Mental State Examination (MMSE)',
  version: '2.0',
  totalPoints: 30,
  passingScore: 24,
  severityRanges: {
    normal: [24, 30],
    mild: [18, 23],
    moderate: [10, 17],
    severe: [0, 9]
  },
  duration: '7-10 minutes',
  
  sections: [
    {
      id: 'orientation',
      name: 'Orientation',
      maxPoints: 10,
      questions: [
        { q: 'What year is it?', points: 1, category: 'time' },
        { q: 'What season is it?', points: 1, category: 'time' },
        { q: 'What month is it?', points: 1, category: 'time' },
        { q: 'What is the date?', points: 1, category: 'time' },
        { q: 'What day of the week is it?', points: 1, category: 'time' },
        { q: 'What state are we in?', points: 1, category: 'place' },
        { q: 'What district are we in?', points: 1, category: 'place' },
        { q: 'What town/city are we in?', points: 1, category: 'place' },
        { q: 'What is the name of this place?', points: 1, category: 'place' },
        { q: 'What floor are we on?', points: 1, category: 'place' }
      ]
    },
    {
      id: 'registration',
      name: 'Registration',
      maxPoints: 3,
      instruction: 'Listen carefully. I will say 3 words. Repeat them after me.',
      words: ['Apple', 'Table', 'Penny'],
      hindiWords: ['सेब', 'मेज', 'पैसा'],
      trials: 3
    },
    {
      id: 'attention',
      name: 'Attention and Calculation',
      maxPoints: 5,
      instruction: 'Spell "WORLD" backwards',
      alternative: 'Count backwards from 100 by 7s (5 times)',
      answers: ['D-L-R-O-W', '93, 86, 79, 72, 65']
    },
    {
      id: 'recall',
      name: 'Recall',
      maxPoints: 3,
      instruction: 'What were the 3 words I asked you to remember?'
    },
    {
      id: 'language',
      name: 'Language',
      maxPoints: 8,
      tests: [
        { task: 'Name a pen', points: 1 },
        { task: 'Name a watch', points: 1 },
        { task: 'Repeat: "No ifs, ands, or buts"', points: 1 },
        { task: '3-step command: Take paper, fold in half, put on floor', points: 3 },
        { task: 'Read and obey: "Close your eyes"', points: 1 },
        { task: 'Write a sentence', points: 1 }
      ]
    },
    {
      id: 'visuospatial',
      name: 'Visuospatial',
      maxPoints: 1,
      instruction: 'Copy this design (two intersecting pentagons)'
    }
  ]
};

// ============================================
// Clock Drawing Test (Standalone)
// ============================================

export const CLOCK_DRAWING_TEST = {
  id: 'clock_drawing',
  name: 'Clock Drawing Test',
  maxPoints: 10,
  instruction: 'Draw a clock face with numbers and set the time to 10 past 11',
  
  scoring: {
    circle: 1,
    numbers_present: 1,
    numbers_correct_position: 1,
    numbers_sequence: 1,
    hour_hand: 2,
    minute_hand: 2,
    hands_correct_time: 2
  },
  
  interpretation: {
    normal: [7, 10],
    mild_impairment: [5, 6],
    moderate_impairment: [3, 4],
    severe_impairment: [0, 2]
  }
};

// ============================================
// Assessment Record Structure
// ============================================

export function createAssessmentRecord(patientId, assessmentType, conductedBy) {
  return {
    id: id('assessment'),
    patientId,
    assessmentType, // 'moca', 'mmse', 'clock_drawing'
    conductedBy,
    startTime: now(),
    endTime: null,
    status: 'in_progress', // 'in_progress', 'completed', 'abandoned'
    responses: [],
    totalScore: 0,
    maxScore: 30,
    percentageScore: 0,
    interpretation: '',
    notes: '',
    flaggedItems: [],
    completedAt: null
  };
}

export function scoreAssessment(assessment, responses) {
  let totalScore = 0;
  const maxScore = assessment.totalPoints;
  
  // Calculate score based on responses
  responses.forEach(response => {
    if (response.pointsAwarded) {
      totalScore += response.pointsAwarded;
    }
  });
  
  const percentageScore = Math.round((totalScore / maxScore) * 100);
  
  // Determine interpretation — supportive and non-diagnostic. SmritiSetu never diagnoses.
  // 'severity' is an internal engagement bucket (how much support was needed), NOT a clinical grade.
  let interpretation = '';
  let severity = 'normal';
  
  if (assessment.id === 'moca') {
    if (totalScore >= 26) {
      interpretation = 'Completed most items comfortably today';
      severity = 'normal';
    } else if (totalScore >= 18) {
      interpretation = 'Some items were challenging today';
      severity = 'mild';
    } else if (totalScore >= 10) {
      interpretation = 'Several items were challenging today';
      severity = 'moderate';
    } else {
      interpretation = 'Most items were challenging today';
      severity = 'severe';
    }
  } else if (assessment.id === 'mmse') {
    if (totalScore >= 24) {
      interpretation = 'Completed most items comfortably today';
      severity = 'normal';
    } else if (totalScore >= 18) {
      interpretation = 'Some items were challenging today';
      severity = 'mild';
    } else if (totalScore >= 10) {
      interpretation = 'Several items were challenging today';
      severity = 'moderate';
    } else {
      interpretation = 'Most items were challenging today';
      severity = 'severe';
    }
  }
  
  return {
    totalScore,
    maxScore,
    percentageScore,
    interpretation,
    severity,
    disclaimer: 'Supportive observation only — not a diagnosis or a clinical screening result. Please discuss with a qualified clinician before acting on it.',
    timestamp: now()
  };
}

// ============================================
// Storage Functions
// ============================================

export function saveAssessment(store, patientId, assessmentData) {
  const assessments = store.get('clinicalAssessments', {});
  
  if (!assessments[patientId]) {
    assessments[patientId] = [];
  }
  
  assessments[patientId].push({
    ...assessmentData,
    completedAt: now()
  });
  
  store.set('clinicalAssessments', assessments);
  return assessmentData;
}

export function getPatientAssessments(store, patientId) {
  const assessments = store.get('clinicalAssessments', {});
  return assessments[patientId] || [];
}

export function getLatestAssessment(store, patientId, assessmentType) {
  const assessments = getPatientAssessments(store, patientId);
  return assessments
    .filter(a => a.assessmentType === assessmentType)
    .sort((a, b) => new Date(b.completedAt) - new Date(a.completedAt))[0];
}

// ============================================
// Comparison & Trend Analysis
// ============================================

export function compareAssessments(previousAssessment, currentAssessment) {
  const scoreDiff = currentAssessment.totalScore - previousAssessment.totalScore;
  const percentageDiff = currentAssessment.percentageScore - previousAssessment.percentageScore;
  
  let trend = 'stable';
  let trendDescription = '';
  
  if (scoreDiff > 2) {
    trend = 'improving';
    trendDescription = `Improved by ${scoreDiff} points`;
  } else if (scoreDiff < -2) {
    trend = 'declining';
    trendDescription = `Declined by ${Math.abs(scoreDiff)} points`;
  } else {
    trend = 'stable';
    trendDescription = 'Minimal change';
  }
  
  return {
    trend,
    trendDescription,
    scoreDiff,
    percentageDiff,
    previousScore: previousAssessment.totalScore,
    currentScore: currentAssessment.totalScore,
    previousDate: previousAssessment.completedAt,
    currentDate: currentAssessment.completedAt
  };
}

export function getAssessmentTrend(store, patientId, assessmentType, limit = 5) {
  const assessments = getPatientAssessments(store, patientId)
    .filter(a => a.assessmentType === assessmentType)
    .sort((a, b) => new Date(a.completedAt) - new Date(b.completedAt))
    .slice(-limit);
  
  return assessments.map(a => ({
    date: a.completedAt,
    score: a.totalScore,
    percentage: a.percentageScore,
    severity: a.severity
  }));
}

export function ensureStarterAssessments(store, patientId = 'elder_001') {
  if (!store) return;
  const existing = getPatientAssessments(store, patientId);
  if (!existing || existing.length === 0) {
    saveAssessment(store, patientId, {
      assessmentType: 'moca',
      totalScore: 26,
      maxScore: 30,
      severity: 'normal',
      responses: []
    });
  }
}
