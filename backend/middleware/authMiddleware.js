const jwt = require('jsonwebtoken');
const { memoryStore } = require('../models/dataStore');

const JWT_SECRET = process.env.JWT_SECRET || 'ministere_ged_super_secret_key_2026';

function authMiddleware(req, res, next) {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    // Default to guest/demo user if no token sent (for seamless front-end demo interaction)
    req.user = memoryStore.users[0]; // Jean Dupont (Agent)
    return next();
  }

  const token = authHeader.split(' ')[1];
  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    const user = memoryStore.users.find(u => u.id === decoded.id || u.matricule === decoded.matricule);
    if (!user) {
      return res.status(401).json({ error: 'Utilisateur non trouvé ou compte désactivé' });
    }
    req.user = user;
    next();
  } catch (err) {
    return res.status(401).json({ error: 'Jeton de session invalide ou expiré' });
  }
}

module.exports = { authMiddleware, JWT_SECRET };
