const { Router } = require('express');
const validate = require('../../middlewares/validate.middleware');
const { authenticate, authorize } = require('../../middlewares/auth.middleware');
const {
  idParamSchema,
  createItemSchema,
  updateItemSchema,
  listItemsQuerySchema,
} = require('./catalog.validator');
const controller = require('./catalog.controller');

const router = Router();

// Catalog can be browsed by any authenticated user, but only admins can mutate it
router.get('/', authenticate, validate({ query: listItemsQuerySchema }), controller.listItems);
router.get('/:id', authenticate, validate({ params: idParamSchema }), controller.getItem);
router.post('/', authenticate, authorize('ADMIN'), validate({ body: createItemSchema }), controller.createItem);
router.put(
  '/:id',
  authenticate,
  authorize('ADMIN'),
  validate({ params: idParamSchema, body: updateItemSchema }),
  controller.updateItem
);
router.delete('/:id', authenticate, authorize('ADMIN'), validate({ params: idParamSchema }), controller.deleteItem);

module.exports = router;
