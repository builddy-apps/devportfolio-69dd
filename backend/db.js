import Database from 'better-sqlite3';
import fs from 'fs';
import path from 'path';

// Ensure data directory exists
const dataDir = path.join(process.cwd(), 'data');
if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
}

// Create database connection
const db = new Database(path.join(dataDir, 'app.db'));
db.pragma('journal_mode = WAL');

// Create tables
db.exec(`
  CREATE TABLE IF NOT EXISTS projects (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    description TEXT NOT NULL,
    category TEXT NOT NULL,
    image_url TEXT NOT NULL,
    demo_url TEXT,
    github_url TEXT,
    featured INTEGER DEFAULT 0,
    created_at TEXT DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS contact_messages (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    email TEXT NOT NULL,
    subject TEXT,
    message TEXT NOT NULL,
    read INTEGER DEFAULT 0,
    created_at TEXT DEFAULT (datetime('now'))
  );
`);

// Seed data function
function seedData() {
  const count = db.prepare('SELECT COUNT(*) as count FROM projects').get().count;
  if (count > 0) return;

  const seedProjects = [
    {
      title: 'Glass Dashboard',
      description: 'A modern admin dashboard with glassmorphism design, real-time analytics, and responsive layout using React and Tailwind CSS.',
      category: 'Web App',
      image_url: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=600&h=400&fit=crop',
      demo_url: 'https://demo.example.com/glass-dashboard',
      github_url: 'https://github.com/example/glass-dashboard',
      featured: 1
    },
    {
      title: 'TaskFlow Pro',
      description: 'Project management tool with Kanban boards, team collaboration features, and automated workflows built with Vue.js.',
      category: 'Productivity',
      image_url: 'https://images.unsplash.com/photo-1611224923853-80b023f02d71?w=600&h=400&fit=crop',
      demo_url: 'https://demo.example.com/taskflow',
      github_url: 'https://github.com/example/taskflow',
      featured: 1
    },
    {
      title: 'CryptoTracker',
      description: 'Real-time cryptocurrency price tracking app with interactive charts, portfolio management, and price alerts.',
      category: 'Web App',
      image_url: 'https://images.unsplash.com/photo-1639762681485-074b7f938ba0?w=600&h=400&fit=crop',
      demo_url: 'https://demo.example.com/cryptotracker',
      github_url: 'https://github.com/example/cryptotracker',
      featured: 1
    },
    {
      title: 'Portfolio Generator',
      description: 'AI-powered portfolio builder that creates stunning personal websites from a simple form and resume upload.',
      category: 'Tool',
      image_url: 'https://images.unsplash.com/photo-1467232004584-a241de8bcf5d?w=600&h=400&fit=crop',
      demo_url: 'https://demo.example.com/portfoliogen',
      github_url: 'https://github.com/example/portfoliogen',
      featured: 0
    },
    {
      title: 'ChatConnect',
      description: 'Real-time chat application with rooms, direct messaging, file sharing, and end-to-end encryption.',
      category: 'Web App',
      image_url: 'https://images.unsplash.com/photo-1611606063065-ee7946f0787a?w=600&h=400&fit=crop',
      demo_url: 'https://demo.example.com/chatconnect',
      github_url: 'https://github.com/example/chatconnect',
      featured: 0
    },
    {
      title: 'FitLife Mobile',
      description: 'Cross-platform fitness tracking app with workout plans, nutrition logging, and progress visualization.',
      category: 'Mobile',
      image_url: 'https://images.unsplash.com/photo-1476480862126-209bfaa8edc8?w=600&h=400&fit=crop',
      demo_url: 'https://demo.example.com/fitlife',
      github_url: 'https://github.com/example/fitlife',
      featured: 1
    }
  ];

  const insert = db.prepare(`
    INSERT INTO projects (title, description, category, image_url, demo_url, github_url, featured)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `);

  seedProjects.forEach(project => {
    insert.run(
      project.title,
      project.description,
      project.category,
      project.image_url,
      project.demo_url,
      project.github_url,
      project.featured
    );
  });
}

seedData();

// Helper functions for projects
export const projectHelpers = {
  getAll: (category = null) => {
    if (category) {
      return db.prepare('SELECT * FROM projects WHERE category = ? ORDER BY created_at DESC').all(category);
    }
    return db.prepare('SELECT * FROM projects ORDER BY created_at DESC').all();
  },

  getById: (id) => {
    return db.prepare('SELECT * FROM projects WHERE id = ?').get(id);
  },

  getFeatured: () => {
    return db.prepare('SELECT * FROM projects WHERE featured = 1 ORDER BY created_at DESC').all();
  },

  getCategories: () => {
    return db.prepare('SELECT DISTINCT category FROM projects ORDER BY category').all();
  }
};

// Helper functions for contact messages
export const contactHelpers = {
  create: (name, email, subject, message) => {
    const stmt = db.prepare(`
      INSERT INTO contact_messages (name, email, subject, message)
      VALUES (?, ?, ?, ?)
    `);
    return stmt.run(name, email, subject, message);
  },

  getAll: () => {
    return db.prepare('SELECT * FROM contact_messages ORDER BY created_at DESC').all();
  },

  markAsRead: (id) => {
    return db.prepare('UPDATE contact_messages SET read = 1 WHERE id = ?').run(id);
  },

  delete: (id) => {
    return db.prepare('DELETE FROM contact_messages WHERE id = ?').run(id);
  }
};

export default db;