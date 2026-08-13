const express = require('express');
const router = express.Router();
const DocumentController = require('../controllers/documentController');
const { authMiddleware } = require('../middleware/authMiddleware');
const { requireRoles } = require('../middleware/rbacMiddleware');
const upload = require('../middleware/uploadMiddleware');

router.get('/', authMiddleware, DocumentController.getDocuments);
router.get('/expiring', authMiddleware, DocumentController.getExpiring);
router.get('/:id', authMiddleware, DocumentController.getDocumentById);

router.post('/', authMiddleware, upload.single('file'), DocumentController.createDocument);
router.put('/:id/version', authMiddleware, upload.single('file'), DocumentController.updateVersion);

router.delete('/:id', authMiddleware, requireRoles('Archiviste', 'Administrateur'), DocumentController.deleteDocument);

module.exports = router;
