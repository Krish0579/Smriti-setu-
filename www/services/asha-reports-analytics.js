/**
 * Reports & Analytics System for ASHA/Nurse Portal
 * =================================================
 * 
 * Comprehensive reporting and analytics:
 * - Patient progress reports
 * - Clinical summary reports
 * - Visit statistics and trends
 * - Cohort analysis
 * - Performance metrics
 * - Exportable reports (PDF, print)
 * - Data visualization
 */

const now = () => new Date().toISOString();

// ============================================
// Patient Progress Report
// ============================================

export function generatePatientProgressReport(store, patientId, periodMonths = 6) {
  const careRecords = store.get('careRecords', {});
  const patient = careRecords.patients?.find(p => p.id === patientId);
  
  if (!patient) return null;
  
  const cutoffDate = new Date();
  cutoffDate.setMonth(cutoffDate.getMonth() - periodMonths);
  
  // Cognitive Assessments
  const assessments = store.get('clinicalAssessments', {})[patientId] || [];
  const recentAssessments = assessments.filter(a => 
    new Date(a.completedAt) >= cutoffDate
  ).sort((a, b) => new Date(a.completedAt) - new Date(b.completedAt));
  
  // Vitals History
  const vitals = store.get('vitalsRecords', {})[patientId] || [];
  const recentVitals = vitals.filter(v => 
    new Date(v.recordedAt) >= cutoffDate
  );
  
  // Visit History
  const visits = store.get('visits', []).filter(v => 
    v.patientId === patientId &&
    new Date(v.scheduledFor) >= cutoffDate
  );
  
  // Calculate trends
  const cognitivetrend = calculateCognitiveTrend(recentAssessments);
  const vitalsTrends = calculateVitalsTrends(recentVitals);
  const visitCompliance = calculateVisitCompliance(visits);
  
  return {
    patient: {
      id: patient.id,
      name: patient.name,
      preferredName: patient.preferredName,
      dateOfBirth: patient.dateOfBirth,
      age: calculateAge(patient.dateOfBirth),
      language: patient.language
    },
    reportPeriod: {
      from: cutoffDate.toISOString(),
      to: now(),
      months: periodMonths
    },
    cognition: {
      assessmentCount: recentAssessments.length,
      latestScore: recentAssessments[recentAssessments.length - 1]?.totalScore || null,
      trend: cognitivetrend,
      assessments: recentAssessments.map(a => ({
        date: a.completedAt,
        type: a.assessmentType,
        score: a.totalScore,
        severity: a.severity
      }))
    },
    vitals: {
      recordCount: recentVitals.length,
      trends: vitalsTrends,
      alerts: recentVitals.filter(v => v.flags?.length > 0).length
    },
    visits: {
      total: visits.length,
      completed: visits.filter(v => v.status === 'completed').length,
      missed: visits.filter(v => v.status === 'missed').length,
      compliance: visitCompliance
    },
    interventions: aggregateInterventions(visits),
    recommendations: generateRecommendations(recentAssessments, recentVitals, visits),
    generatedAt: now(),
    generatedBy: 'System'
  };
}

// ============================================
// Clinical Summary Report
// ============================================

export function generateClinicalSummary(store, patientId) {
  const careRecords = store.get('careRecords', {});
  const patient = careRecords.patients?.find(p => p.id === patientId);
  
  if (!patient) return null;
  
  // Latest assessments
  const assessments = store.get('clinicalAssessments', {})[patientId] || [];
  const latestMoCA = assessments
    .filter(a => a.assessmentType === 'moca')
    .sort((a, b) => new Date(b.completedAt) - new Date(a.completedAt))[0];
  const latestMMSE = assessments
    .filter(a => a.assessmentType === 'mmse')
    .sort((a, b) => new Date(b.completedAt) - new Date(a.completedAt))[0];
  
  // Latest vitals
  const vitals = store.get('vitalsRecords', {})[patientId] || [];
  const latestVitals = {
    bp: vitals.filter(v => v.vitalType === 'bp').sort((a, b) => new Date(b.recordedAt) - new Date(a.recordedAt))[0],
    spo2: vitals.filter(v => v.vitalType === 'spo2').sort((a, b) => new Date(b.recordedAt) - new Date(a.recordedAt))[0],
    glucose: vitals.filter(v => v.vitalType === 'glucose').sort((a, b) => new Date(b.recordedAt) - new Date(a.recordedAt))[0]
  };
  
  // Active referrals
  const referrals = store.get('referrals', []).filter(r => 
    r.patientId === patientId && r.status === 'pending'
  );
  
  // Current medications from latest visit
  const visits = store.get('visits', []).filter(v => 
    v.patientId === patientId && v.status === 'completed'
  ).sort((a, b) => new Date(b.completedAt) - new Date(a.completedAt));
  
  return {
    patient: {
      name: patient.name,
      preferredName: patient.preferredName,
      age: calculateAge(patient.dateOfBirth),
      caregiver: patient.caregiverName,
      contact: patient.caregiverContact
    },
    cognitiveStatus: {
      moca: latestMoCA ? {
        score: latestMoCA.totalScore,
        date: latestMoCA.completedAt,
        severity: latestMoCA.severity,
        interpretation: latestMoCA.interpretation
      } : null,
      mmse: latestMMSE ? {
        score: latestMMSE.totalScore,
        date: latestMMSE.completedAt,
        severity: latestMMSE.severity,
        interpretation: latestMMSE.interpretation
      } : null
    },
    currentVitals: {
      bloodPressure: latestVitals.bp ? `${latestVitals.bp.value.systolic}/${latestVitals.bp.value.diastolic}` : 'Not recorded',
      spo2: latestVitals.spo2 ? `${latestVitals.spo2.value}%` : 'Not recorded',
      glucose: latestVitals.glucose ? `${latestVitals.glucose.value} mg/dL` : 'Not recorded'
    },
    activeReferrals: referrals.map(r => ({
      type: r.referralType,
      reason: r.reason,
      urgency: r.urgency,
      date: r.referralDate
    })),
    recentVisits: visits.slice(0, 3).map(v => ({
      date: v.completedAt,
      type: v.visitTypeName,
      duration: v.actualDuration
    })),
    generatedAt: now()
  };
}

// ============================================
// ASHA Performance Dashboard
// ============================================

export function generateAshaPerformanceReport(store, ashaId, periodDays = 30) {
  const cutoffDate = new Date();
  cutoffDate.setDate(cutoffDate.getDate() - periodDays);
  
  const visits = store.get('visits', []).filter(v => 
    v.assignedTo === ashaId &&
    new Date(v.scheduledFor) >= cutoffDate
  );
  
  const patients = store.get('careRecords', {}).patients || [];
  const myPatients = patients.length; // In real app, filter by assignment
  
  const completed = visits.filter(v => v.status === 'completed').length;
  const missed = visits.filter(v => v.status === 'missed').length;
  const cancelled = visits.filter(v => v.status === 'cancelled').length;
  
  const totalScheduled = completed + missed + cancelled;
  const completionRate = totalScheduled > 0 ? Math.round((completed / totalScheduled) * 100) : 0;
  
  // Average visit duration
  const completedVisits = visits.filter(v => v.status === 'completed' && v.actualDuration);
  const avgDuration = completedVisits.length > 0
    ? Math.round(completedVisits.reduce((sum, v) => sum + v.actualDuration, 0) / completedVisits.length)
    : 0;
  
  // Assessments performed
  const assessments = Object.values(store.get('clinicalAssessments', {}))
    .flat()
    .filter(a => new Date(a.completedAt) >= cutoffDate);
  
  // Vitals recorded
  const vitals = Object.values(store.get('vitalsRecords', {}))
    .flat()
    .filter(v => new Date(v.recordedAt) >= cutoffDate);
  
  return {
    ashaId,
    period: { days: periodDays, from: cutoffDate.toISOString(), to: now() },
    patients: {
      total: myPatients,
      active: myPatients // In real app, calculate active patients
    },
    visits: {
      total: visits.length,
      completed,
      missed,
      cancelled,
      completionRate,
      avgDuration
    },
    assessments: {
      total: assessments.length,
      moca: assessments.filter(a => a.assessmentType === 'moca').length,
      mmse: assessments.filter(a => a.assessmentType === 'mmse').length
    },
    vitals: {
      total: vitals.length,
      bp: vitals.filter(v => v.vitalType === 'bp').length,
      spo2: vitals.filter(v => v.vitalType === 'spo2').length,
      glucose: vitals.filter(v => v.vitalType === 'glucose').length
    },
    quality: {
      documentationRate: calculateDocumentationRate(visits),
      timelinessScore: calculateTimelinessScore(visits)
    },
    generatedAt: now()
  };
}

// ============================================
// Cohort Analysis
// ============================================

export function generateCohortAnalysis(store) {
  const patients = store.get('careRecords', {}).patients || [];
  const assessments = store.get('clinicalAssessments', {});
  const vitals = store.get('vitalsRecords', {});
  
  // Severity distribution
  const severityDistribution = { normal: 0, mild: 0, moderate: 0, severe: 0 };
  
  patients.forEach(patient => {
    const patientAssessments = assessments[patient.id] || [];
    const latest = patientAssessments.sort((a, b) => 
      new Date(b.completedAt) - new Date(a.completedAt)
    )[0];
    
    if (latest?.severity) {
      severityDistribution[latest.severity]++;
    }
  });
  
  // Age distribution
  const ageGroups = { '60-69': 0, '70-79': 0, '80-89': 0, '90+': 0 };
  
  patients.forEach(patient => {
    const age = calculateAge(patient.dateOfBirth);
    if (age >= 90) ageGroups['90+']++;
    else if (age >= 80) ageGroups['80-89']++;
    else if (age >= 70) ageGroups['70-79']++;
    else if (age >= 60) ageGroups['60-69']++;
  });
  
  // Vital alerts
  const totalVitals = Object.values(vitals).flat();
  const criticalAlerts = totalVitals.filter(v => v.severity === 'critical').length;
  
  return {
    totalPatients: patients.length,
    severityDistribution,
    ageGroups,
    vitalAlerts: criticalAlerts,
    generatedAt: now()
  };
}

// ============================================
// Helper Functions
// ============================================

function calculateAge(dateOfBirth) {
  if (!dateOfBirth) return null;
  const today = new Date();
  const birth = new Date(dateOfBirth);
  let age = today.getFullYear() - birth.getFullYear();
  const monthDiff = today.getMonth() - birth.getMonth();
  if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birth.getDate())) {
    age--;
  }
  return age;
}

function calculateCognitiveTrend(assessments) {
  if (assessments.length < 2) return 'insufficient_data';
  
  const scores = assessments.map(a => a.totalScore);
  const first = scores[0];
  const last = scores[scores.length - 1];
  const diff = last - first;
  
  if (diff > 2) return 'improving';
  if (diff < -2) return 'declining';
  return 'stable';
}

function calculateVitalsTrends(vitals) {
  const trends = {};
  
  const bpRecords = vitals.filter(v => v.vitalType === 'bp');
  if (bpRecords.length >= 3) {
    const avgSystolic = Math.round(
      bpRecords.reduce((sum, v) => sum + v.value.systolic, 0) / bpRecords.length
    );
    trends.bloodPressure = {
      average: `${avgSystolic}/${Math.round(bpRecords.reduce((sum, v) => sum + v.value.diastolic, 0) / bpRecords.length)}`,
      readings: bpRecords.length
    };
  }
  
  return trends;
}

function calculateVisitCompliance(visits) {
  const scheduled = visits.filter(v => 
    v.status === 'completed' || v.status === 'missed'
  ).length;
  const completed = visits.filter(v => v.status === 'completed').length;
  
  return scheduled > 0 ? Math.round((completed / scheduled) * 100) : 0;
}

function aggregateInterventions(visits) {
  const interventions = {};
  
  visits.forEach(visit => {
    if (visit.interventionsProvided) {
      visit.interventionsProvided.forEach(intervention => {
        interventions[intervention] = (interventions[intervention] || 0) + 1;
      });
    }
  });
  
  return interventions;
}

function generateRecommendations(assessments, vitals, visits) {
  const recommendations = [];
  
  // Cognitive decline
  const latestAssessment = assessments[assessments.length - 1];
  if (latestAssessment?.severity === 'moderate' || latestAssessment?.severity === 'severe') {
    recommendations.push({
      priority: 'high',
      category: 'cognitive',
      recommendation: 'Consider referral to neurologist for comprehensive evaluation'
    });
  }
  
  // Vital alerts
  const criticalVitals = vitals.filter(v => v.severity === 'critical');
  if (criticalVitals.length > 0) {
    recommendations.push({
      priority: 'urgent',
      category: 'vitals',
      recommendation: 'Critical vital signs detected - immediate medical attention required'
    });
  }
  
  // Visit compliance
  const missedVisits = visits.filter(v => v.status === 'missed').length;
  if (missedVisits > 2) {
    recommendations.push({
      priority: 'medium',
      category: 'compliance',
      recommendation: 'Multiple missed visits - family engagement and support needed'
    });
  }
  
  return recommendations;
}

function calculateDocumentationRate(visits) {
  const completed = visits.filter(v => v.status === 'completed');
  const documented = completed.filter(v => 
    v.subjective || v.objective || v.assessment || v.plan
  );
  
  return completed.length > 0 
    ? Math.round((documented.length / completed.length) * 100)
    : 0;
}

function calculateTimelinessScore(visits) {
  const completed = visits.filter(v => v.status === 'completed');
  const onTime = completed.filter(v => {
    const scheduled = new Date(v.scheduledFor);
    const actual = new Date(v.startTime);
    const diff = (actual - scheduled) / 60000; // minutes
    return diff >= -15 && diff <= 15; // Within 15 minutes
  });
  
  return completed.length > 0
    ? Math.round((onTime.length / completed.length) * 100)
    : 0;
}

// ============================================
// Export Functions
// ============================================

export function exportReportAsJSON(report) {
  return JSON.stringify(report, null, 2);
}

export function exportReportAsCSV(report) {
  // Simple CSV export for tabular data
  // This is a basic implementation
  let csv = '';
  
  if (report.cognition?.assessments) {
    csv += 'Date,Assessment Type,Score,Severity\n';
    report.cognition.assessments.forEach(a => {
      csv += `${a.date},${a.type},${a.score},${a.severity}\n`;
    });
  }
  
  return csv;
}

export function generatePrintableReport(report) {
  // Returns HTML string for printing
  return `
    <!DOCTYPE html>
    <html>
    <head>
      <title>Clinical Report - ${report.patient?.name}</title>
      <style>
        body { font-family: Arial, sans-serif; margin: 40px; }
        h1 { color: #083727; }
        h2 { color: #166534; margin-top: 24px; }
        table { width: 100%; border-collapse: collapse; margin: 16px 0; }
        th, td { border: 1px solid #ddd; padding: 8px; text-align: left; }
        th { background-color: #f0fdf4; }
        .header { display: flex; justify-content: space-between; margin-bottom: 24px; }
        @media print { .no-print { display: none; } }
      </style>
    </head>
    <body>
      <div class="header">
        <div>
          <h1>SmritiSetu - Clinical Report</h1>
          <p><strong>Patient:</strong> ${report.patient?.name}</p>
        </div>
        <div>
          <p><strong>Generated:</strong> ${new Date(report.generatedAt).toLocaleString('en-IN')}</p>
        </div>
      </div>
      
      <h2>Cognitive Status</h2>
      <p>Latest Score: ${report.cognition?.latestScore || 'N/A'} | Trend: ${report.cognition?.trend || 'N/A'}</p>
      
      <h2>Visit Summary</h2>
      <p>Total: ${report.visits?.total} | Completed: ${report.visits?.completed} | Compliance: ${report.visits?.compliance}%</p>
      
      <button class="no-print" onclick="window.print()">Print Report</button>
    </body>
    </html>
  `;
}
