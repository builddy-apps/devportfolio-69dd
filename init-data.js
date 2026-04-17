import Database from 'better-sqlite3';
import fs from 'fs';
import crypto from 'crypto';

// Ensure data directory exists
fs.mkdirSync('data', { recursive: true });

// Open database connection
const db = new Database('./data/app.db');
db.pragma('journal_mode = WAL');

// Create tables if they don't exist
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

// Check if data already exists
const projectCount = db.prepare('SELECT COUNT(*) as count FROM projects').get();
if (projectCount.count > 0) {
  console.log('Data already seeded, skipping...');
  db.close();
  process.exit(0);
}

// Helper function to generate timestamps spread over the last 30 days
function randomDate(daysAgo) {
  return new Date(Date.now() - daysAgo * 86400000).toISOString();
}

// Seed data arrays
const projects = [
  {
    title: 'Horizon Analytics Dashboard',
    description: 'Enterprise-grade analytics platform featuring real-time data visualization, customizable widgets, and AI-powered insights. Built with React, D3.js, and WebSocket for live updates.',
    category: 'Web App',
    image_url: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=600&h=400&fit=crop',
    demo_url: 'https://horizon-analytics.demo.example.com',
    github_url: 'https://github.com/alexcarter/horizon-analytics',
    featured: 1,
    daysAgo: 2
  },
  {
    title: 'Nomad Social Platform',
    description: 'Location-aware social network for digital nomads. Features include meetup planning, co-working space reviews, city guides, and community forums with real-time messaging.',
    category: 'Web App',
    image_url: 'https://images.unsplash.com/photo-1611224923853-80b023f02d71?w=600&h=400&fit=crop',
    demo_url: 'https://nomad-social.demo.example.com',
    github_url: 'https://github.com/alexcarter/nomad-social',
    featured: 1,
    daysAgo: 5
  },
  {
    title: 'CryptoVault Portfolio Tracker',
    description: 'Comprehensive cryptocurrency portfolio management tool with real-time price tracking, automated gain/loss calculations, tax reporting features, and customizable alerts.',
    category: 'Web App',
    image_url: 'https://images.unsplash.com/photo-1639762681485-074b7f938ba0?w=600&h=400&fit=crop',
    demo_url: 'https://cryptovault.demo.example.com',
    github_url: 'https://github.com/alexcarter/cryptovault',
    featured: 1,
    daysAgo: 7
  },
  {
    title: 'CodeMentor AI',
    description: 'AI-powered code review and mentoring platform that provides real-time feedback on code quality, suggests improvements, and offers personalized learning paths for developers.',
    category: 'Tool',
    image_url: 'https://images.unsplash.com/photo-1555949963-aa79dcee981c?w=600&h=400&fit=crop',
    demo_url: 'https://codementor-ai.demo.example.com',
    github_url: 'https://github.com/alexcarter/codementor-ai',
    featured: 1,
    daysAgo: 10
  },
  {
    title: 'EcoTrack Mobile App',
    description: 'Cross-platform mobile application for tracking personal carbon footprint. Features include barcode scanning for products, transportation tracking, and community challenges.',
    category: 'Mobile',
    image_url: 'https://images.unsplash.com/photo-1476480862126-209bfaa8edc8?w=600&h=400&fit=crop',
    demo_url: 'https://ecotrack.demo.example.com',
    github_url: 'https://github.com/alexcarter/ecotrack',
    featured: 1,
    daysAgo: 12
  },
  {
    title: 'PixelPerfect Design System',
    description: 'Comprehensive UI component library with 200+ accessible components, dark mode support, and Figma integration. Built with React and styled-components for rapid prototyping.',
    category: 'Tool',
    image_url: 'https://images.unsplash.com/photo-1558655146-9f40138edfeb?w=600&h=400&fit=crop',
    demo_url: 'https://pixelperfect.demo.example.com',
    github_url: 'https://github.com/alexcarter/pixelperfect',
    featured: 0,
    daysAgo: 14
  },
  {
    title: 'TaskFlow Project Manager',
    description: 'Kanban-style project management tool with team collaboration, automated workflows, time tracking, and integration with popular services like Slack, GitHub, and Jira.',
    category: 'Productivity',
    image_url: 'https://images.unsplash.com/photo-1507925921958-8a62f3d1a50d?w=600&h=400&fit=crop',
    demo_url: 'https://taskflow.demo.example.com',
    github_url: 'https://github.com/alexcarter/taskflow',
    featured: 1,
    daysAgo: 16
  },
  {
    title: 'CloudSync File Manager',
    description: 'Secure cloud storage solution with end-to-end encryption, file versioning, team sharing, and intelligent search. Supports multiple cloud providers through unified API.',
    category: 'Web App',
    image_url: 'https://images.unsplash.com/photo-1544197150-b99a580bb7a8?w=600&h=400&fit=crop',
    demo_url: 'https://cloudsync.demo.example.com',
    github_url: 'https://github.com/alexcarter/cloudsync',
    featured: 0,
    daysAgo: 18
  },
  {
    title: 'StoryWeaver Blog Platform',
    description: 'Modern blogging platform with markdown support, SEO optimization, analytics dashboard, and built-in newsletter system. Features a beautiful glassmorphism design language.',
    category: 'Web App',
    image_url: 'https://images.unsplash.com/photo-1486312338219-ce68d2c6f44d?w=600&h=400&fit=crop',
    demo_url: 'https://storyweaver.demo.example.com',
    github_url: 'https://github.com/alexcarter/storyweaver',
    featured: 0,
    daysAgo: 20
  },
  {
    title: 'FitJourney Fitness Tracker',
    description: 'Comprehensive fitness tracking application with workout plans, nutrition logging, progress photos, and social features. Integrates with wearable devices via Bluetooth.',
    category: 'Mobile',
    image_url: 'https://images.unsplash.com/photo-1526698905402-e13b880ad864?w=600&h=400&fit=crop',
    demo_url: 'https://fitjourney.demo.example.com',
    github_url: 'https://github.com/alexcarter/fitjourney',
    featured: 0,
    daysAgo: 22
  },
  {
    title: 'LingoLearn Language App',
    description: 'Gamified language learning platform using spaced repetition and AI-powered conversation practice. Supports 30+ languages with speech recognition and cultural context lessons.',
    category: 'Mobile',
    image_url: 'https://images.unsplash.com/photo-1503676260728-1c00da094a0b?w=600&h=400&fit=crop',
    demo_url: 'https://lingolearn.demo.example.com',
    github_url: 'https://github.com/alexcarter/lingolearn',
    featured: 0,
    daysAgo: 24
  },
  {
    title: 'DevOps Pipeline Visualizer',
    description: 'Real-time CI/CD pipeline monitoring dashboard with interactive topology maps, deployment tracking, and automated rollback capabilities for microservices architectures.',
    category: 'Tool',
    image_url: 'https://images.unsplash.com/photo-1667372393119-3d4c48d07fc9?w=600&h=400&fit=crop',
    demo_url: 'https://devops-viz.demo.example.com',
    github_url: 'https://github.com/alexcarter/devops-visualizer',
    featured: 0,
    daysAgo: 25
  },
  {
    title: 'GreenLeaf E-Commerce',
    description: 'Sustainable products marketplace with carbon-neutral shipping calculator, eco-rating system, and community-driven product reviews. Built with Next.js and Stripe integration.',
    category: 'Web App',
    image_url: 'https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?w=600&h=400&fit=crop',
    demo_url: 'https://greenleaf.demo.example.com',
    github_url: 'https://github.com/alexcarter/greenleaf',
    featured: 0,
    daysAgo: 26
  },
  {
    title: 'MindMap Flow',
    description: 'Collaborative mind mapping and brainstorming tool with real-time multiplayer editing, templates library, and export to multiple formats including PDF and PowerPoint.',
    category: 'Productivity',
    image_url: 'https://images.unsplash.com/photo-1519389950473-47ba0277781c?w=600&h=400&fit=crop',
    demo_url: 'https://mindmapflow.demo.example.com',
    github_url: 'https://github.com/alexcarter/mindmapflow',
    featured: 0,
    daysAgo: 27
  },
  {
    title: 'ArtVault NFT Gallery',
    description: 'Digital art gallery and NFT showcase platform with 3D virtual exhibition spaces, artist profiles, and integrated marketplace for collectors and creators.',
    category: 'Web App',
    image_url: 'https://images.unsplash.com/photo-1633356122102-3fe601e05bd2?w=600&h=400&fit=crop',
    demo_url: 'https://artvault.demo.example.com',
    github_url: 'https://github.com/alexcarter/artvault',
    featured: 0,
    daysAgo: 28
  },
  {
    title: 'APIForge Builder',
    description: 'Visual API development tool that generates REST and GraphQL endpoints from database schemas. Includes automatic documentation, testing playground, and code generation.',
    category: 'Tool',
    image_url: 'https://images.unsplash.com/photo-1555066931-4365d14bab8c?w=600&h=400&fit=crop',
    demo_url: 'https://apiforge.demo.example.com',
    github_url: 'https://github.com/alexcarter/apiforge',
    featured: 0,
    daysAgo: 29
  }
];

const contactMessages = [
  {
    name: 'Sarah Chen',
    email: 'sarah.chen@techstartup.io',
    subject: 'Collaboration Opportunity',
    message: 'Hi Alex, I came across your portfolio and was impressed by your work on the analytics dashboard. Our startup is looking for a frontend developer for a 3-month contract. Would you be interested in discussing a potential collaboration?',
    read: 1,
    daysAgo: 1
  },
  {
    name: 'Marcus Johnson',
    email: 'm.johnson@designstudio.co',
    subject: 'Design System Inquiry',
    message: 'Hey! I love the PixelPerfect design system you built. We\'re currently building our internal component library and your approach to accessibility really resonates with us. Would you be open to sharing more about your design decisions?',
    read: 1,
    daysAgo: 3
  },
  {
    name: 'Elena Rodriguez',
    email: 'elena.r@freelance.dev',
    subject: 'CryptoVault Feature Request',
    message: 'Great work on CryptoVault! I\'ve been using it for my portfolio tracking. Have you considered adding DeFi protocol integration? I\'d love to see yield farming rewards automatically tracked alongside regular holdings.',
    read: 1,
    daysAgo: 4
  },
  {
    name: 'James O\'Brien',
    email: 'james.obrien@enterprise.com',
    subject: 'Enterprise License Question',
    message: 'We\'re evaluating DevOps Pipeline Visualizer for our team of 50 developers. Do you offer enterprise licensing with priority support and custom deployment options? Looking forward to hearing from you.',
    read: 0,
    daysAgo: 5
  },
  {
    name: 'Priya Patel',
    email: 'priya.patel@university.edu',
    subject: 'Research Project Collaboration',
    message: 'Hello Alex, I\'m a computer science researcher at MIT studying developer productivity tools. Your CodeMentor AI project aligns perfectly with our research. Would you be interested in collaborating on an academic paper?',
    read: 1,
    daysAgo: 7
  },
  {
    name: 'David Kim',
    email: 'david.kim@startup.vc',
    subject: 'Investment Interest',
    message: 'Hi, I\'m a partner at Horizon Ventures. We\'ve been tracking your projects and see significant potential in TaskFlow. Our team would love to schedule a call to discuss growth opportunities and potential investment.',
    read: 0,
    daysAgo: 9
  },
  {
    name: 'Amelia Thompson',
    email: 'amelia.t@agency.com',
    subject: 'Client Referral',
    message: 'Alex, I\'m a UX designer who frequently recommends developers to my clients. Your portfolio demonstrates excellent technical skills and design sensibility. Would you be open to accepting freelance referrals for web development projects?',
    read: 1,
    daysAgo: 11
  },
  {
    name: 'Carlos Mendez',
    email: 'carlos.mendez@devops.io',
    subject: 'Bug Report - CloudSync',
    message: 'Hi there, first of all, great work on CloudSync! I noticed a minor issue with file versioning when uploading files larger than 500MB. The progress indicator sometimes freezes. Happy to provide more details if helpful!',
    read: 0,
    daysAgo: 13
  },
  {
    name: 'Lisa Wang',
    email: 'lisa.wang@corporate.com',
    subject: 'Speaking Engagement Invitation',
    message: 'Dear Alex, we\'re organizing TechForward Conference 2024 and would be honored to have you speak about your experience building modern web applications with glassmorphism design. The event will be held in San Francisco this March.',
    read: 1,
    daysAgo: 15
  },
  {
    name: 'Ryan O\'Connor',
    email: 'ryan.o@opensource.dev',
    subject: 'Open Source Contribution',
    message: 'Hey! I\'ve been following your GitHub repos and would love to contribute to the APIForge project. I have experience with OpenAPI specifications and would like to add support for automatic schema validation. Let me know if you\'re open to PRs!',
    read: 0,
    daysAgo: 17
  },
  {
    name: 'Natalie Brooks',
    email: 'n.brooks@mediaco.com',
    subject: 'Portfolio Feature Request',
    message: 'Love your portfolio design! The glassmorphism effect is stunning. Quick question - have you considered adding a dark/light mode toggle? I think it would be a great addition for accessibility. Also, would you consider making it a template?',
    read: 1,
    daysAgo: 19
  },
  {
    name: 'Tom Harris',
    email: 'tom.harris@indie.dev',
    subject: 'Tech Stack Question',
    message: 'Hey Alex, really impressed with the performance of your web apps. What\'s your go-to stack for building real-time features like the ones in Nomad Social? I\'m building something similar and would love your insights on WebSocket vs Server-Sent Events.',
    read: 0,
    daysAgo: 21
  },
  {
    name: 'Sophie Laurent',
    email: 'sophie.l@parisdesign.fr',
    subject: 'Design Inspiration',
    message: 'Bonjour Alex! I\'m a UI/UX designer from Paris and your work has been a huge inspiration for my recent projects. The attention to detail in your animations and micro-interactions is remarkable. Keep up the amazing work!',
    read: 1,
    daysAgo: 23
  },
  {
    name: 'Michael Torres',
    email: 'm.torres@healthtech.com',
    subject: 'FitJourney Partnership',
    message: 'Hi Alex, we\'re developing a corporate wellness platform and are interested in integrating FitJourney\'s tracking capabilities. Would you be open to discussing a partnership or API access for enterprise clients?',
    read: 0,
    daysAgo: 25
  },
  {
    name: 'Anna Kowalski',
    email: 'anna.k@bookpublishing.com',
    subject: 'Book Chapter Contribution',
    message: 'Hello! I\'m editing a book on modern web development practices and would love to include a chapter about your approach to building progressive web apps. Your real-world examples would be invaluable for our readers. Would you be interested?',
    read: 1,
    daysAgo: 27
  },
  {
    name: 'Jordan Lee',
    email: 'jordan.lee@student.edu',
    subject: 'Mentorship Request',
    message: 'Hi Alex, I\'m a computer science student entering my senior year. Your journey from student to professional developer is exactly what I aspire to. Would you be willing to share some advice or potentially mentor me on my capstone project?',
    read: 0,
    daysAgo: 29
  }
];

// Insert all data in a transaction
const insertAll = db.transaction(() => {
  const insertProject = db.prepare(`
    INSERT INTO projects (title, description, category, image_url, demo_url, github_url, featured, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `);

  const insertMessage = db.prepare(`
    INSERT INTO contact_messages (name, email, subject, message, read, created_at)
    VALUES (?, ?, ?, ?, ?, ?)
  `);

  // Insert projects
  projects.forEach(project => {
    insertProject.run(
      project.title,
      project.description,
      project.category,
      project.image_url,
      project.demo_url,
      project.github_url,
      project.featured,
      randomDate(project.daysAgo)
    );
  });

  // Insert contact messages
  contactMessages.forEach(msg => {
    insertMessage.run(
      msg.name,
      msg.email,
      msg.subject,
      msg.message,
      msg.read,
      randomDate(msg.daysAgo)
    );
  });
});

// Execute the transaction
insertAll();

// Get final counts for summary
const finalProjectCount = db.prepare('SELECT COUNT(*) as count FROM projects').get().count;
const finalMessageCount = db.prepare('SELECT COUNT(*) as count FROM contact_messages').get().count;

// Close database connection
db.close();

// Output summary
console.log(`
✨ GlassFolio Database Seeded Successfully!
   
   Projects: ${finalProjectCount} records
     - Web App: ${projects.filter(p => p.category === 'Web App').length}
     - Tool: ${projects.filter(p => p.category === 'Tool').length}
     - Mobile: ${projects.filter(p => p.category === 'Mobile').length}
     - Productivity: ${projects.filter(p => p.category === 'Productivity').length}
     - Featured: ${projects.filter(p => p.featured === 1).length}
   
   Contact Messages: ${finalMessageCount} records
     - Read: ${contactMessages.filter(m => m.read === 1).length}
     - Unread: ${contactMessages.filter(m => m.read === 0).length}
   
   Database location: ./data/app.db
`);