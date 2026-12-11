const path = require('path');
const fs = require('fs');
const request = require('supertest');
const app = require('../src/app');
const AppError = require('../src/utils/AppError');
const embeddingService = require('../src/services/embeddingService');
const pineconeService = require('../src/services/pineconeService');
const llmService = require('../src/services/llmService');
const { createAdminFixture, createEmployeeFixture } = require('./helpers');

describe('AI Onboarding Assistant (RAG) API', () => {
  beforeEach(() => {
    jest.restoreAllMocks();
  });

  test('admin can upload a document and employee receives grounded RAG answer with citations', async () => {
    const admin = await createAdminFixture();
    const emp = await createEmployeeFixture({ department: 'Engineering', employeeId: 'EMP-6001' });

    jest.spyOn(embeddingService, 'generateEmbeddings').mockResolvedValue([[0.1, 0.2, 0.3]]);
    jest.spyOn(embeddingService, 'generateEmbedding').mockResolvedValue([0.1, 0.2, 0.3]);
    jest.spyOn(pineconeService, 'upsertVectors').mockResolvedValue(true);
    jest.spyOn(pineconeService, 'queryVectors').mockResolvedValue([
      {
        id: 'doc_chunk_0',
        score: 0.91,
        metadata: {
          organizationId: 'default-org',
          documentId: '507f1f77bcf86cd799439011',
          documentTitle: 'Leave Policy 2026',
          accessLevel: 'all',
          allowedDepartments: [],
          pageNumber: 2,
          sectionTitle: 'Annual Leave',
          text: 'Full-time employees are entitled to 22 days of paid annual leave per calendar year.',
        },
      },
    ]);
    jest
      .spyOn(llmService, 'generateGroundedAnswer')
      .mockResolvedValue('You are entitled to 22 days of paid annual leave per year [Leave Policy 2026, Page 2].');

    const tmpFile = path.join(__dirname, 'sample-policy.txt');
    fs.writeFileSync(tmpFile, '# Annual Leave\nFull-time employees are entitled to 22 days of paid annual leave per calendar year.');

    try {
      const uploadRes = await request(app)
        .post('/api/ai/documents/upload')
        .set('Authorization', `Bearer ${admin.token}`)
        .field('title', 'Leave Policy 2026')
        .field('category', 'leave_policy')
        .field('accessLevel', 'all')
        .attach('file', tmpFile);

      expect(uploadRes.status).toBe(201);
      expect(uploadRes.body.data.status).toBe('indexed');
      expect(uploadRes.body.data.chunkCount).toBeGreaterThan(0);

      const chatRes = await request(app)
        .post('/api/ai/chat')
        .set('Authorization', `Bearer ${emp.token}`)
        .send({ question: 'How many days of leave am I entitled to?' });

      expect(chatRes.status).toBe(200);
      expect(chatRes.body.data.answer).toContain('22 days');
      expect(chatRes.body.data.citations.length).toBe(1);
      expect(chatRes.body.data.citations[0].documentTitle).toBe('Leave Policy 2026');
      expect(chatRes.body.data.citations[0].pageNumber).toBe(2);
    } finally {
      if (fs.existsSync(tmpFile)) fs.unlinkSync(tmpFile);
    }
  });

  test('returns honest fallback when no relevant documents match', async () => {
    const emp = await createEmployeeFixture({ employeeId: 'EMP-6002' });

    jest.spyOn(embeddingService, 'generateEmbedding').mockResolvedValue([0.1, 0.2, 0.3]);
    jest.spyOn(pineconeService, 'queryVectors').mockResolvedValue([]);
    const llmSpy = jest.spyOn(llmService, 'generateGroundedAnswer');

    const res = await request(app)
      .post('/api/ai/chat')
      .set('Authorization', `Bearer ${emp.token}`)
      .send({ question: 'What is the policy on mars travel?' });

    expect(res.status).toBe(200);
    expect(res.body.data.foundRelevantContext).toBe(false);
    expect(res.body.data.citations).toEqual([]);
    expect(res.body.data.answer.toLowerCase()).toContain('could not find');
    expect(llmSpy).not.toHaveBeenCalled();
  });

  test('handles embedding provider failure gracefully with 503', async () => {
    const emp = await createEmployeeFixture({ employeeId: 'EMP-6003' });

    jest
      .spyOn(embeddingService, 'generateEmbedding')
      .mockRejectedValue(new AppError('Embedding service unavailable', 503));

    const res = await request(app)
      .post('/api/ai/chat')
      .set('Authorization', `Bearer ${emp.token}`)
      .send({ question: 'What are working hours?' });

    expect(res.status).toBe(503);
    expect(res.body.success).toBe(false);
  });

  test('handles LLM provider failure gracefully with 503', async () => {
    const emp = await createEmployeeFixture({ employeeId: 'EMP-6004' });

    jest.spyOn(embeddingService, 'generateEmbedding').mockResolvedValue([0.1, 0.2]);
    jest.spyOn(pineconeService, 'queryVectors').mockResolvedValue([
      {
        score: 0.88,
        metadata: {
          documentId: '507f1f77bcf86cd799439012',
          documentTitle: 'Handbook',
          accessLevel: 'all',
          text: 'Core hours are 9 AM to 5 PM.',
        },
      },
    ]);
    jest
      .spyOn(llmService, 'generateGroundedAnswer')
      .mockRejectedValue(new AppError('AI assistant temporarily unavailable', 503));

    const res = await request(app)
      .post('/api/ai/chat')
      .set('Authorization', `Bearer ${emp.token}`)
      .send({ question: 'What are working hours?' });

    expect(res.status).toBe(503);
    expect(res.body.success).toBe(false);
  });

  test('blocks unauthorized document upload and protects admin/restricted documents from employee retrieval', async () => {
    const emp = await createEmployeeFixture({ department: 'Marketing', employeeId: 'EMP-6005' });

    const uploadAttempt = await request(app)
      .post('/api/ai/documents/upload')
      .set('Authorization', `Bearer ${emp.token}`)
      .field('title', 'Unauthorized');
    expect(uploadAttempt.status).toBe(403);

    jest.spyOn(embeddingService, 'generateEmbedding').mockResolvedValue([0.2, 0.4]);
    const querySpy = jest.spyOn(pineconeService, 'queryVectors').mockResolvedValue([
      {
        score: 0.95,
        metadata: {
          documentId: '507f1f77bcf86cd799439013',
          documentTitle: 'Executive Compensation',
          accessLevel: 'admin',
          allowedDepartments: [],
          text: 'Confidential admin-only salary bands.',
        },
      },
    ]);

    const chatRes = await request(app)
      .post('/api/ai/chat')
      .set('Authorization', `Bearer ${emp.token}`)
      .send({ question: 'What are executive salary bands?' });

    expect(chatRes.status).toBe(200);
    expect(chatRes.body.data.foundRelevantContext).toBe(false);
    expect(chatRes.body.data.citations).toEqual([]);
    expect(querySpy).toHaveBeenCalledWith(
      expect.objectContaining({
        filter: expect.objectContaining({
          $or: expect.arrayContaining([{ accessLevel: { $eq: 'all' } }]),
        }),
      })
    );
  });
});

