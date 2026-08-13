const { memoryStore } = require('../models/dataStore');
const AuditService = require('../services/auditService');

class UserController {
  static getUsers(req, res) {
    return res.json({ users: memoryStore.users });
  }

  static createUser(req, res) {
    const { matricule, full_name, email, service, role } = req.body;

    if (!matricule || !full_name || !email || !role) {
      return res.status(400).json({ error: 'Champs obligatoires: matricule, nom complet, email, rôle' });
    }

    const existing = memoryStore.users.find(u => u.matricule === matricule || u.email === email);
    if (existing) {
      return res.status(409).json({ error: 'Un utilisateur avec ce matricule ou email existe déjà' });
    }

    const roleIdMap = { 'Agent': 1, 'Archiviste': 2, 'Administrateur': 3 };

    const newUser = {
      id: `usr-${Date.now()}`,
      matricule: matricule.trim(),
      full_name: full_name.trim(),
      email: email.trim(),
      role,
      role_id: roleIdMap[role] || 1,
      service: service ? service.trim() : 'Direction Générale',
      status: 'ACTIVE',
      created_at: new Date().toISOString(),
      last_login: null
    };

    memoryStore.users.push(newUser);

    AuditService.logAction(req.user, 'CREATION_UTILISATEUR', null, `- (${newUser.matricule})`, req.ip);

    return res.status(201).json({ message: 'Utilisateur créé avec succès', user: newUser });
  }

  static updateUser(req, res) {
    const { id } = req.params;
    const { full_name, email, service, role, status } = req.body;

    const user = memoryStore.users.find(u => u.id === id || u.matricule === id);
    if (!user) {
      return res.status(404).json({ error: 'Utilisateur non trouvé' });
    }

    if (full_name) user.full_name = full_name;
    if (email) user.email = email;
    if (service) user.service = service;
    if (role) {
      user.role = role;
      user.role_id = { 'Agent': 1, 'Archiviste': 2, 'Administrateur': 3 }[role] || 1;
    }
    if (status) user.status = status;

    AuditService.logAction(req.user, 'MODIFICATION_UTILISATEUR', null, `- (${user.matricule})`, req.ip);

    return res.json({ message: 'Compte utilisateur mis à jour', user });
  }
}

module.exports = UserController;
