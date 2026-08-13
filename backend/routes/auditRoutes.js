const express = require('express');
const router = express.Router();
const AuditController = require('../controllers/auditController');
const { authMiddleware } = require('../middleware/authMiddleware');
const { requireRoles } = require('../middleware/rbacMiddleware');

router.get('/', authMiddleware, AuditController.getLogs);
router.get('/verify', authMiddleware, requireRoles('Administrateur', 'Archiviste'), AuditController.verifyChainIntegrity);

module.exports = router;
