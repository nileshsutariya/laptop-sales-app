const { Router } = require('express');
const validate = require('../../middlewares/validate.middleware');
const { authenticate, authorize } = require('../../middlewares/auth.middleware');
const {
  idParamSchema,
  createContactSchema,
  updateContactSchema,
  listContactsQuerySchema,
} = require('./contacts.validator');
const controller = require('./contacts.controller');

const router = Router();

router.use(authenticate); // any authenticated user (ADMIN or USER) can manage contacts

router.get('/', validate({ query: listContactsQuerySchema }), controller.listContacts);
router.get('/:id', validate({ params: idParamSchema }), controller.getContact);
router.post('/', validate({ body: createContactSchema }), controller.createContact);
router.put('/:id', validate({ params: idParamSchema, body: updateContactSchema }), controller.updateContact);
router.delete('/:id', authorize('ADMIN', 'USER'), validate({ params: idParamSchema }), controller.deleteContact);

module.exports = router;
