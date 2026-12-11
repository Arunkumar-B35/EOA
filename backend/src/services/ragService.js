const { extractTextFromFile, chunkExtractedPages } = require('./documentParserService');
const embeddingService = require('./embeddingService');
const pineconeService = require('./pineconeService');
const llmService = require('./llmService');
const Document = require('../models/Document');

const SIMILARITY_THRESHOLD = 0.35;

function buildAccessFilter({ user, employee }) {
  const orgFilter = { organizationId: { $eq: user.organizationId } };
  if (user.role === 'admin') {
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

async function ingestDocument(docRecord, filePath) {
  try {
    const { pages, pageCount } = await extractTextFromFile(filePath, docRecord.originalName);
    const chunks = chunkExtractedPages(pages);

    if (chunks.length === 0) {
      throw new Error('Document produced zero text chunks.');
    }

    const texts = chunks.map((c) => c.text);
    const vectors = await embeddingService.generateEmbeddings(texts);

    const pineconeRecords = chunks.map((chunk, idx) => ({
      id: `${docRecord._id.toString()}_chunk_${chunk.chunkIndex}`,
      values: vectors[idx],
      metadata: {
        organizationId: docRecord.organizationId,
        documentId: docRecord._id.toString(),
        documentTitle: docRecord.title,
        category: docRecord.category,
        accessLevel: docRecord.accessLevel,
        allowedDepartments: docRecord.allowedDepartments || [],
        pageNumber: chunk.pageNumber,
        sectionTitle: chunk.sectionTitle,
        chunkIndex: chunk.chunkIndex,
        text: chunk.text,
      },
    }));

    await pineconeService.upsertVectors({
      organizationId: docRecord.organizationId,
      vectors: pineconeRecords,
    });

    docRecord.status = 'indexed';
    docRecord.chunkCount = chunks.length;
    docRecord.pageCount = pageCount;
    docRecord.vectorIds = pineconeRecords.map((r) => r.id);
    docRecord.errorMessage = '';
    await docRecord.save();

    return docRecord;
  } catch (err) {
    docRecord.status = 'failed';
    docRecord.errorMessage = err.message;
    await docRecord.save();
    throw err;
  }
}

async function queryKnowledgeBase({ question, user, employee }) {
  const queryVector = await embeddingService.generateEmbedding(question);
  const filter = buildAccessFilter({ user, employee });

  const matches = await pineconeService.queryVectors({
    organizationId: user.organizationId,
    vector: queryVector,
    topK: 5,
    filter,
  });

  // Extra defense-in-depth check on returned metadata for non-admin users
  const authorizedMatches = matches.filter((m) => {
    const meta = m.metadata || {};
    if (!meta.text) return false;
    if (typeof m.score === 'number' && m.score < SIMILARITY_THRESHOLD) return false;
    if (user.role === 'admin') return true;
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
  });

  if (authorizedMatches.length === 0) {
    return {
      answer:
        'I could not find relevant information in the uploaded company documents to answer your question. Please contact your HR manager for further assistance.',
      citations: [],
      foundRelevantContext: false,
    };
  }

  const contextChunks = authorizedMatches.map((m) => ({
    documentId: m.metadata.documentId,
    documentTitle: m.metadata.documentTitle || 'Company Document',
    pageNumber: m.metadata.pageNumber || 1,
    sectionTitle: m.metadata.sectionTitle || 'General',
    text: m.metadata.text,
    score: typeof m.score === 'number' ? Number(m.score.toFixed(4)) : 1,
  }));

  const answer = await llmService.generateGroundedAnswer({
    question,
    chunks: contextChunks,
  });

  const citations = contextChunks.map((c) => ({
    documentId: c.documentId,
    documentTitle: c.documentTitle,
    pageNumber: c.pageNumber,
    sectionTitle: c.sectionTitle,
    snippet: c.text.slice(0, 220) + (c.text.length > 220 ? '...' : ''),
    score: c.score,
  }));

  return {
    answer,
    citations,
    foundRelevantContext: true,
  };
}

async function deleteDocumentVectors(docRecord) {
  if (docRecord.vectorIds && docRecord.vectorIds.length > 0) {
    await pineconeService.deleteVectors({
      organizationId: docRecord.organizationId,
      vectorIds: docRecord.vectorIds,
    });
  }
  await Document.findByIdAndDelete(docRecord._id);
}

module.exports = {
  buildAccessFilter,
  ingestDocument,
  queryKnowledgeBase,
  deleteDocumentVectors,
};

