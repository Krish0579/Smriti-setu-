/**
 * Vitals Recording System for ASHA/Nurse Portal
 * ==============================================
 * 
 * Comprehensive vital signs tracking:
 * - Blood Pressure (Systolic/Diastolic)
 * - SpO2 (Oxygen Saturation)
 * - Pulse Rate
 * - Blood Glucose (Fasting/Random/PP)
 * - Temperature
 * - Weight & BMI
 * - Respiratory Rate
 * 
 * Features:
 * - Automatic validation and alerts
 * - Trend analysis
 * - WHO/ICMR standard reference ranges
 * - Multi-point daily tracking
 */

const now = () => new Date().toISOString();
const id = prefix => `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;

// ============================================
// Reference Ranges (WHO/ICMR Standards)
// ============================================

export const VITAL_RANGES = {
  bloodPressure: {
    systolic: {
      optimal: [90, 120],
      normal: [120, 130],
      elevated: [130, 140],
      high: [140, 180],
      critical: [180, 250]
    },
    diastolic: {
      optimal: [60, 80],
      normal: [80, 85],
      elevated: [85, 90],
      high: [90, 120],
      critical: [120, 150]
    }
  },
  
  spo2: {
    normal: [95, 100],
    mild_hypoxia: [90, 94],
    moderate_hypoxia: [85, 89],
    severe_hypoxia: [0, 84]
  },
  
  pulse: {
    bradycardia: [0, 60],
    normal: [60, 100],
    tachycardia: [100, 180]
  },
  
  glucose: {
    fasting: {
      normal: [70, 100],
      prediabetes: [100, 126],
      diabetes: [126, 400]
    },
    random: {
      normal: [70, 140],
      prediabetes: [140, 200],
      diabetes: [200, 400]
    },
    postprandial: {
      normal: [70, 140],
      prediabetes: [140, 200],
      diabetes: [200, 400]
    }
  },
  
  temperature: {
    hypothermia: [0, 35],
    normal: [36.1, 37.2],
    fever_low: [37.3, 38],
    fever_moderate: [38.1, 39],
    fever_high: [39.1, 42]
  },
  
  respiratoryRate: {
    bradypnea: [0, 12],
    normal: [12, 20],
    tachypnea: [20, 60]
  },
  
  bmi: {
    underweight: [0, 18.5],
    normal: [18.5, 24.9],
    overweight: [25, 29.9],
    obese_1: [30, 34.9],
    obese_2: [35, 39.9],
    obese_3: [40, 100]
  }
};

// ============================================
// Vital Sign Record Structure
// ============================================

export function createVitalRecord(patientId, vitalType, value, recordedBy, metadata = {}) {
  return {
    id: id('vital'),
    patientId,
    vitalType, // 'bp', 'spo2', 'pulse', 'glucose', 'temperature', 'weight', 'rr'
    value,
    metadata, // Additional fields like glucose type, position, etc.
    recordedBy,
    recordedAt: now(),
    validated: true,
    flags: [],
    notes: ''
  };
}

// ============================================
// Blood Pressure Recording
// ============================================

export function recordBloodPressure(patientId, systolic, diastolic, recordedBy, metadata = {}) {
  const record = createVitalRecord(patientId, 'bp', { systolic, diastolic }, recordedBy, {
    position: metadata.position || 'sitting', // sitting, standing, lying
    arm: metadata.arm || 'left', // left, right
    cuffSize: metadata.cuffSize || 'standard',
    ...metadata
  });
  
  // Validate and flag
  const validation = validateBloodPressure(systolic, diastolic);
  record.flags = validation.flags;
  record.severity = validation.severity;
  record.interpretation = validation.interpretation;
  
  return record;
}

export function validateBloodPressure(systolic, diastolic) {
  const flags = [];
  let severity = 'normal';
  let interpretation = '';
  
  // Systolic validation
  if (systolic < 90) {
    flags.push('Hypotension - systolic');
    severity = 'critical';
    interpretation = 'Low blood pressure - immediate attention needed';
  } else if (systolic >= 180) {
    flags.push('Hypertensive crisis - systolic');
    severity = 'critical';
    interpretation = 'Hypertensive crisis - urgent medical attention required';
  } else if (systolic >= 140) {
    flags.push('Hypertension');
    severity = 'high';
    interpretation = 'High blood pressure - medical consultation recommended';
  } else if (systolic >= 130) {
    flags.push('Elevated BP');
    severity = 'elevated';
    interpretation = 'Elevated blood pressure - lifestyle modifications advised';
  } else {
    interpretation = 'Blood pressure within normal range';
  }
  
  // Diastolic validation
  if (diastolic < 60) {
    flags.push('Hypotension - diastolic');
    severity = 'critical';
  } else if (diastolic >= 120) {
    flags.push('Hypertensive crisis - diastolic');
    severity = 'critical';
  } else if (diastolic >= 90) {
    flags.push('Hypertension - diastolic');
    if (severity !== 'critical') severity = 'high';
  }
  
  return { flags, severity, interpretation };
}

// ============================================
// SpO2 (Oxygen Saturation) Recording
// ============================================

export function recordSpO2(patientId, value, recordedBy, metadata = {}) {
  const record = createVitalRecord(patientId, 'spo2', value, recordedBy, {
    onOxygen: metadata.onOxygen || false,
    oxygenFlow: metadata.oxygenFlow || 0,
    ...metadata
  });
  
  const validation = validateSpO2(value);
  record.flags = validation.flags;
  record.severity = validation.severity;
  record.interpretation = validation.interpretation;
  
  return record;
}

export function validateSpO2(value) {
  const flags = [];
  let severity = 'normal';
  let interpretation = '';
  
  if (value >= 95) {
    interpretation = 'Oxygen saturation normal';
  } else if (value >= 90) {
    flags.push('Mild hypoxia');
    severity = 'mild';
    interpretation = 'Mild low oxygen - monitor closely';
  } else if (value >= 85) {
    flags.push('Moderate hypoxia');
    severity = 'moderate';
    interpretation = 'Moderate low oxygen - oxygen therapy may be needed';
  } else {
    flags.push('Severe hypoxia');
    severity = 'critical';
    interpretation = 'Critical low oxygen - immediate medical intervention required';
  }
  
  return { flags, severity, interpretation };
}

// ============================================
// Pulse Rate Recording
// ============================================

export function recordPulse(patientId, value, recordedBy, metadata = {}) {
  const record = createVitalRecord(patientId, 'pulse', value, recordedBy, {
    rhythm: metadata.rhythm || 'regular', // regular, irregular
    strength: metadata.strength || 'normal', // weak, normal, bounding
    ...metadata
  });
  
  const validation = validatePulse(value);
  record.flags = validation.flags;
  record.severity = validation.severity;
  record.interpretation = validation.interpretation;
  
  return record;
}

export function validatePulse(value) {
  const flags = [];
  let severity = 'normal';
  let interpretation = '';
  
  if (value < 60) {
    flags.push('Bradycardia');
    severity = 'abnormal';
    interpretation = 'Low heart rate - may require evaluation';
  } else if (value > 100) {
    flags.push('Tachycardia');
    severity = 'abnormal';
    interpretation = 'High heart rate - assess for causes';
  } else {
    interpretation = 'Heart rate within normal range';
  }
  
  return { flags, severity, interpretation };
}

// ============================================
// Blood Glucose Recording
// ============================================

export function recordGlucose(patientId, value, glucoseType, recordedBy, metadata = {}) {
  const record = createVitalRecord(patientId, 'glucose', value, recordedBy, {
    glucoseType, // 'fasting', 'random', 'postprandial'
    testMethod: metadata.testMethod || 'glucometer',
    ...metadata
  });
  
  const validation = validateGlucose(value, glucoseType);
  record.flags = validation.flags;
  record.severity = validation.severity;
  record.interpretation = validation.interpretation;
  
  return record;
}

export function validateGlucose(value, glucoseType) {
  const flags = [];
  let severity = 'normal';
  let interpretation = '';
  
  const ranges = VITAL_RANGES.glucose[glucoseType] || VITAL_RANGES.glucose.random;
  
  if (value < 70) {
    flags.push('Hypoglycemia');
    severity = 'critical';
    interpretation = 'Low blood sugar - immediate intervention needed';
  } else if (value <= ranges.normal[1]) {
    interpretation = 'Blood sugar within normal range';
  } else if (value <= ranges.prediabetes[1]) {
    flags.push('Prediabetes range');
    severity = 'elevated';
    interpretation = 'Elevated blood sugar - diabetes risk';
  } else {
    flags.push('Diabetes range');
    severity = 'high';
    interpretation = 'High blood sugar - diabetes management needed';
  }
  
  return { flags, severity, interpretation };
}

// ============================================
// Temperature Recording
// ============================================

export function recordTemperature(patientId, value, recordedBy, metadata = {}) {
  const record = createVitalRecord(patientId, 'temperature', value, recordedBy, {
    site: metadata.site || 'oral', // oral, axillary, tympanic, temporal
    unit: metadata.unit || 'celsius',
    ...metadata
  });
  
  const validation = validateTemperature(value);
  record.flags = validation.flags;
  record.severity = validation.severity;
  record.interpretation = validation.interpretation;
  
  return record;
}

export function validateTemperature(value) {
  const flags = [];
  let severity = 'normal';
  let interpretation = '';
  
  if (value < 35) {
    flags.push('Hypothermia');
    severity = 'critical';
    interpretation = 'Dangerously low temperature - immediate warming needed';
  } else if (value <= 37.2) {
    interpretation = 'Temperature normal';
  } else if (value <= 38) {
    flags.push('Low-grade fever');
    severity = 'mild';
    interpretation = 'Mild fever - monitor and treat symptoms';
  } else if (value <= 39) {
    flags.push('Moderate fever');
    severity = 'moderate';
    interpretation = 'Moderate fever - medical evaluation advised';
  } else {
    flags.push('High fever');
    severity = 'high';
    interpretation = 'High fever - urgent medical attention needed';
  }
  
  return { flags, severity, interpretation };
}

// ============================================
// Weight & BMI Recording
// ============================================

export function recordWeight(patientId, weight, height, recordedBy, metadata = {}) {
  const bmi = calculateBMI(weight, height);
  
  const record = createVitalRecord(patientId, 'weight', { weight, height, bmi }, recordedBy, {
    unit: metadata.unit || 'kg',
    ...metadata
  });
  
  const validation = validateBMI(bmi);
  record.flags = validation.flags;
  record.severity = validation.severity;
  record.interpretation = validation.interpretation;
  
  return record;
}

export function calculateBMI(weight, heightCm) {
  const heightM = heightCm / 100;
  return Math.round((weight / (heightM * heightM)) * 10) / 10;
}

export function validateBMI(bmi) {
  const flags = [];
  let severity = 'normal';
  let interpretation = '';
  
  if (bmi < 18.5) {
    flags.push('Underweight');
    severity = 'low';
    interpretation = 'Below normal weight - nutritional assessment needed';
  } else if (bmi < 25) {
    interpretation = 'Normal weight';
  } else if (bmi < 30) {
    flags.push('Overweight');
    severity = 'elevated';
    interpretation = 'Above normal weight - lifestyle modifications advised';
  } else {
    flags.push('Obese');
    severity = 'high';
    interpretation = 'Obesity - medical consultation and intervention recommended';
  }
  
  return { flags, severity, interpretation };
}

// ============================================
// Storage Functions
// ============================================

export function saveVitalRecord(store, record) {
  const vitals = store.get('vitalsRecords', {});
  
  if (!vitals[record.patientId]) {
    vitals[record.patientId] = [];
  }
  
  vitals[record.patientId].push(record);
  store.set('vitalsRecords', vitals);
  
  return record;
}

export function getPatientVitals(store, patientId, vitalType = null, limit = 100) {
  const vitals = store.get('vitalsRecords', {});
  let records = vitals[patientId] || [];
  
  if (vitalType) {
    records = records.filter(r => r.vitalType === vitalType);
  }
  
  return records
    .sort((a, b) => new Date(b.recordedAt) - new Date(a.recordedAt))
    .slice(0, limit);
}

export function getLatestVital(store, patientId, vitalType) {
  const records = getPatientVitals(store, patientId, vitalType, 1);
  return records[0] || null;
}

// ============================================
// Trend Analysis
// ============================================

export function getVitalTrend(store, patientId, vitalType, days = 7) {
  const records = getPatientVitals(store, patientId, vitalType, 100);
  const cutoffDate = new Date();
  cutoffDate.setDate(cutoffDate.getDate() - days);
  
  return records
    .filter(r => new Date(r.recordedAt) >= cutoffDate)
    .map(r => ({
      date: r.recordedAt,
      value: r.value,
      severity: r.severity,
      flags: r.flags
    }));
}

export function getVitalsAlert(store, patientId) {
  const alerts = [];
  
  // Check latest vitals for critical values
  const latestBP = getLatestVital(store, patientId, 'bp');
  if (latestBP?.severity === 'critical') {
    alerts.push({
      type: 'bp',
      severity: 'critical',
      message: 'Critical blood pressure reading',
      value: latestBP.value,
      time: latestBP.recordedAt
    });
  }
  
  const latestSpO2 = getLatestVital(store, patientId, 'spo2');
  if (latestSpO2?.severity === 'critical') {
    alerts.push({
      type: 'spo2',
      severity: 'critical',
      message: 'Critical oxygen saturation',
      value: latestSpO2.value,
      time: latestSpO2.recordedAt
    });
  }
  
  const latestGlucose = getLatestVital(store, patientId, 'glucose');
  if (latestGlucose?.severity === 'critical') {
    alerts.push({
      type: 'glucose',
      severity: 'critical',
      message: 'Critical blood sugar level',
      value: latestGlucose.value,
      time: latestGlucose.recordedAt
    });
  }
  
  return alerts;
}

// ============================================
// Summary Statistics
// ============================================

export function getVitalsSummary(store, patientId, days = 30) {
  const cutoffDate = new Date();
  cutoffDate.setDate(cutoffDate.getDate() - days);
  
  const summary = {
    bloodPressure: { readings: 0, averageSystolic: 0, averageDiastolic: 0, alerts: 0 },
    spo2: { readings: 0, average: 0, alerts: 0 },
    pulse: { readings: 0, average: 0, alerts: 0 },
    glucose: { readings: 0, average: 0, alerts: 0 },
    temperature: { readings: 0, average: 0, alerts: 0 },
    weight: { readings: 0, latest: 0, bmi: 0 }
  };
  
  // Blood Pressure
  const bpRecords = getPatientVitals(store, patientId, 'bp', 100)
    .filter(r => new Date(r.recordedAt) >= cutoffDate);
  if (bpRecords.length > 0) {
    summary.bloodPressure.readings = bpRecords.length;
    summary.bloodPressure.averageSystolic = Math.round(
      bpRecords.reduce((sum, r) => sum + r.value.systolic, 0) / bpRecords.length
    );
    summary.bloodPressure.averageDiastolic = Math.round(
      bpRecords.reduce((sum, r) => sum + r.value.diastolic, 0) / bpRecords.length
    );
    summary.bloodPressure.alerts = bpRecords.filter(r => r.flags.length > 0).length;
  }
  
  // SpO2
  const spo2Records = getPatientVitals(store, patientId, 'spo2', 100)
    .filter(r => new Date(r.recordedAt) >= cutoffDate);
  if (spo2Records.length > 0) {
    summary.spo2.readings = spo2Records.length;
    summary.spo2.average = Math.round(
      spo2Records.reduce((sum, r) => sum + r.value, 0) / spo2Records.length
    );
    summary.spo2.alerts = spo2Records.filter(r => r.flags.length > 0).length;
  }
  
  return summary;
}

export function ensureStarterVitals(store, patientId = 'elder_001', ashaName = 'Dr. Kavita Singh') {
  if (!store) return;
  const existing = store.get('vitalsRecords', {});
  if (!existing[patientId] || existing[patientId].length === 0) {
    const bp = recordBloodPressure(patientId, 122, 80, ashaName, { position: 'sitting' });
    const spo2 = recordSpO2(patientId, 98, ashaName);
    const pulse = recordPulse(patientId, 72, ashaName);
    const glucose = recordGlucose(patientId, 95, 'fasting', ashaName);
    const temp = recordTemperature(patientId, 36.6, ashaName, { site: 'oral' });
    const wt = recordWeight(patientId, 62, 160, ashaName);
    saveVitalRecord(store, bp);
    saveVitalRecord(store, spo2);
    saveVitalRecord(store, pulse);
    saveVitalRecord(store, glucose);
    saveVitalRecord(store, temp);
    saveVitalRecord(store, wt);
  }
}
