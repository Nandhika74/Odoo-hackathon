const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const DB_PATH = path.join(__dirname, '..', 'data', 'db.json');

function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString('hex');
  const hash = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${hash}`;
}

function seed() {
  return {
    meta: { nextId: {} },
    config: {
      autoEmissionCalculation: true,
      requireEvidenceForCSR: true,
      autoAwardBadges: true,
      emailAlertsForComplianceIssues: true,
      weights: { environmental: 40, social: 30, governance: 30 }
    },
    users: [
      { id: 1, username: 'admin', passwordHash: hashPassword('admin123'), role: 'Admin', employeeId: null },
      { id: 2, username: 's.nair', passwordHash: hashPassword('employee123'), role: 'Admin', employeeId: 4 },
      { id: 3, username: 'aditi.rao', passwordHash: hashPassword('employee123'), role: 'Employee', employeeId: 1 },
      { id: 4, username: 'karan.shah', passwordHash: hashPassword('employee123'), role: 'Employee', employeeId: 2 }
    ],
    departments: [
      { id: 1, name: 'Manufacturing', code: 'MFG', head: 'S. Nair', parentDepartmentId: null, employeeCount: 134, status: 'Active' },
      { id: 2, name: 'Logistics', code: 'LOG', head: 'R. Iyer', parentDepartmentId: 1, employeeCount: 58, status: 'Active' },
      { id: 3, name: 'Corporate', code: 'COR', head: 'A. Mehta', parentDepartmentId: null, employeeCount: 41, status: 'Active' },
      { id: 4, name: 'Procurement', code: 'PRC', head: 'V. Rao', parentDepartmentId: 3, employeeCount: 22, status: 'Active' },
      { id: 5, name: 'R&D', code: 'RND', head: 'M. Sen', parentDepartmentId: null, employeeCount: 37, status: 'Active' },
      { id: 6, name: 'Sales', code: 'SAL', head: 'K. Verma', parentDepartmentId: null, employeeCount: 29, status: 'Active' }
    ],
    categories: [
      { id: 1, name: 'Environment', type: 'CSR Activity', status: 'Active' },
      { id: 2, name: 'Health', type: 'CSR Activity', status: 'Active' },
      { id: 3, name: 'Education', type: 'CSR Activity', status: 'Active' },
      { id: 4, name: 'Energy Saving', type: 'Challenge', status: 'Active' },
      { id: 5, name: 'Waste Reduction', type: 'Challenge', status: 'Active' },
      { id: 6, name: 'Commute', type: 'Challenge', status: 'Active' }
    ],
    emissionFactors: [
      { id: 1, name: 'Diesel (Fleet)', unit: 'litre', co2PerUnit: 2.68, category: 'Fleet' },
      { id: 2, name: 'Electricity (Grid)', unit: 'kWh', co2PerUnit: 0.71, category: 'Manufacturing' },
      { id: 3, name: 'Air Freight', unit: 'kg-km', co2PerUnit: 0.50, category: 'Purchase' },
      { id: 4, name: 'Office Paper', unit: 'kg', co2PerUnit: 1.1, category: 'Expense' },
      { id: 5, name: 'Steel (raw material)', unit: 'kg', co2PerUnit: 1.85, category: 'Manufacturing' }
    ],
    productEsgProfiles: [
      { id: 1, productName: 'Steel Chassis A1', category: 'Manufacturing', co2PerUnit: 12.4, notes: 'Primary product line' }
    ],
    environmentalGoals: [
      { id: 1, name: 'Reduce Fleet Emissions', departmentId: 2, targetCo2: 500, currentCo2: 390, deadline: '2026-12-31', status: 'Active' },
      { id: 2, name: 'Cut Packaging Waste', departmentId: 1, targetCo2: 120, currentCo2: 98, deadline: '2026-09-30', status: 'On Track' },
      { id: 3, name: 'Office Energy Cut', departmentId: 3, targetCo2: 80, currentCo2: 80, deadline: '2026-06-30', status: 'Completed' }
    ],
    esgPolicies: [
      { id: 1, title: 'Anti-Corruption Policy', description: 'Zero tolerance for bribery and corruption.', category: 'Governance', version: '1.2', status: 'Published', publishedDate: '2026-01-10' },
      { id: 2, title: 'Environmental Compliance Policy', description: 'Baseline environmental compliance requirements.', category: 'Environmental', version: '1.0', status: 'Published', publishedDate: '2026-02-01' },
      { id: 3, title: 'Code of Conduct', description: 'Employee code of conduct.', category: 'Social', version: '2.0', status: 'Published', publishedDate: '2025-11-15' }
    ],
    badges: [
      { id: 1, name: 'Green Beginner', description: 'Earn your first 50 XP', icon: '🌱', unlockRule: { type: 'xp', value: 50 } },
      { id: 2, name: 'Carbon Saver', description: 'Complete 3 environmental challenges', icon: '♻️', unlockRule: { type: 'challengeCount', value: 3, category: 'Energy Saving' } },
      { id: 3, name: 'Sustainability Champion', description: 'Earn 500 XP', icon: '🏆', unlockRule: { type: 'xp', value: 500 } },
      { id: 4, name: 'Team Player', description: 'Participate in 5 CSR activities', icon: '⭐', unlockRule: { type: 'csrCount', value: 5 } }
    ],
    rewards: [
      { id: 1, name: 'Eco Tote Bag', description: 'Reusable canvas tote bag', pointsRequired: 50, stock: 40, status: 'Active' },
      { id: 2, name: 'Extra Day Off', description: 'One additional paid leave day', pointsRequired: 300, stock: 15, status: 'Active' },
      { id: 3, name: '$25 Gift Card', description: 'Redeemable at partner stores', pointsRequired: 150, stock: 25, status: 'Active' }
    ],
    employees: [
      { id: 1, name: 'Aditi Rao', departmentId: 1, email: 'aditi.rao@ecosphere.io', xp: 3910, points: 220, gender: 'Female', age: 29 },
      { id: 2, name: 'Karan Shah', departmentId: 3, email: 'karan.shah@ecosphere.io', xp: 1250, points: 90, gender: 'Male', age: 34 },
      { id: 3, name: 'Priya Menon', departmentId: 2, email: 'priya.menon@ecosphere.io', xp: 640, points: 60, gender: 'Female', age: 42 },
      { id: 4, name: 'S. Nair', departmentId: 1, email: 's.nair@ecosphere.io', xp: 4820, points: 340, gender: 'Male', age: 55 },
      { id: 5, name: 'R. Iyer', departmentId: 2, email: 'r.iyer@ecosphere.io', xp: 2100, points: 150, gender: 'Male', age: 48 },
      { id: 6, name: 'M. Sen', departmentId: 5, email: 'm.sen@ecosphere.io', xp: 1800, points: 120, gender: 'Male', age: 51 },
      { id: 7, name: 'V. Rao', departmentId: 4, email: 'v.rao@ecosphere.io', xp: 950, points: 70, gender: 'Male', age: 31 },
      { id: 8, name: 'A. Mehta', departmentId: 3, email: 'a.mehta@ecosphere.io', xp: 3100, points: 180, gender: 'Female', age: 38 },
      { id: 9, name: 'K. Verma', departmentId: 6, email: 'k.verma@ecosphere.io', xp: 1500, points: 110, gender: 'Female', age: 44 },
      { id: 10, name: 'Neha Gupta', departmentId: 5, email: 'neha.gupta@ecosphere.io', xp: 1200, points: 80, gender: 'Female', age: 26 }
    ],
    carbonTransactions: [
      { id: 1, departmentId: 2, sourceType: 'Fleet', sourceRef: 'Fleet Log #F-102', emissionFactorId: 1, quantity: 145, co2Amount: 388.6, date: '2026-06-20', autoGenerated: true },
      { id: 2, departmentId: 1, sourceType: 'Manufacturing', sourceRef: 'Prod Run #M-551', emissionFactorId: 2, quantity: 138, co2Amount: 98.0, date: '2026-06-25', autoGenerated: true }
    ],
    csrActivities: [
      { id: 1, title: 'Tree Plantation', categoryId: 1, description: 'Plant native trees around campus', departmentId: null, evidenceRequired: true, date: '2026-07-05', status: 'Open' },
      { id: 2, title: 'Blood Donation', categoryId: 2, description: 'Blood donation drive with local hospital', departmentId: null, evidenceRequired: true, date: '2026-07-08', status: 'Open' },
      { id: 3, title: 'Beach Cleanup', categoryId: 1, description: 'Coastal cleanup volunteering', departmentId: null, evidenceRequired: false, date: '2026-07-12', status: 'Open' },
      { id: 4, title: 'ESG Workshop', categoryId: 3, description: 'Internal ESG awareness workshop', departmentId: null, evidenceRequired: false, date: '2026-06-18', status: 'Open' }
    ],
    employeeParticipations: [
      { id: 1, employeeId: 1, activityId: 1, proof: 'photo.jpg', approvalStatus: 'Pending', pointsEarned: 50, completionDate: '2026-07-06' },
      { id: 2, employeeId: 2, activityId: 4, proof: 'cert.pdf', approvalStatus: 'Approved', pointsEarned: 30, completionDate: '2026-06-19' }
    ],
    challenges: [
      { id: 1, title: 'Sustainability Sprint', categoryId: 4, description: 'Reduce personal footprint for 2 weeks', xp: 200, difficulty: 'Hard', evidenceRequired: true, deadline: '2026-07-20', status: 'Active' },
      { id: 2, title: 'Recycle Challenge', categoryId: 5, description: 'Recycle office waste correctly for a week', xp: 80, difficulty: 'Easy', evidenceRequired: false, deadline: '2026-07-15', status: 'Active' },
      { id: 3, title: 'Commute Green Week', categoryId: 6, description: 'Use green commute options for a week', xp: 120, difficulty: 'Medium', evidenceRequired: true, deadline: '2026-07-25', status: 'Draft' }
    ],
    challengeParticipations: [],
    policyAcknowledgements: [
      { id: 1, policyId: 1, employeeId: 3, acknowledgedDate: '2026-07-09' }
    ],
    audits: [
      { id: 1, title: 'Q2 Waste Audit', departmentId: 1, auditor: 'S. Nair', date: '2026-06-12', findings: '3 minor issues', status: 'Completed' },
      { id: 2, title: 'Vendor Compliance Check', departmentId: 4, auditor: 'R. Iyer', date: '2026-07-01', findings: '1 open issue', status: 'Under Review' }
    ],
    complianceIssues: [
      { id: 1, auditId: 1, severity: 'High', description: 'Missing MSDS sheets', owner: 'S. Nair', dueDate: '2026-07-10', status: 'Open', departmentId: 1 },
      { id: 2, auditId: 2, severity: 'Medium', description: 'Late vendor disclosure', owner: 'V. Rao', dueDate: '2026-07-05', status: 'Resolved', departmentId: 4 }
    ],
    trainingPrograms: [
      { id: 1, name: 'General ESG Awareness', description: 'Introduction to Environmental, Social and Governance concepts.', mandatory: true, dueDate: '2026-08-31', status: 'Active' },
      { id: 2, name: 'Workplace Diversity & Inclusion', description: 'Fostering an inclusive workplace environment.', mandatory: true, dueDate: '2026-09-30', status: 'Active' },
      { id: 3, name: 'Cybersecurity Compliance', description: 'Standards and best practices for data security.', mandatory: false, dueDate: '2026-10-15', status: 'Active' }
    ],
    trainingRecords: [
      { id: 1, trainingProgramId: 1, employeeId: 1, status: 'Completed', completionDate: '2026-06-10' },
      { id: 2, trainingProgramId: 1, employeeId: 2, status: 'Completed', completionDate: '2026-06-15' },
      { id: 3, trainingProgramId: 1, employeeId: 3, status: 'In Progress', completionDate: null },
      { id: 4, trainingProgramId: 1, employeeId: 4, status: 'Completed', completionDate: '2026-05-20' },
      { id: 5, trainingProgramId: 1, employeeId: 5, status: 'Completed', completionDate: '2026-06-18' },
      { id: 6, trainingProgramId: 1, employeeId: 6, status: 'Completed', completionDate: '2026-06-22' },
      { id: 7, trainingProgramId: 1, employeeId: 7, status: 'In Progress', completionDate: null },
      { id: 8, trainingProgramId: 1, employeeId: 8, status: 'Completed', completionDate: '2026-07-02' },
      { id: 9, trainingProgramId: 1, employeeId: 9, status: 'In Progress', completionDate: null },
      { id: 10, trainingProgramId: 1, employeeId: 10, status: 'Completed', completionDate: '2026-07-05' },
      { id: 11, trainingProgramId: 2, employeeId: 1, status: 'In Progress', completionDate: null },
      { id: 12, trainingProgramId: 2, employeeId: 2, status: 'Completed', completionDate: '2026-07-01' },
      { id: 13, trainingProgramId: 2, employeeId: 3, status: 'Assigned', completionDate: null },
      { id: 14, trainingProgramId: 2, employeeId: 4, status: 'Completed', completionDate: '2026-06-12' },
      { id: 15, trainingProgramId: 2, employeeId: 5, status: 'In Progress', completionDate: null },
      { id: 16, trainingProgramId: 2, employeeId: 6, status: 'Completed', completionDate: '2026-07-08' },
      { id: 17, trainingProgramId: 2, employeeId: 7, status: 'Assigned', completionDate: null },
      { id: 18, trainingProgramId: 2, employeeId: 8, status: 'Completed', completionDate: '2026-07-09' }
    ],
    departmentScores: [],
    notifications: [
      { id: 1, type: 'compliance_issue', message: 'New compliance issue raised in Logistics', recipient: 'admin', read: false, createdAt: '2026-07-01T09:00:00Z' }
    ],
    employeeBadges: [
      { id: 1, employeeId: 4, badgeId: 1, awardedDate: '2026-05-01' },
      { id: 2, employeeId: 4, badgeId: 3, awardedDate: '2026-06-15' }
    ],
    rewardRedemptions: []
  };
}

let state = null;

function load() {
  if (state) return state;
  if (fs.existsSync(DB_PATH)) {
    state = JSON.parse(fs.readFileSync(DB_PATH, 'utf8'));
  } else {
    state = seed();
    save();
  }
  return state;
}

function save() {
  fs.mkdirSync(path.dirname(DB_PATH), { recursive: true });
  fs.writeFileSync(DB_PATH, JSON.stringify(state, null, 2));
}

function nextId(collection) {
  const arr = state[collection];
  const max = arr.reduce((m, r) => Math.max(m, r.id || 0), 0);
  return max + 1;
}

function all(collection) {
  load();
  return state[collection];
}

function find(collection, id) {
  load();
  return state[collection].find(r => r.id === Number(id));
}

function insert(collection, record) {
  load();
  record.id = nextId(collection);
  state[collection].push(record);
  save();
  return record;
}

function update(collection, id, patch) {
  load();
  const rec = find(collection, id);
  if (!rec) return null;
  Object.assign(rec, patch);
  save();
  return rec;
}

function remove(collection, id) {
  load();
  const idx = state[collection].findIndex(r => r.id === Number(id));
  if (idx === -1) return false;
  state[collection].splice(idx, 1);
  save();
  return true;
}

function getConfig() {
  load();
  return state.config;
}

function setConfig(patch) {
  load();
  Object.assign(state.config, patch);
  save();
  return state.config;
}

function resetToSeed() {
  state = seed();
  save();
  return state;
}

module.exports = { load, save, all, find, insert, update, remove, getConfig, setConfig, resetToSeed };
