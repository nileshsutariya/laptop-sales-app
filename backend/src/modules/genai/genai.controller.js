const asyncHandler = require('../../utils/asyncHandler');
const { getLaptopRecommendation } = require('./genai.service');

const chat = asyncHandler(async (req, res) => {
  const { message, history } = req.body;
  const result = await getLaptopRecommendation({ message, history });
  res.json({ success: true, data: result });
});

module.exports = { chat };
