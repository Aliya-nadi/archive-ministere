const express = require('express');
const path = require('path');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');

const authRoutes = require('./routes/authRoutes');
const documentRoutes = require('./routes/documentRoutes');
const workflowRoutes = require('./routes/workflowRoutes');
const userRoutes = require('./routes/userRoutes');
const auditRoutes = require('./routes/auditRoutes');
const searchRoutes = require('./routes/searchRoutes');
const errorHandler = require('./middleware/errorHandler');

const app = express();
const PORT = process.env.PORT || 3000;

// Security Middlewares
app.use(helmet({
  contentSecurityPolicy: false // Allow inline scripts & Tailwind CDN in demo
}));
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Rate Limiter
const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 500,
  message: { error: 'Nombre de requêtes excessif, veuillez réessayer ultérieurement.' }
});
app.use('/api/', apiLimiter);

// Serve uploads directory
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Serve frontend static files
app.use(express.static(path.join(__dirname, '../frontend')));

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/documents', documentRoutes);
app.use('/api/workflow', workflowRoutes);
app.use('/api/users', userRoutes);
app.use('/api/audit', auditRoutes);
app.use('/api/search', searchRoutes);

// Fallback to login.html or dashboard.html for SPA/Direct nav
app.get('*', (req, res) => {
  if (req.path.startsWith('/api')) {
    return res.status(404).json({ error: 'Endpoint API non trouvé' });
  }
  res.sendFile(path.join(__dirname, '../frontend/pages/login.html'));
});

// Central Error Handler
app.use(errorHandler);

app.listen(PORT, () => {
  console.log(`=======================================================`);
  console.log(`  GED MINISTÉRIELLE - PLATFORME ET ARCHIVES SOUVERAINES`);
  console.log(`  Serveur prêt sur: http://localhost:${PORT}`);
  console.log(`  Tableau de bord : http://localhost:${PORT}/pages/dashboard.html`);
  console.log(`=======================================================`);
});
