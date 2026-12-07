const JOB_CREATABLE_FIELDS = [
  'title',
  'description',
  'workType',
  'date',
  'time',
  'wage',
  'location',
  'numWorkersRequired',
  'isUrgent',
];

const VALID_JOB_STATUSES = new Set(['open', 'in-progress', 'completed']);
const VALID_APPLICATION_DECISIONS = new Set(['accepted', 'rejected']);

function escapeRegExp(value) {
  return String(value).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function pickJobFields(body) {
  const result = {};
  if (!body || typeof body !== 'object') return result;
  for (const field of JOB_CREATABLE_FIELDS) {
    if (body[field] !== undefined) {
      result[field] = body[field];
    }
  }
  return result;
}

function isValidJobStatus(status) {
  return typeof status === 'string' && VALID_JOB_STATUSES.has(status);
}

function isValidDecision(decision) {
  return typeof decision === 'string' && VALID_APPLICATION_DECISIONS.has(decision);
}

function validateRating(rating) {
  const num = Number(rating);
  return Number.isFinite(num) && num >= 1 && num <= 5 ? num : null;
}

module.exports = {
  escapeRegExp,
  pickJobFields,
  isValidJobStatus,
  isValidDecision,
  validateRating,
};
