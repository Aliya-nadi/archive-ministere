const jwt = require('jsonwebtoken');
const { memoryStore } = require('../models/dataStore');
const AuditService = require('../services/auditService');
const { JWT_SECRET } = require('../middleware/authMiddleware');

class AuthController {
  static login(req, res) {
    const { matricule, password, role } = req.body;

    if (!matricule || !password) {
      return res.status(400).json({ error: 'Le matricule et le mot de passe sont obligatoires' });
    }

    // Find user by matricule or email
    const user = memoryStore.users.find(
      u => u.matricule.toLowerCase() === matricule.trim().toLowerCase() || u.email.toLowerCase() === matricule.trim().toLowerCase()
    );

    if (!user) {
      return res.status(401).json({ error: 'Matricule ou identifiant inconnu' });
    }

    // Role check if provided
    if (role && user.role !== role) {
      return res.status(403).json({ error: `Ce compte possède le rôle [${user.role}] mais vous essayez de vous connecter en tant que [${role}]` });
    }

    // Update last login
    user.last_login = new Date().toISOString();

    // Audit log
    AuditService.logAction(user, 'CONNEXION', null, '-', req.ip || '127.0.0.1');

    // Sign JWT
    const token = jwt.sign(
      { id: user.id, matricule: user.matricule, role: user.role, name: user.full_name, service: user.service },
      JWT_SECRET,
      { expiresIn: '8h' }
    );

    return res.json({
      message: 'Connexion réussie',
      token,
      user: {
        id: user.id,
        matricule: user.matricule,
        full_name: user.full_name,
        email: user.email,
        role: user.role,
        service: user.service
      }
    });
  }

  static getProfile(req, res) {
    return res.json({ user: req.user });
  }
}

module.exports = AuthController;
