const express = require('express');
const router = express.Router();
const UserController = require('../controllers/userController');
const { authMiddleware } = require('../middleware/authMiddleware');
const { requireRoles } = require('../middleware/rbacMiddleware');

router.get('/', authMiddleware, UserController.getUsers);
router.post('/', authMiddleware, requireRoles('Administrateur'), UserController.createUser);
router.put('/:id', authMiddleware, requireRoles('Administrateur'), UserController.updateUser);

module.exports = router;
