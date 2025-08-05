import express from 'express';
import prisma from '../lib/database';

const router = express.Router();

// Get all todos
router.get('/', async (req, res) => {
  try {
    const todos = await prisma.todo.findMany({
      include: {
        user: {
          select: {
            id: true,
            email: true,
            name: true
          }
        }
      },
      orderBy: {
        createdAt: 'desc'
      }
    });
    res.json(todos);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch todos' });
  }
});

// Get todo by ID
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const todo = await prisma.todo.findUnique({
      where: { id: parseInt(id) },
      include: {
        user: {
          select: {
            id: true,
            email: true,
            name: true
          }
        }
      }
    });
    
    if (!todo) {
      return res.status(404).json({ error: 'Todo not found' });
    }
    
    res.json(todo);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch todo' });
  }
});

// Get todos by user ID
router.get('/user/:userId', async (req, res) => {
  try {
    const { userId } = req.params;
    const todos = await prisma.todo.findMany({
      where: { userId: parseInt(userId) },
      include: {
        user: {
          select: {
            id: true,
            email: true,
            name: true
          }
        }
      },
      orderBy: {
        createdAt: 'desc'
      }
    });
    res.json(todos);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch todos' });
  }
});

// Create new todo
router.post('/', async (req, res) => {
  try {
    const { title, description, userId } = req.body;
    
    if (!title || !userId) {
      return res.status(400).json({ error: 'Title and userId are required' });
    }
    
    // Check if user exists
    const userExists = await prisma.user.findUnique({
      where: { id: parseInt(userId) }
    });
    
    if (!userExists) {
      return res.status(400).json({ error: 'User does not exist' });
    }
    
    const todo = await prisma.todo.create({
      data: {
        title,
        description: description || null,
        userId: parseInt(userId)
      },
      include: {
        user: {
          select: {
            id: true,
            email: true,
            name: true
          }
        }
      }
    });
    
    res.status(201).json(todo);
  } catch (error) {
    res.status(500).json({ error: 'Failed to create todo' });
  }
});

// Update todo
router.put('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { title, description, completed } = req.body;
    
    const todo = await prisma.todo.update({
      where: { id: parseInt(id) },
      data: {
        title,
        description,
        completed
      },
      include: {
        user: {
          select: {
            id: true,
            email: true,
            name: true
          }
        }
      }
    });
    
    res.json(todo);
  } catch (error: any) {
    if (error.code === 'P2025') {
      return res.status(404).json({ error: 'Todo not found' });
    }
    res.status(500).json({ error: 'Failed to update todo' });
  }
});

// Toggle todo completion
router.patch('/:id/toggle', async (req, res) => {
  try {
    const { id } = req.params;
    
    const currentTodo = await prisma.todo.findUnique({
      where: { id: parseInt(id) }
    });
    
    if (!currentTodo) {
      return res.status(404).json({ error: 'Todo not found' });
    }
    
    const todo = await prisma.todo.update({
      where: { id: parseInt(id) },
      data: {
        completed: !currentTodo.completed
      },
      include: {
        user: {
          select: {
            id: true,
            email: true,
            name: true
          }
        }
      }
    });
    
    res.json(todo);
  } catch (error) {
    res.status(500).json({ error: 'Failed to toggle todo' });
  }
});

// Delete todo
router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    
    await prisma.todo.delete({
      where: { id: parseInt(id) }
    });
    
    res.status(204).send();
  } catch (error: any) {
    if (error.code === 'P2025') {
      return res.status(404).json({ error: 'Todo not found' });
    }
    res.status(500).json({ error: 'Failed to delete todo' });
  }
});

export default router;