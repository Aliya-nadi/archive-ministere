const express = require('express');
const router = express.Router();
const WorkflowController = require('../controllers/workflowController');
const { authMiddleware } = require('../middleware/authMiddleware');
const { requireRoles } = require('../middleware/rbacMiddleware');

router.get('/', authMiddleware, WorkflowController.getWorkflows);
router.get('/document/:documentId', authMiddleware, WorkflowController.getWorkflowByDocument);
router.post('/validate', authMiddleware, requireRoles('Agent', 'Archiviste', 'Administrateur'), WorkflowController.validateStep);

module.exports = router;
