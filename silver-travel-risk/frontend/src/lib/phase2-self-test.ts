import { calculateSRI } from "./sri";

const yunnanSeniorTraveler = {
  age: 78,
  chronicConditionCount: 2,
  dailyWalkingKm: 3.8,
  consecutiveActiveDays: 5,
  maxAltitudeMeters: 2400,
  nearestHospitalKm: 16,
  dimensionScores: {
    physical: 68,
    medical: 62,
    dignity: 28,
    liability: 45,
    experience: 36,
  },
};

const result = calculateSRI(yunnanSeniorTraveler);

console.log("Phase 2 SRI self-test: 78-year-old chronic-condition traveler, Yunnan 7 days");
console.log({
  score: result.score,
  level: result.level,
  riskDrivers: result.riskDrivers,
  mitigationPriorities: result.mitigationPriorities,
});
