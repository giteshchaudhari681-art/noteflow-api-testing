const request = require('supertest');
const app = require('../src/app');

jest.mock('@prisma/client', () => {
  const mockPrisma = {
    note: {
      create: jest.fn(),
      findUnique: jest.fn(),
    },
  };

  return {
    PrismaClient: jest.fn(() => mockPrisma),
  };
});

const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

beforeEach(() => {
  jest.clearAllMocks();
});

describe('Happy Path', () => {
  test('POST /api/notes creates a note and returns 201', async () => {
    prisma.note.create.mockResolvedValue({
      id: 1,
      title: 'My First Note',
      content: 'Some content here',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    });

    const res = await request(app)
      .post('/api/notes')
      .send({ title: 'My First Note', content: 'Some content here' });

    expect(res.statusCode).toBe(201);
    expect(res.body).toHaveProperty('note');
    expect(res.body.note.title).toBe('My First Note');
  });

  test('GET /api/notes/:id returns an existing note with 200', async () => {
    prisma.note.findUnique.mockResolvedValue({
      id: 1,
      title: 'My First Note',
      content: 'Some content here',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    });

    const res = await request(app).get('/api/notes/1');

    expect(res.statusCode).toBe(200);
    expect(res.body.note.title).toBe('My First Note');
  });
});

describe('Failure Path', () => {
  test('GET /api/notes/:id returns 404 when note does not exist', async () => {
    prisma.note.findUnique.mockResolvedValue(null);

    const res = await request(app).get('/api/notes/9999');

    expect(res.statusCode).toBe(404);
    expect(res.body).toHaveProperty('message', 'Note not found');
  });

  test('POST /api/notes returns error when title is missing', async () => {
    const res = await request(app)
      .post('/api/notes')
      .send({ content: 'Content without a title' });

    expect(res.statusCode).toBe(422);
    expect(res.body).toHaveProperty('message');
  });
});

describe('Edge Cases', () => {
  test('POST /api/notes returns error when title is an empty string', async () => {
    const res = await request(app)
      .post('/api/notes')
      .send({ title: '', content: 'Content here' });

    expect(res.statusCode).toBe(422);
    expect(res.body).toHaveProperty('message');
  });

  test('GET /api/notes/:id returns 404 for non-numeric ID', async () => {
    const res = await request(app).get('/api/notes/not-a-number');

    expect(res.statusCode).not.toBe(200);
  });
});
