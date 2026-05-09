const express = require('express');
const { PrismaClient } = require('@prisma/client');

const router = express.Router();
const prisma = new PrismaClient();

router.post('/', async (req, res, next) => {
  try {
    const { title, content } = req.body;

    if (typeof title !== 'string' || title.trim() === '') {
      return res.status(422).json({ message: 'Title is required' });
    }

    const note = await prisma.note.create({
      data: { title, content },
    });

    return res.status(201).json({ note });
  } catch (err) {
    return next(err);
  }
});

router.get('/:id', async (req, res, next) => {
  try {
    const note = await prisma.note.findUnique({
      where: { id: Number(req.params.id) },
    });

    if (!note) {
      return res.status(404).json({ message: 'Note not found' });
    }

    return res.status(200).json({ note });
  } catch (err) {
    return next(err);
  }
});

module.exports = router;
