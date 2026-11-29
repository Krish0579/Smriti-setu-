/**
 * Enhanced care records system for SmritiSetu v4
 * 
 * Adds:
 * - Learning Journey progression tracking
 * - Enhanced activity analytics
 * - Alert generation system
 * - Game performance tracking
 * - Multi-patient insights for Asha users
 */

const RECORD_KEY = 'careRecords';
const now = () => new Date().toISOString();
const id = prefix => `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;

export const createStarterRecords = () => ({
  version: 2,
  patients: [{
    id: 'elder_001',
    name: 'Dharitri Devi',
    preferredName: 'Aita',
    dateOfBirth: '1945-03-15',
    language: 'en',
    caregiverId: 'caregiver_001',
    caregiverName: 'Pranab Barua',
    caregiverContact: '+91-98765-43210',
    emergencyContact: '+91-98765-43211',
    createdAt: now(),
    status: 'active',
    profileImage: 'assets/profile-placeholder.jpg',
    preferences: { 
      sound: true, 
      textSize: 'normal', 
      twilight: false,
      notes: 'Prefers calm, short instructions. Enjoys morning tea ritual.' 
    }
  }],
  tasks: [
    { id: 'task_water', patientId: 'elder_001', title: 'Drink a glass of water', detail: 'A gentle pause for a sip of water.', due: '09:00', repeat: 'daily', status: 'open', createdAt: now(), priority: 'medium' },
    { id: 'task_medicine', patientId: 'elder_001', title: 'Morning medicine', detail: 'Take only as your family or clinician has arranged.', due: '09:30', repeat: 'daily', status: 'open', createdAt: now(), priority: 'high' },
    { id: 'task_tea', patientId: 'elder_001', title: 'Morning tea time', detail: 'A warm cup of red tea to start the day.', due: '08:00', repeat: 'daily', status: 'open', createdAt: now(), priority: 'low' },
    { id: 'task_call', patientId: 'elder_001', title: 'Call Pranab', detail: 'A familiar voice can make the afternoon brighter.', due: '17:00', repeat: 'daily', status: 'open', createdAt: now(), priority: 'medium' }
  ],
  memories: [
    { 
      id: 'memory_tea', 
      patientId: 'elder_001', 
      title: 'Morning red tea', 
      person: 'Our family', 
      relationship: 'Home ritual', 
      place: 'Home veranda', 
      period: 'Every morning', 
      story: 'A warm cup of red tea, shared slowly while the day begins. The steam rises gently, carrying the aroma of Assam leaves.', 
      image: 'assets/tea-cup.jpg', 
      category: 'Everyday moments', 
      tags: ['tea', 'morning', 'family'],
      published: true, 
      createdAt: now(),
      viewCount: 0
    },
    { 
      id: 'memory_japi', 
      patientId: 'elder_001', 
      title: 'The Japi from Bihu', 
      person: 'Family', 
      relationship: 'Celebration', 
      place: 'Assam', 
      period: 'Bohag', 
      story: 'The japi reminds us of music, visitors, and a bright spring celebration. The woven cone hat worn during Bihu festivities brings back memories of dance and song.', 
      image: 'assets/japi.jpg', 
      category: 'Celebrations', 
      tags: ['bihu', 'celebration', 'culture'],
      published: true, 
      createdAt: now(),
      viewCount: 0
    },
    {
      id: 'memory_river',
      patientId: 'elder_001',
      title: 'Brahmaputra riverside walks',
      person: 'Grandfather',
      relationship: 'Family elder',
      place: 'Guwahati riverbank',
      period: '1960s',
      story: 'Walking along the mighty Brahmaputra with my grandfather, watching boats pass by and feeling the cool river breeze.',
      image: 'assets/shitolpati.jpg',
      category: 'Childhood memories',
      tags: ['river', 'family', 'nature'],
      published: true,
      createdAt: now(),
      viewCount: 0
    }
  ],
  learningJourney: {
    currentLesson: 1,
    lessonsCompleted: [],
    lessons: [
      {
        id: 'lesson_1',
        title: 'Recognition & Matching',
        description: 'Gentle activities to recognize familiar objects',
        order: 1,
        activities: [
          { id: 'lesson_1_act_1', gameId: 'picture_match', completed: false, stars: 0, attempts: 0 },
          { id: 'lesson_1_act_2', gameId: 'find_object', completed: false, stars: 0, attempts: 0 },
          { id: 'lesson_1_act_3', gameId: 'familiar_faces', completed: false, stars: 0, attempts: 0 }
        ],
        unlocked: true,
        completedAt: null
      },
      {
        id: 'lesson_2',
        title: 'Memory & Recall',
        description: 'Gentle memory activities',
        order: 2,
        activities: [
          { id: 'lesson_2_act_1', gameId: 'remember_picture', completed: false, stars: 0, attempts: 0 },
          { id: 'lesson_2_act_2', gameId: 'memory_match', completed: false, stars: 0, attempts: 0 },
          { id: 'lesson_2_act_3', gameId: 'which_changed', completed: false, stars: 0, attempts: 0 }
        ],
        unlocked: false,
        completedAt: null
      },
      {
        id: 'lesson_3',
        title: 'Sequences & Patterns',
        description: 'Following gentle patterns',
        order: 3,
        activities: [
          { id: 'lesson_3_act_1', gameId: 'sequence_recall', completed: false, stars: 0, attempts: 0 },
          { id: 'lesson_3_act_2', gameId: 'sort_objects', completed: false, stars: 0, attempts: 0 }
        ],
        unlocked: false,
        completedAt: null
      },
      {
        id: 'lesson_4',
        title: 'Everyday Skills',
        description: 'Practical everyday choices',
        order: 4,
        activities: [
          { id: 'lesson_4_act_1', gameId: 'everyday_choices', completed: false, stars: 0, attempts: 0 }
        ],
        unlocked: false,
        completedAt: null
      }
    ],
    totalStars: 0,
    streakDays: 0,
    lastPlayedDate: null
  },
  gameStats: {},
  activities: [],
  alerts: [],
  insights: [],
  notes: []
});

function normalise(records) {
  const starter = createStarterRecords();
  if (!records || typeof records !== 'object') return starter;
  
  // Migrate v1 to v2
  const baseRecords = {
    version: 2,
    patients: Array.isArray(records.patients) ? records.patients : starter.patients,
    tasks: Array.isArray(records.tasks) ? records.tasks : [],
    memories: Array.isArray(records.memories) ? records.memories : [],
    learningJourney: records.learningJourney || starter.learningJourney,
    gameStats: records.gameStats || {},
    activities: Array.isArray(records.activities) ? records.activities : [],
    alerts: Array.isArray(records.alerts) ? records.alerts : [],
    insights: Array.isArray(records.insights) ? records.insights : [],
    notes: Array.isArray(records.notes) ? records.notes : []
  };
  
  // Ensure all patients have required fields
  baseRecords.patients = baseRecords.patients.map(p => ({
    ...p,
    profileImage: p.profileImage || 'assets/profile-placeholder.jpg',
    caregiverContact: p.caregiverContact || '',
    emergencyContact: p.emergencyContact || '',
    dateOfBirth: p.dateOfBirth || ''
  }));
  
  // Ensure all memories have viewCount and tags
  baseRecords.memories = baseRecords.memories.map(m => ({
    ...m,
    viewCount: m.viewCount || 0,
    tags: m.tags || []
  }));
  
  return baseRecords;
}

export function loadCareRecords(store) {
  return normalise(store.get(RECORD_KEY, null));
}

export function saveCareRecords(store, records) {
  const value = normalise(records);
  store.set(RECORD_KEY, value);
  return value;
}

export function patientFor(records, patientId) {
  return records.patients.find(patient => patient.id === patientId) || records.patients[0] || null;
}

export function tasksFor(records, patientId) {
  return records.tasks.filter(task => task.patientId === patientId);
}

export function memoriesFor(records, patientId) {
  return records.memories.filter(memory => memory.patientId === patientId && memory.published !== false);
}

export function recordActivity(records, event) {
  return {
    ...records,
    activities: [{ id: id('activity'), at: now(), ...event }, ...records.activities].slice(0, 300)
  };
}

export function completeTask(records, taskId, completed = true) {
  const task = records.tasks.find(item => item.id === taskId);
  if (!task) return records;
  const status = completed ? 'done' : 'open';
  const next = {
    ...records,
    tasks: records.tasks.map(item => 
      item.id === taskId 
        ? { ...item, status, completedAt: completed ? now() : null } 
        : item
    )
  };
  return recordActivity(next, { 
    patientId: task.patientId, 
    type: completed ? 'task_completed' : 'task_reopened', 
    label: task.title,
    taskId: task.id
  });
}

export function addTask(records, values) {
  const task = {
    id: id('task'),
    patientId: values.patientId,
    title: values.title.trim(),
    detail: values.detail?.trim() || 'A gentle part of today\'s routine.',
    due: values.due || '',
    repeat: values.repeat || 'daily',
    priority: values.priority || 'medium',
    status: 'open',
    createdAt: now()
  };
  return recordActivity(
    { ...records, tasks: [...records.tasks, task] }, 
    { patientId: task.patientId, type: 'task_created', label: task.title }
  );
}

export function addMemory(records, values) {
  const memory = {
    id: id('memory'),
    patientId: values.patientId,
    title: values.title.trim(),
    person: values.person?.trim() || 'Family',
    relationship: values.relationship?.trim() || '',
    place: values.place?.trim() || '',
    period: values.period?.trim() || '',
    story: values.story?.trim() || '',
    image: values.image?.trim() || 'assets/shitolpati.jpg',
    category: values.category?.trim() || 'Family memories',
    tags: values.tags || [],
    published: true,
    viewCount: 0,
    createdAt: now()
  };
  return recordActivity(
    { ...records, memories: [...records.memories, memory] }, 
    { patientId: memory.patientId, type: 'memory_published', label: memory.title }
  );
}

export function viewMemory(records, memoryId) {
  return {
    ...records,
    memories: records.memories.map(m => 
      m.id === memoryId ? { ...m, viewCount: (m.viewCount || 0) + 1, lastViewedAt: now() } : m
    )
  };
}

export function addPatient(records, values, userRole = null) {
  // SECURITY: Only ASHA healthcare workers can add patients
  if (userRole && userRole !== 'asha' && userRole !== 'nurse') {
    throw new Error('Permission denied: Only ASHA healthcare workers can add new patients to the system.');
  }
  
  const patient = {
    id: id('patient'),
    name: values.name.trim(),
    preferredName: values.preferredName?.trim() || values.name.trim().split(' ')[0],
    dateOfBirth: values.dateOfBirth || '',
    language: values.language || 'en',
    caregiverId: values.caregiverId || '',
    caregiverName: values.caregiverName?.trim() || 'Not assigned',
    caregiverContact: values.caregiverContact?.trim() || '',
    emergencyContact: values.emergencyContact?.trim() || '',
    profileImage: values.profileImage || 'assets/profile-placeholder.jpg',
    createdAt: now(),
    createdBy: userRole || 'asha',
    status: 'active',
    preferences: { 
      sound: true, 
      textSize: 'normal', 
      twilight: false,
      notes: values.notes?.trim() || '' 
    }
  };
  return { ...records, patients: [...records.patients, patient] };
}

export function updatePatient(records, patientId, updates) {
  return {
    ...records,
    patients: records.patients.map(p => 
      p.id === patientId ? { ...p, ...updates, updatedAt: now() } : p
    )
  };
}

export function deletePatient(records, patientId) {
  return {
    ...records,
    patients: records.patients.filter(p => p.id !== patientId),
    tasks: records.tasks.filter(t => t.patientId !== patientId),
    memories: records.memories.filter(m => m.patientId !== patientId),
    activities: records.activities.filter(a => a.patientId !== patientId)
  };
}

// Learning Journey functions
export function completeActivity(records, activityId, performance) {
  const journey = { ...records.learningJourney };
  let updated = false;
  
  journey.lessons = journey.lessons.map(lesson => {
    const activities = lesson.activities.map(act => {
      if (act.id === activityId && !act.completed) {
        updated = true;
        const stars = Math.min(3, Math.max(1, performance.stars || 1));
        return {
          ...act,
          completed: true,
          stars,
          attempts: (act.attempts || 0) + 1,
          completedAt: now()
        };
      }
      return act;
    });
    
    // Check if lesson is complete
    const allComplete = activities.every(act => act.completed);
    if (allComplete && !lesson.completedAt) {
      lesson.completedAt = now();
      // Unlock next lesson
      const nextLessonIndex = journey.lessons.findIndex(l => l.order === lesson.order + 1);
      if (nextLessonIndex >= 0) {
        journey.lessons[nextLessonIndex].unlocked = true;
      }
    }
    
    return { ...lesson, activities };
  });
  
  if (updated) {
    journey.totalStars = journey.lessons.reduce((sum, lesson) => 
      sum + lesson.activities.reduce((s, a) => s + (a.stars || 0), 0), 0
    );
    journey.lastPlayedDate = now();
  }
  
  return { ...records, learningJourney: journey };
}

export function getCurrentLesson(records) {
  return records.learningJourney.lessons.find(l => l.unlocked && !l.completedAt) || 
         records.learningJourney.lessons[0];
}

export function getLessonProgress(lesson) {
  const total = lesson.activities.length;
  const completed = lesson.activities.filter(a => a.completed).length;
  return { completed, total, percentage: total > 0 ? Math.round((completed / total) * 100) : 0 };
}

// Analytics and insights
export function buildSupportInsight(records, patientId) {
  const tasks = tasksFor(records, patientId);
  const done = tasks.filter(task => task.status === 'done').length;
  const recent = records.activities.filter(activity => activity.patientId === patientId).slice(0, 8);
  const highPriorityPending = tasks.filter(t => t.status !== 'done' && t.priority === 'high').length;
  
  if (!tasks.length) {
    return { 
      tone: 'quiet', 
      title: 'A gentle start', 
      body: 'No routine items have been added yet. A caregiver can add one familiar activity when ready.' 
    };
  }
  
  if (highPriorityPending > 0) {
    return {
      tone: 'attention',
      title: `${highPriorityPending} important ${highPriorityPending === 1 ? 'item' : 'items'} pending`,
      body: 'Some high-priority routine items have not been acknowledged yet. A gentle reminder may help.'
    };
  }
  
  if (done === tasks.length) {
    return { 
      tone: 'positive', 
      title: 'Today\'s routine is complete', 
      body: 'All of today\'s listed routine items have been acknowledged. This is a support update, not a clinical assessment.' 
    };
  }
  
  if (recent.length === 0) {
    return { 
      tone: 'quiet', 
      title: 'No activity recorded yet today', 
      body: 'A familiar memory or a short check-in may be a gentle next step.' 
    };
  }
  
  return { 
    tone: 'steady', 
    title: `${done} of ${tasks.length} routine items acknowledged`, 
    body: 'The remaining items are still available. There is no penalty for taking things slowly.' 
  };
}

export function generateAlerts(records, patientId) {
  const alerts = [];
  const patient = patientFor(records, patientId);
  const tasks = tasksFor(records, patientId);
  const recentActivities = records.activities
    .filter(a => a.patientId === patientId)
    .slice(0, 20);
  
  // High priority tasks overdue
  const highPriorityOverdue = tasks.filter(t => 
    t.status !== 'done' && 
    t.priority === 'high' && 
    t.due
  );
  
  if (highPriorityOverdue.length > 0) {
    alerts.push({
      id: id('alert'),
      patientId,
      type: 'task_overdue',
      severity: 'medium',
      title: 'Important routine items pending',
      message: `${highPriorityOverdue.length} high-priority task${highPriorityOverdue.length > 1 ? 's' : ''} not yet acknowledged.`,
      createdAt: now()
    });
  }
  
  // No activity in 24 hours
  const lastActivity = recentActivities[0];
  if (!lastActivity || (Date.now() - new Date(lastActivity.at).getTime()) > 24 * 60 * 60 * 1000) {
    alerts.push({
      id: id('alert'),
      patientId,
      type: 'no_activity',
      severity: 'low',
      title: 'No recent activity',
      message: `No activity recorded for ${patient?.preferredName || 'patient'} in the past 24 hours.`,
      createdAt: now()
    });
  }
  
  return alerts;
}

export function getPatientStats(records, patientId) {
  const tasks = tasksFor(records, patientId);
  const memories = memoriesFor(records, patientId);
  const activities = records.activities.filter(a => a.patientId === patientId);
  const completedTasks = tasks.filter(t => t.status === 'done').length;
  const totalViews = memories.reduce((sum, m) => sum + (m.viewCount || 0), 0);
  
  const gameActivities = activities.filter(a => a.type === 'game_completed');
  const totalGamesPlayed = gameActivities.length;
  
  return {
    totalTasks: tasks.length,
    completedTasks,
    taskCompletionRate: tasks.length > 0 ? Math.round((completedTasks / tasks.length) * 100) : 0,
    totalMemories: memories.length,
    totalMemoryViews: totalViews,
    totalActivities: activities.length,
    totalGamesPlayed,
    lastActivityDate: activities[0]?.at || null
  };
}

export function getMultiPatientOverview(records) {
  return records.patients.map(patient => {
    const stats = getPatientStats(records, patient.id);
    const alerts = generateAlerts(records, patient.id);
    const insight = buildSupportInsight(records, patient.id);
    
    return {
      patient,
      stats,
      alerts,
      insight
    };
  });
}
