/**
 * CareQ Queue Calculation & Intelligence Utility
 */

/**
 * Calculates estimated wait time in minutes based on patients ahead.
 * @param {number} patientsAhead 
 * @param {number} avgConsultationMinutes 
 * @returns {number}
 */
function calculateEstimatedWait(patientsAhead, avgConsultationMinutes = 4) {
  if (patientsAhead <= 0) return 0;
  return Math.round(patientsAhead * avgConsultationMinutes);
}

/**
 * Classifies queue wait time into LOW, MEDIUM, HIGH levels.
 * 0–15 minutes: LOW
 * 16–30 minutes: MEDIUM
 * 31+ minutes: HIGH
 * @param {number} waitMinutes 
 * @returns {"LOW" | "MEDIUM" | "HIGH"}
 */
function classifyQueueLevel(waitMinutes) {
  if (waitMinutes <= 15) return 'LOW';
  if (waitMinutes <= 30) return 'MEDIUM';
  return 'HIGH';
}

/**
 * Calculates intelligent arrival recommendation closer to consultation time.
 * @param {string} timeStr - e.g. "11:30 AM"
 * @param {number} bufferMinutes - e.g. 10
 * @returns {string} - e.g. "11:20 AM"
 */
function calculateSmartArrival(timeStr, bufferMinutes = 10) {
  try {
    const parts = timeStr.trim().split(' ');
    const timeParts = parts[0].split(':');
    let hours = parseInt(timeParts[0], 10);
    const minutes = parseInt(timeParts[1], 10);
    const modifier = parts[1] ? parts[1].toUpperCase() : 'AM';

    if (modifier === 'PM' && hours < 12) hours += 12;
    if (modifier === 'AM' && hours === 12) hours = 0;

    const date = new Date();
    date.setHours(hours, minutes - bufferMinutes, 0, 0);

    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  } catch (err) {
    return '11:20 AM';
  }
}

/**
 * Identifies the optimal slot with the lowest waiting time.
 * @param {Array} slots 
 * @returns {Array} Updated slots with queueLevel and recommended flags
 */
function scoreAndRecommendSlots(slots) {
  if (!slots || slots.length === 0) return [];

  let minWait = Infinity;
  slots.forEach(s => {
    if (s.wait < minWait) minWait = s.wait;
  });

  return slots.map(slot => {
    const level = classifyQueueLevel(slot.wait);
    const isRec = slot.wait === minWait;
    return {
      ...slot,
      queueLevel: level.toLowerCase(),
      queueLevelLabel: `${level} (${slot.wait}m)`,
      isRecommended: isRec,
      recommended: isRec
    };
  });
}

module.exports = {
  calculateEstimatedWait,
  classifyQueueLevel,
  calculateSmartArrival,
  scoreAndRecommendSlots
};
