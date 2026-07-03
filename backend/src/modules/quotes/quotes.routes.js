const { Router } = require('express');
const validate = require('../../middlewares/validate.middleware');
const { authenticate } = require('../../middlewares/auth.middleware');
const {
  idParamSchema,
  createQuoteSchema,
  updateQuoteSchema,
  listQuotesQuerySchema,
} = require('./quotes.validator');
const controller = require('./quotes.controller');

const router = Router();

router.use(authenticate);

router.get('/', validate({ query: listQuotesQuerySchema }), controller.listQuotes);
router.get('/:id', validate({ params: idParamSchema }), controller.getQuote);
router.post('/', validate({ body: createQuoteSchema }), controller.createQuote);
router.put('/:id', validate({ params: idParamSchema, body: updateQuoteSchema }), controller.updateQuote);
router.delete('/:id', validate({ params: idParamSchema }), controller.deleteQuote);

module.exports = router;
