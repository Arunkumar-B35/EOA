const { GoogleGenerativeAI } = require('@google/generative-ai');
const OpenAI = require('openai');
const env = require('../config/env');
const AppError = require('../utils/AppError');

function getOpenAIConfig() {
  return {
    apiKey: process.env.OPENAI_API_KEY || env.openaiApiKey,
    embeddingModel: process.env.OPENAI_EMBEDDING_MODEL || env.openaiEmbeddingModel || 'text-embedding-3-small',
  };
}

function getGeminiConfig() {
  return {
    apiKey: process.env.GEMINI_API_KEY || env.geminiApiKey,
    embeddingModel: process.env.GEMINI_EMBEDDING_MODEL || env.geminiEmbeddingModel || 'text-embedding-004',
  };
}

function resolveProvider() {
  const explicit = (process.env.AI_PROVIDER || '').toLowerCase();
  if (explicit === 'openai' || explicit === 'gemini') {
    if (explicit === 'gemini' && !getGeminiConfig().apiKey && getOpenAIConfig().apiKey) {
      return 'openai';
    }
    return explicit;
  }
  if (getOpenAIConfig().apiKey) return 'openai';
  return env.aiProvider || 'openai';
}

async function generateGeminiEmbedding(text) {
  const { apiKey, embeddingModel } = getGeminiConfig();
  if (!apiKey) {
    throw new AppError('AI embedding service is not configured (missing GEMINI_API_KEY).', 503);
  }
  const genAI = new GoogleGenerativeAI(apiKey);
  const model = genAI.getGenerativeModel({ model: embeddingModel });
  const result = await model.embedContent(text);
  if (!result?.embedding?.values || !Array.isArray(result.embedding.values)) {
    throw new AppError('Embedding provider returned an invalid vector response.', 503);
  }
  return result.embedding.values;
}

async function generateOpenAIEmbedding(text) {
  const { apiKey, embeddingModel } = getOpenAIConfig();
  if (!apiKey) {
    throw new AppError('AI embedding service is not configured (missing OPENAI_API_KEY).', 503);
  }
  const client = new OpenAI({ apiKey });
  const response = await client.embeddings.create({
    model: embeddingModel,
    input: text,
  });
  const vector = response?.data?.[0]?.embedding;
  if (!Array.isArray(vector)) {
    throw new AppError('OpenAI embedding provider returned an invalid vector response.', 503);
  }
  return vector;
}

async function generateOpenAIEmbeddingsBatch(texts) {
  const { apiKey, embeddingModel } = getOpenAIConfig();
  if (!apiKey) {
    throw new AppError('AI embedding service is not configured (missing OPENAI_API_KEY).', 503);
  }
  const client = new OpenAI({ apiKey });
  const response = await client.embeddings.create({
    model: embeddingModel,
    input: texts,
  });
  const vectors = (response?.data || []).map((item) => item.embedding);
  if (vectors.length !== texts.length || vectors.some((v) => !Array.isArray(v))) {
    throw new AppError('OpenAI batch embedding provider returned an invalid response.', 503);
  }
  return vectors;
}

async function generateEmbedding(text) {
  try {
    if (resolveProvider() === 'gemini') {
      return await generateGeminiEmbedding(text);
    }
    return await generateOpenAIEmbedding(text);
  } catch (err) {
    if (err instanceof AppError) throw err;
    throw new AppError(`Embedding service unavailable: ${err.message}`, 503);
  }
}

async function generateEmbeddings(texts) {
  if (!Array.isArray(texts) || texts.length === 0) return [];
  try {
    if (resolveProvider() === 'openai') {
      const batchSize = 20;
      const allVectors = [];
      for (let i = 0; i < texts.length; i += batchSize) {
        const batchVectors = await generateOpenAIEmbeddingsBatch(texts.slice(i, i + batchSize));
        allVectors.push(...batchVectors);
      }
      return allVectors;
    }

    const vectors = [];
    for (const text of texts) {
      const vector = await generateEmbedding(text);
      vectors.push(vector);
    }
    return vectors;
  } catch (err) {
    if (err instanceof AppError) throw err;
    throw new AppError(`Embedding service unavailable: ${err.message}`, 503);
  }
}

module.exports = {
  generateEmbedding,
  generateEmbeddings,
  generateOpenAIEmbedding,
  generateOpenAIEmbeddingsBatch,
  resolveProvider,
};
