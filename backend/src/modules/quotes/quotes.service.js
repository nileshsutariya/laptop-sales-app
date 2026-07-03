const prisma = require('../../config/db');
const ApiError = require('../../utils/ApiError');

async function generateQuoteNumber() {
  const count = await prisma.quote.count();
  const year = new Date().getFullYear();
  return `Q-${year}-${String(count + 1).padStart(5, '0')}`;
}

async function buildItemsWithPricing(items) {
  const catalogItemIds = items.map((i) => i.catalogItemId);
  const catalogItems = await prisma.catalogItem.findMany({ where: { id: { in: catalogItemIds } } });

  if (catalogItems.length !== new Set(catalogItemIds).size) {
    throw new ApiError(400, 'One or more catalog items do not exist');
  }

  const priceMap = new Map(catalogItems.map((c) => [c.id, Number(c.price)]));

  const itemsData = items.map((i) => ({
    catalogItemId: i.catalogItemId,
    quantity: i.quantity,
    unitPrice: priceMap.get(i.catalogItemId),
  }));

  const totalAmount = itemsData.reduce((sum, i) => sum + i.unitPrice * i.quantity, 0);

  return { itemsData, totalAmount };
}

const quoteInclude = {
  contact: true,
  user: { select: { id: true, firstName: true, lastName: true, email: true } },
  items: { include: { catalogItem: true } },
};

module.exports = { generateQuoteNumber, buildItemsWithPricing, quoteInclude };
