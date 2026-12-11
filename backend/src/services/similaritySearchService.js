const embeddingService = require('./embeddingService');
const pineconeService = require('./pineconeService');
const env = require('../config/env');

const SIMILARITY_THRESHOLD = 0.35;

function buildAccessFilter({ user, employee }) {
  const orgId = user?.organizationId || env.defaultOrgId;
  const orgFilter = { organizationId: { $eq: orgId } };

  if (user?.role === 'admin') {
    return orgFilter;
  }

  const accessBranches = [{ accessLevel: { $eq: 'all' } }];
  if (employee?.department) {
    accessBranches.push({
      accessLevel: { $eq: 'department' },
      allowedDepartments: { $in: [employee.department] },
    });
  }

  return {
    ...orgFilter,
    $or: accessBranches,
  };
}

function isMatchAuthorized(match, user, employee) {
  const meta = match?.metadata || {};
  const hasContent = Boolean(meta.text || meta.answer);
  if (!hasContent) return false;
  if (typeof match.score === 'number' && match.score < SIMILARITY_THRESHOLD) return false;

  if (user?.role === 'admin') return true;
  if (meta.accessLevel === 'all') return true;
  if (
    meta.accessLevel === 'department' &&
    employee?.department &&
    Array.isArray(meta.allowedDepartments) &&
    meta.allowedDepartments.includes(employee.department)
  ) {
    return true;
  }
  return false;
}

async function searchRelevantKnowledge({ question, user, employee, topK = 3 }) {
  const orgId = user?.organizationId || env.defaultOrgId;
  const queryVector = await embeddingService.generateEmbedding(question);
  const filter = buildAccessFilter({ user, employee });

  const matches = await pineconeService.queryVectors({
    organizationId: orgId,
    vector: queryVector,
    topK,
    filter,
  });

  const authorized = matches.filter((m) => isMatchAuthorized(m, user, employee)).slice(0, topK);

  return authorized.map((m) => {
    const meta = m.metadata || {};
    return {
      id: meta.id || m.id,
      sourceType: meta.sourceType || (meta.documentId ? 'document' : 'faq'),
      category: meta.category || 'General',
      question: meta.question || '',
      answer: meta.answer || meta.text || '',
      documentId: meta.documentId,
      documentTitle: meta.documentTitle || '',
      pageNumber: meta.pageNumber || 1,
      sectionTitle: meta.sectionTitle || meta.category || 'General',
      text: meta.text || meta.answer || '',
      score: typeof m.score === 'number' ? Number(m.score.toFixed(4)) : 1,
    };
  });
}

module.exports = {
  buildAccessFilter,
  isMatchAuthorized,
  searchRelevantKnowledge,
  SIMILARITY_THRESHOLD,
};
