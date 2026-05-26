export const SHAKE_CFG = {
  threshold: 18,       // Lowered for better sensitivity
  requiredShakes: 3,   // number of shakes needed
  minInterval: 250,    // ms between shake events
  resetAfter: 2500,    // ms to reset counter if incomplete
  cooldown: 3000,      // ms lockout after trigger
};
