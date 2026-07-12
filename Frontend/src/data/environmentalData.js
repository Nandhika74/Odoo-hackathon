export const emissionFactors = [
  {
    id: 1,
    source: "Electricity",
    factor: 0.82,
    unit: "kg CO₂ / kWh",
  },
  {
    id: 2,
    source: "Diesel",
    factor: 2.68,
    unit: "kg CO₂ / L",
  },
  {
    id: 3,
    source: "Petrol",
    factor: 2.31,
    unit: "kg CO₂ / L",
  },
  {
    id: 4,
    source: "Natural Gas",
    factor: 1.90,
    unit: "kg CO₂ / m³",
  },
];

export const carbonTransactions = [
  {
    id: 1,
    department: "Manufacturing",
    activity: "Electricity Consumption",
    emission: 420,
    date: "2026-07-10",
  },
  {
    id: 2,
    department: "Logistics",
    activity: "Diesel Usage",
    emission: 310,
    date: "2026-07-11",
  },
  {
    id: 3,
    department: "Operations",
    activity: "Business Travel",
    emission: 180,
    date: "2026-07-12",
  },
];

export const sustainabilityGoals = [
  {
    id: 1,
    title: "Reduce Carbon Emissions",
    target: "25%",
    progress: 82,
  },
  {
    id: 2,
    title: "Renewable Energy Usage",
    target: "50%",
    progress: 60,
  },
];

export const carbonSummary = {
  totalEmission: 910,
  monthlyReduction: "12%",
  targetAchievement: "82%",
};