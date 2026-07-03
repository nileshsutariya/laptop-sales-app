const prisma = require('../../config/db');
const { GoogleGenerativeAI } = require("@google/generative-ai");

/**
 * Recommends laptops from the live catalog based on a free-text description
 * of the user's needs (e.g. "gaming laptop under 2000 with good graphics").
 * Uses OpenAI if OPENAI_API_KEY is configured, otherwise falls back to a
 * deterministic rule-based matcher so the feature works out of the box.
 */
async function getLaptopRecommendation({ message, history }) {
  const catalog = await prisma.catalogItem.findMany({ orderBy: { price: 'asc' } });

  // if (process.env.OPENAI_API_KEY) {
  //   return recommendWithOpenAI({ message, history, catalog });
  // }

  //gemini api key check
   if (process.env.GEMINI_API_KEY) {
    return recommendWithGemini({ message, history, catalog });
  }

  return recommendWithRules({ message, catalog });
}

async function recommendWithOpenAI({ message, history, catalog }) {
  const OpenAI = require('openai');
  const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

  const catalogSummary = catalog
    .map((c) => `- ${c.name} (id: ${c.id}, $${c.price}, rating ${c.rating}): ${c.description || ''}`)
    .join('\n');

  const systemPrompt = `You are a helpful laptop sales assistant. Recommend the best matching laptop(s) ONLY from the catalog below based on the customer's needs (budget, use case such as gaming/business/student, performance, portability). Be concise, friendly, and mention price and why it fits. If nothing fits well, say so honestly.\n\nCatalog:\n${catalogSummary}`;

  const messages = [
    { role: 'system', content: systemPrompt },
    ...history.map((h) => ({ role: h.role, content: h.content })),
    { role: 'user', content: message },
  ];

  const completion = await client.chat.completions.create({
    model: 'gpt-4o-mini',
    messages,
    temperature: 0.5,
    max_tokens: 400,
  });

  const reply = completion.choices?.[0]?.message?.content || 'Sorry, I could not generate a recommendation right now.';
  return { reply, source: 'openai' };
}

//gemini api key check
async function recommendWithGemini({ message, history, catalog }) {
  const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

  const model = genAI.getGenerativeModel({
    model: "gemini-2.5-flash",
  });

  const catalogSummary = catalog
    .map(
      (c) =>
        `- ${c.name} (Price: $${c.price}, Rating: ${c.rating}) ${c.description || ""}`
    )
    .join("\n");

  const prompt = `
You are a laptop recommendation assistant.

Recommend laptops ONLY from the catalog below.

Catalog:
${catalogSummary}

Conversation:
${history.map((h) => `${h.role}: ${h.content}`).join("\n")}

User:
${message}
`;

  const result = await model.generateContent(prompt);

  return {
    reply: result.response.text(),
    source: "gemini",
  };
}


function recommendWithRules({ message, catalog }) {
  const text = message.toLowerCase();

  // Extract a budget if mentioned (e.g. "under 1500", "$1200", "budget of 900")
  const priceMatch = text.match(/(\d{3,5})/);
  const budget = priceMatch ? Number(priceMatch[1]) : null;

  const wantsGaming = /game|gaming|fps|graphics/.test(text);
  const wantsBusiness = /business|office|work|productivity/.test(text);
  const wantsStudent = /student|school|budget|cheap|affordable/.test(text);
  const wantsCreator = /video|editing|design|creator|render|4k/.test(text);
  const wantsPortable = /light|portable|thin|travel/.test(text);

  let candidates = catalog;
  if (budget) candidates = candidates.filter((c) => Number(c.price) <= budget);
  if (candidates.length === 0) candidates = catalog; // fall back to full catalog if nothing fits budget

  const score = (item) => {
    const name = `${item.name} ${item.description || ''}`.toLowerCase();
    let s = item.rating; // baseline: prefer higher rated
    if (wantsGaming && /game|rtx|gaming/.test(name)) s += 3;
    if (wantsBusiness && /business|biz|pro/.test(name)) s += 3;
    if (wantsStudent && Number(item.price) < 700) s += 3;
    if (wantsCreator && /creator|studio|4k/.test(name)) s += 3;
    if (wantsPortable && /light|ultra|thin|13/.test(name)) s += 2;
    return s;
  };

  const ranked = [...candidates].sort((a, b) => score(b) - score(a)).slice(0, 3);

  const lines = ranked.map(
    (c) => `• **${c.name}** — $${Number(c.price).toFixed(2)}, rating ${c.rating}/5. ${c.description || ''}`
  );

  const intro = budget
    ? `Based on your budget of around $${budget} and requirements, here are my top picks:`
    : `Based on what you're looking for, here are my top picks:`;

  const reply = ranked.length ? `${intro}\n\n${lines.join('\n')}` : "I couldn't find a matching laptop in our current catalog. Try adjusting your budget or requirements.";

  return { reply, source: 'rule-based', recommendations: ranked };
}

module.exports = { getLaptopRecommendation };
