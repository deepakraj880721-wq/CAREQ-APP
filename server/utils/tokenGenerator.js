/**
 * CareQ Digital Queue Token Generator Utility
 */

/**
 * Generates a formatted digital token.
 * @param {string} prefix - e.g. "Q", "N", "M", "OR", "P", "D"
 * @param {number} number - e.g. 24
 * @returns {string} - e.g. "Q-024" or "Q-027"
 */
function formatToken(prefix = 'Q', number = 1) {
  return `${prefix}-${String(number).padStart(3, '0')}`;
}

/**
 * Parses numeric value from a token string.
 * @param {string} tokenStr - e.g. "Q-024" or "Q-27"
 * @returns {{ prefix: string, number: number }}
 */
function parseToken(tokenStr) {
  if (!tokenStr) return { prefix: 'Q', number: 0 };
  const parts = tokenStr.split('-');
  return {
    prefix: parts[0] || 'Q',
    number: parseInt(parts[1] || '0', 10)
  };
}

/**
 * Generates the next sequential token string.
 * @param {string} currentTokenStr 
 * @returns {string}
 */
function getNextToken(currentTokenStr) {
  const { prefix, number } = parseToken(currentTokenStr);
  return formatToken(prefix, number + 1);
}

module.exports = {
  formatToken,
  parseToken,
  getNextToken
};
