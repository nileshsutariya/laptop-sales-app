const { Router } = require('express');
const validate = require('../../middlewares/validate.middleware');
const { authenticate } = require('../../middlewares/auth.middleware');
const { chatSchema } = require('./genai.validator');
const controller = require('./genai.controller');

const router = Router();

router.post('/chat', authenticate, validate({ body: chatSchema }), controller.chat);

module.exports = router;
