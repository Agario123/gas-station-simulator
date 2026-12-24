// HOW BUSY IT IS. [from hour, seconds between customers: shortest, longest, most customers at once]
// Hours are 0 to 24. Seconds are real seconds, so a longer game day does not make it more crowded.
export const schedule = [
  [0, 75, 120, 2],
  [6, 32, 50, 3],      // morning coffee
  [9, 40, 62, 3],
  [16, 24, 36, 4],     // getting busy
  [17, 11, 17, 4],     // rush hour, 5 to 6
  [18, 24, 36, 4],
  [19.5, 45, 70, 3],
  [22, 75, 120, 2],
];
export const busyAt = hour => schedule.findLast(([from]) => hour >= from);
