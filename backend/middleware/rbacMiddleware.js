function requireRoles(...allowedRoles) {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ error: 'Authentification requise' });
    }

    if (allowedRoles.includes(req.user.role)) {
      return next();
    }

    return res.status(403).json({ 
      error: `Accès refusé. Privilège requis: [${allowedRoles.join(', ')}]. Votre rôle actuel: ${req.user.role}` 
    });
  };
}

module.exports = { requireRoles };
