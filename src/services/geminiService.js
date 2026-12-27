import { PRODUCT_CATEGORIES, SELLER_DEMO_PRESETS, SELLER_DISTRICTS } from '../data/constants';
import { getLocalizedText } from '../utils/format';

const GEMINI_BASE_URL = 'https://generativelanguage.googleapis.com/v1beta/models';

const LISTING_RESPONSE_SCHEMA = {
  type: 'OBJECT',
  properties: {
    title_en: { type: 'STRING' },
    title_hi: { type: 'STRING' },
    title_dogri: { type: 'STRING' },
    description_en: { type: 'STRING' },
    description_hi: { type: 'STRING' },
    description_dogri: { type: 'STRING' },
    category: {
      type: 'STRING',
      enum: PRODUCT_CATEGORIES.map((c) => c.id),
    },
    suggestedPriceINR: { type: 'INTEGER' },
    district: {
      type: 'STRING',
      enum: SELLER_DISTRICTS.map((d) => d.id),
    },
    unit: { type: 'STRING' },
    isGITagged: { type: 'BOOLEAN' },
    tags: {
      type: 'ARRAY',
      items: { type: 'STRING' },
    },
    socialCaption: { type: 'STRING' },
  },
  required: [
    'title_en',
    'title_hi',
    'title_dogri',
    'description_en',
    'description_hi',
    'description_dogri',
    'category',
    'suggestedPriceINR',
    'district',
    'tags',
    'socialCaption',
  ],
};

const CONCIERGE_RESPONSE_SCHEMA = {
  type: 'OBJECT',
  properties: {
    reply: { type: 'STRING' },
    recommendedIds: {
      type: 'ARRAY',
      items: { type: 'STRING' },
    },
    reasons: {
      type: 'ARRAY',
      items: {
        type: 'OBJECT',
        properties: {
          productId: { type: 'STRING' },
          reason: { type: 'STRING' },
        },
        required: ['productId', 'reason'],
      },
    },
  },
  required: ['reply', 'recommendedIds', 'reasons'],
};

export function resolveApiKey(overrideKey) {
  const custom = (overrideKey || '').trim();
  if (custom) return { key: custom, source: 'settings' };
  const envKey = (import.meta.env.VITE_GEMINI_API_KEY || '').trim();
  if (envKey) return { key: envKey, source: 'env' };
  return { key: '', source: 'none' };
}

function parseJsonSafe(text) {
  if (!text) throw new Error('Empty response from Gemini.');
  const cleaned = text
    .trim()
    .replace(/^```json\s*/i, '')
    .replace(/^```\s*/i, '')
    .replace(/\s*```$/, '');
  return JSON.parse(cleaned);
}

async function callGemini({ apiKey, model, parts, responseSchema, systemInstruction }) {
  const endpoint = `${GEMINI_BASE_URL}/${encodeURIComponent(model || 'gemini-3.5-flash-lite')}:generateContent?key=${encodeURIComponent(apiKey)}`;

  // Avoid deprecated sampling params (temperature/top_p/top_k) per Gemini 3.5/3.6 guidance
  const payload = {
    contents: [{ role: 'user', parts }],
    generationConfig: {
      responseMimeType: 'application/json',
      responseSchema,
    },
  };

  if (systemInstruction) {
    payload.systemInstruction = {
      parts: [{ text: systemInstruction }],
    };
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 25000);

  try {
    const res = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
      signal: controller.signal,
    });

    if (!res.ok) {
      let detail = `HTTP ${res.status}`;
      try {
        const errJson = await res.json();
        detail = errJson?.error?.message || detail;
      } catch {
        // ignore JSON parse error on error body
      }
      throw new Error(detail);
    }

    const data = await res.json();
    const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text || '';
    return parseJsonSafe(rawText);
  } finally {
    clearTimeout(timeout);
  }
}

function normalizeListing(raw, fallbackDistrict = 'Jammu') {
  const validCategories = PRODUCT_CATEGORIES.map((c) => c.id);
  const validDistricts = SELLER_DISTRICTS.map((d) => d.id);
  return {
    title_en: raw.title_en || 'Handmade J&K Artisan Product',
    title_hi: raw.title_hi || raw.title_en || 'जम्मू-कश्मीर हस्तनिर्मित उत्पाद',
    title_dogri: raw.title_dogri || raw.title_hi || raw.title_en || 'जम्मू-कश्मीर देसी उत्पाद',
    description_en: raw.description_en || 'Authentic hyperlocal product sourced directly from Jammu & Kashmir.',
    description_hi: raw.description_hi || raw.description_en || 'जम्मू-कश्मीर से सीधे प्राप्त असली उत्पाद।',
    description_dogri: raw.description_dogri || raw.description_hi || raw.description_en || 'जम्मू-कश्मीर शा सिद्धा असली उत्पाद।',
    category: validCategories.includes(raw.category) ? raw.category : 'Handicrafts',
    suggestedPriceINR: Math.max(50, Math.round(Number(raw.suggestedPriceINR) || 499)),
    district: validDistricts.includes(raw.district) ? raw.district : fallbackDistrict,
    unit: raw.unit || '1 Unit',
    isGITagged: Boolean(raw.isGITagged),
    tags: Array.isArray(raw.tags) && raw.tags.length > 0 ? raw.tags.slice(0, 8) : ['jammu-kashmir', 'tawikart', 'local'],
    socialCaption:
      raw.socialCaption ||
      `${raw.title_en || 'Authentic J&K Craft'} — now on TawiKart! Direct from ${raw.district || fallbackDistrict}. #TawiKart #VocalForLocal #JammuKashmir`,
  };
}

function buildSmartVoiceFallback(transcript, defaultDistrict = 'Jammu') {
  const text = String(transcript || '').toLowerCase();
  const priceMatch = text.match(/(\d{2,5})\s*(?:rupay|rupee|rupees|rs|inr|रुपय|रुपए|रपे)?/i);
  const parsedPrice = priceMatch ? Math.max(50, Number(priceMatch[1])) : null;

  if (text.includes('rajma') || text.includes('राजमा')) {
    const base = { ...SELLER_DEMO_PRESETS[2].listing };
    if (parsedPrice) base.suggestedPriceINR = parsedPrice;
    return base;
  }
  if (text.includes('kaladi') || text.includes('कलाड़ी') || text.includes('cheese')) {
    const base = { ...SELLER_DEMO_PRESETS[0].listing };
    if (parsedPrice) base.suggestedPriceINR = parsedPrice;
    return base;
  }
  if (text.includes('basohli') || text.includes('painting') || text.includes('art') || text.includes('बसोहली')) {
    const base = { ...SELLER_DEMO_PRESETS[1].listing };
    if (parsedPrice) base.suggestedPriceINR = parsedPrice;
    return base;
  }

  // Generic intelligent keyword detection
  let district = defaultDistrict;
  for (const d of SELLER_DISTRICTS) {
    const token = d.id.split(' ')[0].toLowerCase();
    if (text.includes(token)) {
      district = d.id;
      break;
    }
  }

  let category = 'Local Food & Dairy';
  if (text.includes('honey') || text.includes('shahad') || text.includes('शहद') || text.includes('saffron') || text.includes('kesar') || text.includes('masala') || text.includes('spice') || text.includes('kahwa')) {
    category = 'Spices & Honey';
  } else if (text.includes('shawl') || text.includes('pashmina') || text.includes('stole') || text.includes('cotton') || text.includes('wool')) {
    category = 'Handloom';
  } else if (text.includes('walnut') || text.includes('akhrot') || text.includes('almond') || text.includes('badam') || text.includes('apricot') || text.includes('fig')) {
    category = 'Dry Fruits';
  } else if (text.includes('wood') || text.includes('comb') || text.includes('bowl') || text.includes('craft') || text.includes('carv')) {
    category = 'Handicrafts';
  }

  const cleanSnippet = transcript.trim().slice(0, 72) || `Authentic ${district} Specialty`;
  const price = parsedPrice || 450;
  return {
    title_en: `${district} Artisan Listing — ${cleanSnippet}`,
    title_hi: `${district} देसी उत्पाद — ${cleanSnippet}`,
    title_dogri: `${district} असली देसी उत्पाद — ${cleanSnippet}`,
    description_en: `Directly listed by a local seller in ${district}, Jammu & Kashmir. Described as: "${transcript.trim()}". Packed fresh for direct WhatsApp and UPI orders.`,
    description_hi: `${district}, जम्मू और कश्मीर के स्थानीय विक्रेता द्वारा सीधे सूचीबद्ध उत्पाद। विवरण: "${transcript.trim()}"।`,
    description_dogri: `${district}, जम्मू ते कश्मीर दे स्थानीय दुकानदार पासेआ सिद्धा पाया गेदा उत्पाद। विवरण: "${transcript.trim()}"।`,
    category,
    suggestedPriceINR: price,
    district,
    unit: text.includes('500') ? '500g' : text.includes('1 kilo') || text.includes('1kg') || text.includes('1 kg') ? '1kg' : '1 Pack',
    isGITagged: text.includes('gi') || ['Kathua (Basohli)', 'Bhaderwah', 'Pulwama', 'Ramban'].includes(district),
    tags: [district.toLowerCase().replace(/[^a-z]/g, ''), 'tawikart', 'jammu-kashmir', 'local'],
    socialCaption: `Direct from ${district}! ${cleanSnippet} at ₹${price}. Order now on TawiKart via WhatsApp or UPI. #TawiKart #JammuKashmir #VocalForLocal`,
  };
}

export async function generateListingFromImage({ base64, mimeType = 'image/jpeg', apiKey, model, forceDemoMode, hint = '', defaultDistrict = 'Jammu', presetId = '' }) {
  const resolved = resolveApiKey(apiKey);
  if (forceDemoMode || !resolved.key || !base64) {
    const matchedPreset = SELLER_DEMO_PRESETS.find((p) => p.id === presetId) || SELLER_DEMO_PRESETS[0];
    return {
      listing: normalizeListing(matchedPreset.listing, defaultDistrict),
      source: 'demo',
      fallbackReason: forceDemoMode ? 'Demo Mode enabled in Settings' : 'No Gemini API key configured',
    };
  }

  const prompt = [
    'You are an e-commerce catalog specialist for TawiKart, a hyperlocal Jammu & Kashmir marketplace.',
    'Analyze this product photo carefully and generate a compelling, authentic marketplace listing in THREE languages: English, Hindi (Devanagari), and Dogri (Devanagari script, spoken in Jammu).',
    `Pick the best matching category from: ${PRODUCT_CATEGORIES.map((c) => c.id).join(', ')}.`,
    `Pick the most plausible J&K origin district from: ${SELLER_DISTRICTS.map((d) => d.id).join(', ')} (default to ${defaultDistrict} if unclear).`,
    hint ? `Seller note/hint: "${hint}"` : '',
    'Price realistically in Indian Rupees (INR). Set isGITagged true only for iconic GI-tagged J&K items (Basohli painting, Pampore saffron, Kashmiri pashmina, Bhaderwah rajmash, Ramban sulai honey, Udhampur kaladi, Kashmiri walnut wood, Rajouri chikri wood, Kishtwar saffron/walnuts).',
    'socialCaption should be a punchy WhatsApp Status / Instagram caption with 3-5 relevant hashtags including #TawiKart.',
  ]
    .filter(Boolean)
    .join('\n');

  try {
    const raw = await callGemini({
      apiKey: resolved.key,
      model,
      parts: [
        { inlineData: { mimeType, data: base64 } },
        { text: prompt },
      ],
      responseSchema: LISTING_RESPONSE_SCHEMA,
      systemInstruction: 'Return only valid JSON matching the requested schema. Do not invent fake government certificate numbers.',
    });
    return {
      listing: normalizeListing(raw, defaultDistrict),
      source: 'live',
      fallbackReason: null,
    };
  } catch (err) {
    const matchedPreset = SELLER_DEMO_PRESETS.find((p) => p.id === presetId) || SELLER_DEMO_PRESETS[1];
    return {
      listing: normalizeListing(matchedPreset.listing, defaultDistrict),
      source: 'demo',
      fallbackReason: err?.message || 'Gemini request failed — switched to Demo Fallback',
    };
  }
}

export async function generateListingFromVoice({ transcript, apiKey, model, forceDemoMode, defaultDistrict = 'Jammu', presetId = '' }) {
  const cleanTranscript = (transcript || '').trim();
  const resolved = resolveApiKey(apiKey);
  if (forceDemoMode || !resolved.key || !cleanTranscript) {
    const matchedPreset = presetId ? SELLER_DEMO_PRESETS.find((p) => p.id === presetId) : null;
    const fallback = matchedPreset
      ? matchedPreset.listing
      : buildSmartVoiceFallback(cleanTranscript, defaultDistrict);
    return {
      listing: normalizeListing(fallback, defaultDistrict),
      source: 'demo',
      fallbackReason: forceDemoMode ? 'Demo Mode enabled in Settings' : 'No Gemini API key configured',
    };
  }

  const prompt = [
    'You are an AI listing assistant for TawiKart, helping a Jammu & Kashmir shopkeeper turn a spoken voice note into a complete multilingual product listing.',
    `Voice transcript: "${cleanTranscript}"`,
    'Generate accurate, appetizing/craft-rich copy in English, Hindi (Devanagari), and Dogri (Devanagari script).',
    'Extract exact price in INR if spoken, otherwise suggest a fair J&K market price.',
    `Choose category from: ${PRODUCT_CATEGORIES.map((c) => c.id).join(', ')}.`,
    `Choose district from: ${SELLER_DISTRICTS.map((d) => d.id).join(', ')} (default ${defaultDistrict}).`,
    'socialCaption should be ready for WhatsApp Status / Instagram with hashtags including #TawiKart.',
  ].join('\n');

  try {
    const raw = await callGemini({
      apiKey: resolved.key,
      model,
      parts: [{ text: prompt }],
      responseSchema: LISTING_RESPONSE_SCHEMA,
      systemInstruction: 'Return only valid JSON matching the schema.',
    });
    return {
      listing: normalizeListing(raw, defaultDistrict),
      source: 'live',
      fallbackReason: null,
    };
  } catch (err) {
    return {
      listing: normalizeListing(buildSmartVoiceFallback(cleanTranscript, defaultDistrict), defaultDistrict),
      source: 'demo',
      fallbackReason: err?.message || 'Gemini request failed — switched to Demo Fallback',
    };
  }
}

function localConciergeFallback(query, catalog, lang = 'en', orders = []) {
  const q = String(query || '').toLowerCase();

  // Order tracking detection (#TK-123456 or "track order")
  const orderIdMatch = q.match(/tk[- ]?(\d{4,6})/i);
  if (orderIdMatch || q.includes('track') || q.includes('order status') || q.includes('मेरा ऑर्डर') || q.includes('आर्डर')) {
    const matched = orderIdMatch
      ? orders.find((o) => o.orderId.toLowerCase().includes(orderIdMatch[1]))
      : orders[0];
    if (matched) {
      return {
        reply:
          lang === 'hi'
            ? `ऑर्डर #${matched.orderId} (${matched.customerName}) की वर्तमान स्थिति: **${matched.status.toUpperCase()}** • कुल ₹${Number(matched.totalINR).toLocaleString('en-IN')} (${matched.paymentMethod.toUpperCase()})।`
            : lang === 'dog'
            ? `आर्डर #${matched.orderId} (${matched.customerName}) दा हाल: **${matched.status.toUpperCase()}** • कुल ₹${Number(matched.totalINR).toLocaleString('en-IN')}।`
            : `Order #${matched.orderId} (${matched.customerName}) is currently **${matched.status.toUpperCase()}** • ₹${Number(matched.totalINR).toLocaleString('en-IN')} via ${matched.paymentMethod.toUpperCase()}.`,
        recommendedIds: [],
        reasons: [],
        orderMatched: matched.orderId,
        source: 'demo',
      };
    }
  }

  // TawiKart Originals / House brand lookup
  if (q.includes('original') || q.includes('house') || q.includes('amazon basic') || q.includes('tawikart basic') || q.includes('ओरिजिनल')) {
    const originals = catalog.filter((p) => p.isHouseBrand || p.sellerSlug === 'tawikart-originals').slice(0, 3);
    if (originals.length > 0) {
      return {
        reply:
          lang === 'hi'
            ? 'ये रहे TawiKart Originals (हमारे इन-हाउस गुणवत्ता-प्रमाणित उत्पाद, जैसे Amazon Basics):'
            : lang === 'dog'
            ? 'एह् न TawiKart Originals (साढ़े अपने ख़ास जांचे गेदे उत्पाद):'
            : 'Here are our top **TawiKart Originals** (our verified house collection, just like Amazon Basics):',
        recommendedIds: originals.map((p) => p.id),
        reasons: originals.map((p) => ({
          productId: p.id,
          reason: `TawiKart Originals • ${p.isGITagged ? 'GI-Tagged' : p.district} • ₹${p.priceINR.toLocaleString('en-IN')}`,
        })),
        source: 'demo',
      };
    }
  }

  const underMatch = q.match(/(?:under|below|less than|within|upto|up to|अंदर|नीचे|<|<=)\s*₹?\s*([\d,]+)/i);
  const maxPrice = underMatch ? Number(underMatch[1].replace(/,/g, '')) : null;

  const keywords = q
    .replace(/[^\p{L}\p{N}\s]/gu, ' ')
    .split(/\s+/)
    .filter((w) => w.length >= 3 && !['under', 'best', 'from', 'with', 'for', 'and', 'the', 'show', 'give', 'want', 'gift', 'gifts', 'tawikart'].includes(w));

  const wantsJammu = q.includes('jammu') || q.includes('dogri') || q.includes('जम्मू') || q.includes('डोगरी');
  const wantsGI = q.includes('gi') || q.includes('जीआई') || q.includes('certified') || q.includes('authentic') || q.includes('असली');
  const wantsDryFruits = q.includes('dry') || q.includes('winter') || q.includes('walnut') || q.includes('almond') || q.includes('मेवे') || q.includes('सर्दियों');
  const wantsFood = q.includes('food') || q.includes('honey') || q.includes('spice') || q.includes('saffron') || q.includes('kaladi') || q.includes('rajma') || q.includes('rice') || q.includes('शहद') || q.includes('केसर');
  const wantsCraft = q.includes('craft') || q.includes('handicraft') || q.includes('art') || q.includes('decor') || q.includes('shawl') || q.includes('carpet') || q.includes('papier') || q.includes('शिल्प');

  const jammuDistricts = new Set(['Jammu', 'Udhampur', 'Kathua (Basohli)', 'Bhaderwah', 'Ramban', 'Rajouri', 'Kishtwar']);

  const scored = catalog
    .filter((p) => (maxPrice ? p.priceINR <= maxPrice : true))
    .map((p) => {
      let score = p.rating * 2 + (p.isGITagged ? 2 : 0) + (p.isPopular ? 2 : 0);
      const haystack = [
        p.title.en,
        p.title.hi,
        p.title.dog,
        p.description.en,
        p.district,
        p.category,
        p.sellerName,
        ...(p.tags || []),
      ]
        .join(' ')
        .toLowerCase();

      keywords.forEach((kw) => {
        if (haystack.includes(kw)) score += 6;
      });
      if (wantsJammu && jammuDistricts.has(p.district)) score += 5;
      if (wantsGI && p.isGITagged) score += 5;
      if (wantsDryFruits && p.category === 'Dry Fruits') score += 9;
      if (wantsFood && (p.category === 'Spices & Honey' || p.category === 'Local Food & Dairy')) score += 6;
      if (wantsCraft && (p.category === 'Handicrafts' || p.category === 'Handloom')) score += 8;
      if (q.includes('gift') || q.includes('उपहार') || q.includes('तौह्फे')) {
        if (['Handicrafts', 'Spices & Honey', 'Handloom', 'Dry Fruits'].includes(p.category)) score += 4;
      }

      return { product: p, score };
    })
    .sort((a, b) => b.score - a.score);

  const picks = (scored.length > 0 ? scored : catalog.map((p) => ({ product: p, score: 0 }))).slice(0, 3);
  const priceNote = maxPrice ? ` under ₹${maxPrice.toLocaleString('en-IN')}` : '';

  const replyMap = {
    en: `Here are ${picks.length} authentic J&K picks${priceNote} selected from our live TawiKart catalog:`,
    hi: `हमारे लाइव TawiKart कैटलॉग से${maxPrice ? ` ₹${maxPrice.toLocaleString('en-IN')} के अंदर` : ''} ${picks.length} बेहतरीन जम्मू-कश्मीर विकल्प:`,
    dog: `साढ़े लाइव TawiKart बाज़ार शा${maxPrice ? ` ₹${maxPrice.toLocaleString('en-IN')} दे अंदर` : ''} ${picks.length} बधिया जम्मू-कश्मीर चीज़ां:`,
  };

  return {
    reply: replyMap[lang] || replyMap.en,
    recommendedIds: picks.map((x) => x.product.id),
    reasons: picks.map((x) => ({
      productId: x.product.id,
      reason:
        lang === 'hi'
          ? `${x.product.sellerName} • ${x.product.district} • ₹${x.product.priceINR.toLocaleString('en-IN')}`
          : lang === 'dog'
          ? `${x.product.sellerName} • ${x.product.district} • ₹${x.product.priceINR.toLocaleString('en-IN')}`
          : `${x.product.sellerName} • ${x.product.isGITagged ? 'GI-Tagged' : x.product.district} • ${x.product.rating}★`,
    })),
    source: 'demo',
  };
}

export async function recommendProducts({ query, catalog, orders = [], apiKey, model, forceDemoMode, lang = 'en' }) {
  const resolved = resolveApiKey(apiKey);
  if (forceDemoMode || !resolved.key) {
    return {
      ...localConciergeFallback(query, catalog, lang, orders),
      fallbackReason: forceDemoMode ? 'Demo Mode enabled in Settings' : 'No Gemini API key configured',
    };
  }

  const compactCatalog = catalog.map((p) => ({
    id: p.id,
    title: getLocalizedText(p.title, 'en'),
    sellerName: p.sellerName,
    isHouseBrand: Boolean(p.isHouseBrand),
    category: p.category,
    district: p.district,
    priceINR: p.priceINR,
    rating: p.rating,
    isGITagged: p.isGITagged,
    tags: p.tags,
  }));

  const compactOrders = orders.slice(0, 12).map((o) => ({
    orderId: o.orderId,
    status: o.status,
    totalINR: o.totalINR,
    paymentMethod: o.paymentMethod,
  }));

  const targetLang = lang === 'hi' ? 'Hindi (Devanagari)' : lang === 'dog' ? 'Dogri (Devanagari script)' : 'English';

  const prompt = [
    `Customer message: "${query}"`,
    `Respond warmly in ${targetLang}.`,
    'You are TawiKart Customer AI Chatbot. You can answer order tracking queries from Orders JSON, recommend TawiKart Originals (Amazon Basics–style house brand), compare J&K crafts/foods, and return 2 to 3 BEST matching product IDs strictly from Catalog JSON (or empty array if purely an order lookup). Respect price limits carefully.',
    `Catalog JSON:\n${JSON.stringify(compactCatalog)}`,
    `Recent Orders JSON:\n${JSON.stringify(compactOrders)}`,
  ].join('\n\n');

  try {
    const raw = await callGemini({
      apiKey: resolved.key,
      model,
      parts: [{ text: prompt }],
      responseSchema: CONCIERGE_RESPONSE_SCHEMA,
      systemInstruction: 'You are TawiKart Customer AI Chatbot for Jammu & Kashmir artisans. Only use product IDs present in Catalog JSON.',
    });
    const validIds = new Set(catalog.map((p) => p.id));
    const filteredIds = (raw.recommendedIds || []).filter((id) => validIds.has(id)).slice(0, 3);
    return {
      reply: raw.reply || 'Here are my top picks from TawiKart:',
      recommendedIds: filteredIds,
      reasons: (raw.reasons || []).filter((r) => validIds.has(r.productId)),
      source: 'live',
      fallbackReason: null,
    };
  } catch (err) {
    return {
      ...localConciergeFallback(query, catalog, lang, orders),
      fallbackReason: err?.message || 'Gemini unavailable — used local smart match',
    };
  }
}
