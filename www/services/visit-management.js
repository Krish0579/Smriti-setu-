/**
 * Visit Management & Documentation System for ASHA/Nurse Portal
 * ==============================================================
 * 
 * Comprehensive home visit tracking and documentation:
 * - Visit scheduling and calendar
 * - Visit checklists and protocols
 * - Progress notes and observations
 * - Follow-up reminders
 * - Family counseling records
 * - Referral management
 * - Visit statistics and reporting
 */

const now = () => new Date().toISOString();
const id = prefix => `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;

// ============================================
// Visit Types & Templates
// ============================================

export const VISIT_TYPES = {
  initial_assessment: {
    id: 'initial_assessment',
    name: 'Initial Assessment',
    duration: 60,
    checklist: [
      'Patient demographic information',
      'Medical history collection',
      'Current medications review',
      'Cognitive screening (MoCA/MMSE)',
      'Baseline vital signs',
      'Home environment assessment',
      'Caregiver assessment',
      'Care plan development'
    ]
  },
  
  routine_followup: {
    id: 'routine_followup',
    name: 'Routine Follow-up',
    duration: 30,
    checklist: [
      'Vital signs monitoring',
      'Medication compliance check',
      'Cognitive status review',
      'Activities of daily living (ADL)',
      'Caregiver well-being',
      'Safety concerns review',
      'Care plan updates'
    ]
  },
  
  medication_management: {
    id: 'medication_management',
    name: 'Medication Management',
    duration: 20,
    checklist: [
      'Current medication list review',
      'Dosage verification',
      'Side effects assessment',
      'Adherence evaluation',
      'Medication storage check',
      'Refill needs',
      'Drug interactions review'
    ]
  },
  
  crisis_intervention: {
    id: 'crisis_intervention',
    name: 'Crisis Intervention',
    duration: 45,
    checklist: [
      'Immediate safety assessment',
      'Vital signs (if applicable)',
      'Crisis situation documentation',
      'Emergency contacts notification',
      'Intervention steps taken',
      'Referral/hospitalization decision',
      'Follow-up plan'
    ]
  },
  
  family_counseling: {
    id: 'family_counseling',
    name: 'Family Counseling',
    duration: 40,
    checklist: [
      'Caregiver burden assessment',
      'Family dynamics evaluation',
      'Education on dementia care',
      'Coping strategies discussion',
      'Resource information sharing',
      'Support group referral',
      'Future planning guidance'
    ]
  },
  
  cognitive_intervention: {
    id: 'cognitive_intervention',
    name: 'Cognitive Intervention',
    duration: 45,
    checklist: [
      'Current cognitive status',
      'Memory exercises conducted',
      'Reality orientation',
      'Activities participation',
      'Progress evaluation',
      'Next session planning'
    ]
  }
};

// ============================================
// Visit Record Structure
// ============================================

export function createVisit(patientId, visitType, scheduledFor, assignedTo) {
  const template = VISIT_TYPES[visitType] || VISIT_TYPES.routine_followup;
  
  return {
    id: id('visit'),
    patientId,
    visitType,
    visitTypeName: template.name,
    scheduledFor,
    estimatedDuration: template.duration,
    assignedTo,
    status: 'scheduled', // scheduled, in_progress, completed, cancelled, missed
    
    // Visit execution
    startTime: null,
    endTime: null,
    actualDuration: null,
    
    // Checklist
    checklist: template.checklist.map(item => ({
      item,
      completed: false,
      notes: ''
    })),
    
    // Documentation
    chiefComplaint: '',
    subjective: '', // Patient/family reports
    objective: '', // Observations and measurements
    assessment: '', // Clinical judgment
    plan: '', // Next steps and interventions
    
    // Clinical data collected during visit
    vitalsCollected: [],
    assessmentsPerformed: [],
    medicationsReviewed: false,
    
    // Outcomes
    interventionsProvided: [],
    educationProvided: [],
    referralsMade: [],
    
    // Follow-up
    followUpRequired: false,
    followUpDate: null,
    followUpNotes: '',
    
    // Metadata
    createdAt: now(),
    completedAt: null,
    cancelledAt: null,
    cancellationReason: '',
    
    // Signatures
    ashaSignature: null,
    familySignature: null
  };
}

// ============================================
// Visit Status Management
// ============================================

export function startVisit(visit) {
  return {
    ...visit,
    status: 'in_progress',
    startTime: now()
  };
}

export function completeVisit(visit, documentation) {
  const endTime = now();
  const duration = Math.round(
    (new Date(endTime) - new Date(visit.startTime)) / 60000
  );
  
  return {
    ...visit,
    ...documentation,
    status: 'completed',
    endTime,
    actualDuration: duration,
    completedAt: endTime
  };
}

export function cancelVisit(visit, reason) {
  return {
    ...visit,
    status: 'cancelled',
    cancelledAt: now(),
    cancellationReason: reason
  };
}

export function markVisitMissed(visit) {
  return {
    ...visit,
    status: 'missed',
    cancelledAt: now()
  };
}

// ============================================
// SOAP Notes (Standard Medical Documentation)
// ============================================

export function createSOAPNote(visit, soapData) {
  return {
    visitId: visit.id,
    patientId: visit.patientId,
    
    // Subjective
    chiefComplaint: soapData.chiefComplaint || '',
    historyOfPresentIllness: soapData.historyOfPresentIllness || '',
    patientReports: soapData.patientReports || '',
    familyReports: soapData.familyReports || '',
    
    // Objective
    vitalSigns: soapData.vitalSigns || {},
    physicalExam: soapData.physicalExam || '',
    cognitiveStatus: soapData.cognitiveStatus || '',
    functionalStatus: soapData.functionalStatus || '',
    observations: soapData.observations || '',
    
    // Assessment
    primaryDiagnosis: soapData.primaryDiagnosis || '',
    secondaryDiagnoses: soapData.secondaryDiagnoses || [],
    clinicalImpression: soapData.clinicalImpression || '',
    riskFactors: soapData.riskFactors || [],
    progressEvaluation: soapData.progressEvaluation || '',
    
    // Plan
    interventions: soapData.interventions || [],
    medications: soapData.medications || [],
    referrals: soapData.referrals || [],
    followUp: soapData.followUp || {},
    patientEducation: soapData.patientEducation || [],
    caregiverInstructions: soapData.caregiverInstructions || '',
    
    createdAt: now(),
    createdBy: visit.assignedTo
  };
}

// ============================================
// Visit Scheduling
// ============================================

export function scheduleVisit(patientId, visitType, date, time, ashaId, notes = '') {
  const scheduledFor = `${date}T${time}`;
  
  return createVisit(patientId, visitType, scheduledFor, ashaId);
}

export function getUpcomingVisits(store, ashaId, days = 7) {
  const visits = store.get('visits', []);
  const now = new Date();
  const futureDate = new Date();
  futureDate.setDate(futureDate.getDate() + days);
  
  return visits
    .filter(v => 
      v.assignedTo === ashaId &&
      v.status === 'scheduled' &&
      new Date(v.scheduledFor) >= now &&
      new Date(v.scheduledFor) <= futureDate
    )
    .sort((a, b) => new Date(a.scheduledFor) - new Date(b.scheduledFor));
}

export function getTodayVisits(store, ashaId) {
  const visits = store.get('visits', []);
  const today = new Date().toDateString();
  
  return visits
    .filter(v => 
      v.assignedTo === ashaId &&
      new Date(v.scheduledFor).toDateString() === today
    )
    .sort((a, b) => new Date(a.scheduledFor) - new Date(b.scheduledFor));
}

export function getPatientVisits(store, patientId, limit = 10) {
  const visits = store.get('visits', []);
  
  return visits
    .filter(v => v.patientId === patientId)
    .sort((a, b) => new Date(b.scheduledFor) - new Date(a.scheduledFor))
    .slice(0, limit);
}

// ============================================
// Referral Management
// ============================================

export function createReferral(patientId, referralType, reason, urgency, details) {
  return {
    id: id('referral'),
    patientId,
    referralType, // 'specialist', 'hospital', 'diagnostic', 'therapy', 'social_service'
    reason,
    urgency, // 'routine', 'urgent', 'emergency'
    details,
    status: 'pending', // pending, scheduled, completed, cancelled
    
    referredTo: '',
    referredBy: '',
    referralDate: now(),
    
    appointmentDate: null,
    outcome: '',
    report: '',
    
    createdAt: now(),
    completedAt: null
  };
}

export const REFERRAL_TYPES = {
  neurologist: 'Neurologist',
  psychiatrist: 'Psychiatrist',
  geriatrician: 'Geriatrician',
  cardiologist: 'Cardiologist',
  diabetologist: 'Diabetologist',
  physiotherapy: 'Physiotherapy',
  occupational_therapy: 'Occupational Therapy',
  speech_therapy: 'Speech Therapy',
  mri_scan: 'MRI Scan',
  ct_scan: 'CT Scan',
  lab_tests: 'Laboratory Tests',
  hospital_admission: 'Hospital Admission',
  daycare: 'Daycare Center',
  support_group: 'Support Group',
  legal_aid: 'Legal Aid',
  financial_assistance: 'Financial Assistance'
};

// ============================================
// Progress Tracking
// ============================================

export function calculateVisitMetrics(store, patientId, periodDays = 30) {
  const visits = getPatientVisits(store, patientId, 100);
  const cutoff = new Date();
  cutoff.setDate(cutoff.getDate() - periodDays);
  
  const recentVisits = visits.filter(v => new Date(v.scheduledFor) >= cutoff);
  
  const completed = recentVisits.filter(v => v.status === 'completed').length;
  const missed = recentVisits.filter(v => v.status === 'missed').length;
  const cancelled = recentVisits.filter(v => v.status === 'cancelled').length;
  const scheduled = recentVisits.filter(v => v.status === 'scheduled').length;
  
  const completionRate = recentVisits.length > 0 
    ? Math.round((completed / recentVisits.length) * 100)
    : 0;
  
  return {
    totalVisits: recentVisits.length,
    completed,
    missed,
    cancelled,
    scheduled,
    completionRate,
    averageDuration: completed > 0
      ? Math.round(
          recentVisits
            .filter(v => v.actualDuration)
            .reduce((sum, v) => sum + v.actualDuration, 0) / completed
        )
      : 0
  };
}

export function getVisitTrend(store, patientId, months = 6) {
  const visits = getPatientVisits(store, patientId, 200);
  const cutoff = new Date();
  cutoff.setMonth(cutoff.getMonth() - months);
  
  const monthlyData = {};
  
  visits
    .filter(v => new Date(v.scheduledFor) >= cutoff)
    .forEach(visit => {
      const monthKey = new Date(visit.scheduledFor).toISOString().slice(0, 7);
      if (!monthlyData[monthKey]) {
        monthlyData[monthKey] = { total: 0, completed: 0, missed: 0 };
      }
      monthlyData[monthKey].total++;
      if (visit.status === 'completed') monthlyData[monthKey].completed++;
      if (visit.status === 'missed') monthlyData[monthKey].missed++;
    });
  
  return Object.entries(monthlyData)
    .sort((a, b) => a[0].localeCompare(b[0]))
    .map(([month, data]) => ({ month, ...data }));
}

// ============================================
// Storage Functions
// ============================================

export function saveVisit(store, visit) {
  const visits = store.get('visits', []);
  const existingIndex = visits.findIndex(v => v.id === visit.id);
  
  if (existingIndex >= 0) {
    visits[existingIndex] = visit;
  } else {
    visits.push(visit);
  }
  
  store.set('visits', visits);
  return visit;
}

export function getVisit(store, visitId) {
  const visits = store.get('visits', []);
  return visits.find(v => v.id === visitId);
}

export function deleteVisit(store, visitId) {
  const visits = store.get('visits', []);
  const filtered = visits.filter(v => v.id !== visitId);
  store.set('visits', filtered);
}

export function saveReferral(store, referral) {
  const referrals = store.get('referrals', []);
  const existingIndex = referrals.findIndex(r => r.id === referral.id);
  
  if (existingIndex >= 0) {
    referrals[existingIndex] = referral;
  } else {
    referrals.push(referral);
  }
  
  store.set('referrals', referrals);
  return referral;
}

export function getPatientReferrals(store, patientId) {
  const referrals = store.get('referrals', []);
  return referrals
    .filter(r => r.patientId === patientId)
    .sort((a, b) => new Date(b.referralDate) - new Date(a.referralDate));
}

// ============================================
// Alerts & Reminders
// ============================================

export function getVisitAlerts(store, ashaId) {
  const alerts = [];
  const now = new Date();
  
  // Overdue visits
  const visits = store.get('visits', []);
  const overdueVisits = visits.filter(v => 
    v.assignedTo === ashaId &&
    v.status === 'scheduled' &&
    new Date(v.scheduledFor) < now
  );
  
  if (overdueVisits.length > 0) {
    alerts.push({
      type: 'overdue_visits',
      severity: 'high',
      message: `${overdueVisits.length} overdue visit(s)`,
      count: overdueVisits.length
    });
  }
  
  // Upcoming today
  const todayVisits = getTodayVisits(store, ashaId)
    .filter(v => v.status === 'scheduled');
  
  if (todayVisits.length > 0) {
    alerts.push({
      type: 'today_visits',
      severity: 'normal',
      message: `${todayVisits.length} visit(s) scheduled today`,
      count: todayVisits.length
    });
  }
  
  // Pending follow-ups
  const completedVisits = visits.filter(v =>
    v.assignedTo === ashaId &&
    v.status === 'completed' &&
    v.followUpRequired &&
    v.followUpDate &&
    new Date(v.followUpDate) <= now
  );
  
  if (completedVisits.length > 0) {
    alerts.push({
      type: 'pending_followups',
      severity: 'medium',
      message: `${completedVisits.length} follow-up(s) due`,
      count: completedVisits.length
    });
  }
  
  return alerts;
}

export function ensureStarterVisits(store, ashaId = 'asha_001', patientId = 'elder_001') {
  if (!store) return;
  const existing = store.get('visits', []);
  if (!existing || existing.length === 0) {
    const today = new Date().toISOString().slice(0, 10);
    const in3Days = new Date(Date.now() + 3 * 86400000).toISOString().slice(0, 10);
    const v1 = scheduleVisit(patientId, 'routine_followup', today, '10:30', ashaId, 'Routine hydration & medication checkup');
    const v2 = scheduleVisit(patientId, 'cognitive_assessment', in3Days, '14:00', ashaId, 'Bi-weekly cognitive checkup & reminiscence talk');
    saveVisit(store, v1);
    saveVisit(store, v2);
  }
}
