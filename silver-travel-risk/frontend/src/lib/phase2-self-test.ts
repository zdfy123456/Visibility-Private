import { calculateSRI } from "./sri";

const beijingSeniorTraveler = {
  age: 78,
  chronicConditionCount: 2,
  dailyWalkingKm: 3.2,
  consecutiveActiveDays: 7,
  maxAltitudeMeters: 80,
  nearestHospitalKm: 6,
  dimensionScores: {
    physical: 58,
    medical: 48,
    dignity: 24,
    liability: 38,
    experience: 34,
  },
};

const result = calculateSRI(beijingSeniorTraveler);

console.log("Phase 2 SRI self-test: 78-year-old chronic-condition traveler, Beijing 7 days");
console.log({
  score: result.score,
  level: result.level,
  riskDrivers: result.riskDrivers,
  mitigationPriorities: result.mitigationPriorities,
});
