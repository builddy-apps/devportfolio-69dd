import express from 'express';
import cors from 'cors';
import db, { projectHelpers, contactHelpers } from './db.js';

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static('frontend'));

// Request logging middleware
app.use((req, res, next) => {
  const timestamp = new Date().toISOString();
  console.log(`[${timestamp}] ${req.method} ${req.url}`);
  next();
});

// API Routes

// GET /api/projects - Get all projects, optionally filtered by category
app.get('/api/projects', (req, res) => {
  try {
    const { category } = req.query;
    const projects = projectHelpers.getAll(category || null);
    res.json({ success: true, data: projects });
  } catch (err) {
    console.error('Error fetching projects:', err);
    res.status(500).json({ success: false, error: 'Failed to fetch projects' });
  }
});

// GET /api/projects/:id - Get a single project by ID
app.get('/api/projects/:id', (req, res) => {
  try {
    const id = parseInt(req.params.id, 10);
    if (isNaN(id)) {
      return res.status(400).json({ success: false, error: 'Invalid project ID' });
    }

    const project = projectHelpers.getById(id);
    if (!project) {
      return res.status(404).json({ success: false, error: 'Project not found' });
    }

    res.json({ success: true, data: project });
  } catch (err) {
    console.error('Error fetching project:', err);
    res.status(500).json({ success: false, error: 'Failed to fetch project' });
  }
});

// POST /api/contact - Submit contact form
app.post('/api/contact', (req, res) => {
  try {
    const { name, email, subject, message } = req.body;

    // Validation
    if (!name || typeof name !== 'string' || name.trim().length < 2) {
      return res.status(400).json({ success: false, error: 'Name must be at least 2 characters' });
    }

    if (!email || typeof email !== 'string' || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return res.status(400).json({ success: false, error: 'Invalid email address' });
    }

    if (!message || typeof message !== 'string' || message.trim().length < 10) {
      return res.status(400).json({ success: false, error: 'Message must be at least 10 characters' });
    }

    // Optional subject field
    const subjectValue = subject && typeof subject === 'string' ? subject.trim() : null;

    // Store in database
    const result = contactHelpers.create(
      name.trim(),
      email.trim(),
      subjectValue,
      message.trim()
    );

    res.status(201).json({ 
      success: true, 
      data: { id: result.lastInsertRowid, message: 'Contact form submitted successfully' }
    });
  } catch (err) {
    console.error('Error submitting contact form:', err);
    res.status(500).json({ success: false, error: 'Failed to submit contact form' });
  }
});

// Global error handler
app.use((err, req, res, next) => {
  console.error('Unhandled error:', err);
  res.status(500).json({ success: false, error: 'Internal server error' });
});

// Start server
app.listen(PORT, () => {
  console.log(`GlassFolio server running on port ${PORT}`);
  console.log(`Frontend served from: http://localhost:${PORT}`);
});