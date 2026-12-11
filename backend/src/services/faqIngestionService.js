const { onboardingFaqs } = require('../data');
const embeddingService = require('./embeddingService');
const pineconeService = require('./pineconeService');
const env = require('../config/env');

function formatFaqSearchableText(faq) {
  const keywordsText = Array.isArray(faq.keywords) ? faq.keywords.join(', ') : '';
  return `Category: ${faq.category}\nQuestion: ${faq.question}\nAnswer: ${faq.answer}\nKeywords: ${keywordsText}`;
}

async function ingestFaqs({ organizationId = env.defaultOrgId, force = false } = {}) {
  const totalRecords = onboardingFaqs.length;
  const allIds = onboardingFaqs.map((faq) => faq.id);

  let existingIds = new Set();
  if (!force) {
    existingIds = await pineconeService.fetchExistingIds({
      organizationId,
      ids: allIds,
    });
  }

  const faqsToIngest = onboardingFaqs.filter((faq) => force || !existingIds.has(faq.id));
  if (faqsToIngest.length === 0) {
    return {
      totalRecords,
      upsertedCount: 0,
      skippedCount: totalRecords,
    };
  }

  const texts = faqsToIngest.map(formatFaqSearchableText);
  const vectors = await embeddingService.generateEmbeddings(texts);

  const pineconeRecords = faqsToIngest.map((faq, idx) => ({
    id: faq.id,
    values: vectors[idx],
    metadata: {
      id: faq.id,
      sourceType: 'faq',
      organizationId,
      accessLevel: 'all',
      allowedDepartments: [],
      category: faq.category,
      question: faq.question,
      answer: faq.answer,
      keywords: Array.isArray(faq.keywords) ? faq.keywords.join(', ') : '',
      text: formatFaqSearchableText(faq),
    },
  }));

  await pineconeService.upsertVectors({
    organizationId,
    vectors: pineconeRecords,
  });

  return {
    totalRecords,
    upsertedCount: pineconeRecords.length,
    skippedCount: totalRecords - pineconeRecords.length,
  };
}

module.exports = {
  formatFaqSearchableText,
  ingestFaqs,
};
