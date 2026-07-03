const { Router } = require('express');
const validate = require('../../middlewares/validate.middleware');
const { authenticate, authorize } = require('../../middlewares/auth.middleware');
const {
  idParamSchema,
  createUserSchema,
  updateUserSchema,
  listUsersQuerySchema,
} = require('./users.validator');
const controller = require('./users.controller');

const router = Router();

// All user-management routes are admin-only
router.use(authenticate, authorize('ADMIN'));

router.get('/', validate({ query: listUsersQuerySchema }), controller.listUsers);
router.get('/:id', validate({ params: idParamSchema }), controller.getUser);
router.post('/', validate({ body: createUserSchema }), controller.createUser);
router.put('/:id', validate({ params: idParamSchema, body: updateUserSchema }), controller.updateUser);
router.delete('/:id', validate({ params: idParamSchema }), controller.deleteUser);

module.exports = router;
