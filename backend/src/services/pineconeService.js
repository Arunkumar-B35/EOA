const { Pinecone } = require('@pinecone-database/pinecone');
const env = require('../config/env');
const AppError = require('../utils/AppError');

let pineconeClient = null;
let cachedApiKey = null;

function getPineconeConfig() {
  return {
    apiKey: process.env.PINECONE_API_KEY || env.pineconeApiKey,
    indexName: process.env.PINECONE_INDEX || process.env.PINECONE_INDEX_NAME || env.pineconeIndexName,
  };
}

function getPineconeIndex() {
  const { apiKey, indexName } = getPineconeConfig();
  if (!apiKey || !indexName) {
    throw new AppError(
      'Vector database is not configured (missing PINECONE_API_KEY or PINECONE_INDEX).',
      503
    );
  }
  if (!pineconeClient || cachedApiKey !== apiKey) {
    pineconeClient = new Pinecone({ apiKey });
    cachedApiKey = apiKey;
  }
  return pineconeClient.index(indexName);
}

function getNamespace(organizationId = env.defaultOrgId) {
  return `${env.pineconeNamespacePrefix}-${organizationId}`;
}

async function upsertVectors({ organizationId, vectors }) {
  try {
    const index = getPineconeIndex();
    const ns = index.namespace(getNamespace(organizationId));
    const batchSize = 50;
    for (let i = 0; i < vectors.length; i += batchSize) {
      await ns.upsert(vectors.slice(i, i + batchSize));
    }
    return true;
  } catch (err) {
    if (err instanceof AppError) throw err;
    throw new AppError(`Vector database upsert failed: ${err.message}`, 503);
  }
}

async function fetchExistingIds({ organizationId, ids = [] }) {
  if (!ids || ids.length === 0) return new Set();
  try {
    const index = getPineconeIndex();
    const ns = index.namespace(getNamespace(organizationId));
    if (typeof ns.fetch !== 'function') {
      return new Set();
    }
    const existing = new Set();
    const batchSize = 50;
    for (let i = 0; i < ids.length; i += batchSize) {
      const response = await ns.fetch(ids.slice(i, i + batchSize));
      const records = response?.records || {};
      for (const id of Object.keys(records)) {
        existing.add(id);
      }
    }
    return existing;
  } catch (err) {
    if (err instanceof AppError) throw err;
    throw new AppError(`Vector database fetch failed: ${err.message}`, 503);
  }
}

async function queryVectors({ organizationId, vector, topK = 5, filter = {} }) {
  try {
    const index = getPineconeIndex();
    const ns = index.namespace(getNamespace(organizationId));
    const result = await ns.query({
      vector,
      topK,
      includeMetadata: true,
      filter,
    });
    return result?.matches || [];
  } catch (err) {
    if (err instanceof AppError) throw err;
    throw new AppError(`Vector database query failed: ${err.message}`, 503);
  }
}

async function deleteVectors({ organizationId, vectorIds = [] }) {
  if (!vectorIds || vectorIds.length === 0) return true;
  try {
    const index = getPineconeIndex();
    const ns = index.namespace(getNamespace(organizationId));
    await ns.deleteMany(vectorIds);
    return true;
  } catch (err) {
    if (err instanceof AppError) throw err;
    throw new AppError(`Vector database deletion failed: ${err.message}`, 503);
  }
}

async function checkConnection() {
  const { apiKey, indexName } = getPineconeConfig();
  if (!apiKey || !indexName) {
    return { configured: false, connected: false, reason: 'Pinecone credentials not configured' };
  }
  try {
    const index = getPineconeIndex();
    await index.describeIndexStats();
    return { configured: true, connected: true };
  } catch (err) {
    return { configured: true, connected: false, reason: err.message };
  }
}

module.exports = {
  getPineconeConfig,
  getNamespace,
  upsertVectors,
  fetchExistingIds,
  queryVectors,
  deleteVectors,
  checkConnection,
};
