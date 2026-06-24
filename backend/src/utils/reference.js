// Generate human-readable reference codes, e.g. PO-2026-0007
function makeReference(prefix) {
  const year = new Date().getFullYear();
  const rand = Math.floor(1000 + Math.random() * 9000);
  return `${prefix}-${year}-${rand}`;
}
module.exports = { makeReference };
