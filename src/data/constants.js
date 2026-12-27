export const DISTRICTS = [
  { id: 'All Districts', label: { en: 'All Districts', hi: 'सभी ज़िले', dog: 'सारे ज़िले' } },
  { id: 'Jammu', label: { en: 'Jammu', hi: 'जम्मू', dog: 'जम्मू' } },
  { id: 'Udhampur', label: { en: 'Udhampur', hi: 'उधमपुर', dog: 'उधमपुर' } },
  { id: 'Kathua (Basohli)', label: { en: 'Kathua (Basohli)', hi: 'कठुआ (बसोहली)', dog: 'कठुआ (बसोहली)' } },
  { id: 'Bhaderwah', label: { en: 'Bhaderwah', hi: 'भद्रवाह', dog: 'भद्रवाह' } },
  { id: 'Ramban', label: { en: 'Ramban', hi: 'रामबन', dog: 'रामबन' } },
  { id: 'Rajouri', label: { en: 'Rajouri', hi: 'राजौरी', dog: 'राजौरी' } },
  { id: 'Srinagar', label: { en: 'Srinagar', hi: 'श्रीनगर', dog: 'श्रीनगर' } },
  { id: 'Pulwama', label: { en: 'Pulwama', hi: 'पुलवामा', dog: 'पुलवामा' } },
  { id: 'Kishtwar', label: { en: 'Kishtwar', hi: 'किश्तवाड़', dog: 'किश्तवाड़' } },
];

export const SELLER_DISTRICTS = DISTRICTS.filter((d) => d.id !== 'All Districts');

export const CATEGORIES = [
  { id: 'All', label: { en: 'All', hi: 'सभी', dog: 'सारे' } },
  { id: 'Handicrafts', label: { en: 'Handicrafts', hi: 'हस्तशिल्प', dog: 'हत्थ-शिल्प' } },
  { id: 'Spices & Honey', label: { en: 'Spices & Honey', hi: 'मसाले और शहद', dog: 'मसाले ते शैह्द' } },
  { id: 'Local Food & Dairy', label: { en: 'Local Food & Dairy', hi: 'स्थानीय भोजन और डेयरी', dog: 'देसी खाना ते डेयरी' } },
  { id: 'Handloom', label: { en: 'Handloom', hi: 'हथकरघा', dog: 'खड्डी कपड़ा' } },
  { id: 'Dry Fruits', label: { en: 'Dry Fruits', hi: 'सूखे मेवे', dog: 'सुक्के मेवे' } },
];

export const PRODUCT_CATEGORIES = CATEGORIES.filter((c) => c.id !== 'All');

export const LANGUAGES = [
  { code: 'en', label: 'English', short: 'EN' },
  { code: 'hi', label: 'हिंदी', short: 'हि' },
  { code: 'dog', label: 'डोगरी', short: 'डो' },
];

export const GEMINI_MODELS = [
  {
    id: 'gemini-3.5-flash-lite',
    label: 'Gemini 3.5 Flash-Lite (Recommended)',
    note: 'Official replacement for deprecated gemini-2.5-flash — fast structured JSON.',
  },
  {
    id: 'gemini-3.6-flash',
    label: 'Gemini 3.6 Flash',
    note: 'Strongest multimodal vision & spatial reasoning for listing photos.',
  },
  {
    id: 'gemini-2.5-flash',
    label: 'Gemini 2.5 Flash (Legacy Alias)',
    note: 'Deprecated — automatically routed server-side to gemini-3.5-flash-lite.',
  },
];

export const DEFAULT_SETTINGS = {
  apiKey: '',
  model: import.meta.env.VITE_GEMINI_MODEL || 'gemini-3.5-flash-lite',
  forceDemoMode: false,
  marketplaceWhatsApp: '919999999999',
  upiVpa: 'tawikart@upi',
  upiPayeeName: 'TawiKart J&K Marketplace',
  razorpayKeyId: '',
};

export const DEFAULT_SELLER_PROFILE = {
  shopName: 'Tawi Heritage Artisans',
  whatsappNumber: '919999999999',
  district: 'Jammu',
};

export const SELLER_DEMO_PRESETS = [
  {
    id: 'preset-kaladi',
    label: {
      en: 'Udhampur Kaladi Photo',
      hi: 'उधमपुर कलाड़ी फ़ोटो',
      dog: 'उधमपुर कलाड़ी फ़ोटो',
    },
    imageUrl: '/images/udhampur-kaladi.jpg',
    voiceSample: 'Yeh Udhampur ki taazi haath se bani desi kaladi hai, 500 gram 320 rupay ki',
    listing: {
      title_en: 'Fresh Udhampur Desi Cow-Milk Kaladi – 500g',
      title_hi: 'ताज़ी उधमपुर देसी गाय के दूध की कलाड़ी – 500 ग्राम',
      title_dogri: 'ताज़ी उधमपुर देसी कलाड़ी – 500 ग्राम',
      description_en:
        'Small-batch traditional Dogri stretched-milk cheese crafted in the Ramnagar hills of Udhampur. Crisp golden exterior when pan-seared in its own ghee with a rich, chewy center. Vacuum-packed chilled for safe delivery.',
      description_hi:
        'उधमपुर की रामनगर पहाड़ियों में देसी गाय के दूध से पारंपरिक डोगरी विधि से तैयार की गई ताज़ी कलाड़ी। तवे पर अपने ही घी में सुनहरी सेकने पर बाहर से कुरकुरी और अंदर से नरम स्वाद देती है।',
      description_dogri:
        'उधमपुर दी रामनगर पहाड़ियें च देसी गऊ दे दुद्ध शा पारंपरिक डोगरी तरीके कन्नै बनाई गेदी ताज़ी कलाड़ी। तवे उप्पर सेकने कन्नै बाहरा क्रिस्पी ते अंदरों नरम स्वाद दिंदी ऐ।',
      category: 'Local Food & Dairy',
      suggestedPriceINR: 320,
      district: 'Udhampur',
      unit: '500g',
      isGITagged: true,
      tags: ['kaladi', 'udhampur', 'gi-tagged', 'dogri-food', 'dairy', 'artisan-cheese'],
      socialCaption:
        'Taste the pride of Udhampur at home! Fresh small-batch Desi Kaladi (500g) — crisp outside, melt-in-mouth inside. Order directly on TawiKart! #TawiKart #UdhampurKaladi #JammuFood #DogriHeritage #GITagged #VocalForLocal',
    },
  },
  {
    id: 'preset-basohli',
    label: {
      en: 'Basohli Painting Photo',
      hi: 'बसोहली पेंटिंग फ़ोटो',
      dog: 'बसोहली पेंटिंग फ़ोटो',
    },
    imageUrl: '/images/basohli-miniature.jpg',
    voiceSample: 'Yeh Kathua Basohli ki haath se bani Pahadi miniature painting hai, walnut frame mein 3400 rupay',
    listing: {
      title_en: 'Hand-Painted Basohli Miniature Art (Walnut Frame)',
      title_hi: 'हस्तनिर्मित बसोहली मिनिएचर पेंटिंग (अखरोट फ़्रेम)',
      title_dogri: 'हत्थें बनाई बसोहली मिनिएचर पेंटिंग (अखरोट फ़्रेम)',
      description_en:
        'Authentic GI-certified Basohli Pahari miniature artwork hand-painted by fourth-generation artisans in Kathua using mineral ochre, vermilion, and gold-leaf accents on handmade paper, mounted in carved walnut wood.',
      description_hi:
        'कठुआ के चौथी पीढ़ी के कलाकारों द्वारा प्राकृतिक खनिज रंगों और स्वर्ण आभा से हस्तनिर्मित जीआई-प्रमाणित बसोहली पहाड़ी लघु चित्रकला, नक्काशीदार अखरोट की लकड़ी के फ़्रेम में।',
      description_dogri:
        'कठुआ दे कलाकारें पासेआ प्राकृतिक रंगें ते सुन्ने दी चमक कन्नै हत्थें बनाई गेदी जीआई-प्रमाणित बसोहली पेंटिंग, अखरोट दी लक्कड़ी दे फ़्रेम च।',
      category: 'Handicrafts',
      suggestedPriceINR: 3400,
      district: 'Kathua (Basohli)',
      unit: '1 Framed Piece (10×14 in)',
      isGITagged: true,
      tags: ['basohli', 'miniature-art', 'kathua', 'gi-tagged', 'pahari-art', 'wall-decor'],
      socialCaption:
        'Bring centuries of Pahari royal heritage to your living room! GI-Tagged Hand-Painted Basohli Miniature Art straight from Kathua artisans. Shop now on TawiKart! #BasohliArt #TawiKart #JammuCrafts #GITagged #HandmadeInIndia',
    },
  },
  {
    id: 'preset-rajmash',
    label: {
      en: 'Voice: Bhaderwah Rajma',
      hi: 'आवाज़: भद्रवाह राजमा',
      dog: 'अवाज़: भद्रवाह राजमा',
    },
    imageUrl: '/images/bhaderwah-rajmash.jpg',
    voiceSample: 'Yeh Bhaderwah ka asli organic lal rajma hai, 1 kilo 240 rupay ka, bilkul desi pahadi fasal',
    listing: {
      title_en: 'Organic Bhaderwah Lal Rajmash – 1kg (Single-Origin)',
      title_hi: 'ऑर्गेनिक भद्रवाह लाल राजमा – 1 किलो (पहाड़ी फ़सल)',
      title_dogri: 'असली ऑर्गेनिक भद्रवाह राजमां – 1 किलो',
      description_en:
        'Snow-fed heirloom red kidney beans harvested directly from high-altitude terraces of Bhaderwah (Doda valley). Cooks up creamy with a rich nutty sweetness — no soaking shortcuts or polish, 100% unpolished farm-fresh crop.',
      description_hi:
        'भद्रवाह घाटी के ऊँचे खेतों की बर्फीले पानी से सिंची शुद्ध देसी राजमा की फ़सल। बिना पॉलिश किए, पकने पर बेहद मलाईदार और मीठा-सा सोंधा स्वाद देती है।',
      description_dogri:
        'भद्रवाह घाटी दे पहाड़ी खेतें च उगाए गेदे असली देसी लाल राजमां। बगैर पॉलिश, पक्कने पर बड़े मलाईदार ते सुआद बन्ने आळे।',
      category: 'Local Food & Dairy',
      suggestedPriceINR: 240,
      district: 'Bhaderwah',
      unit: '1kg',
      isGITagged: true,
      tags: ['bhaderwah-rajmash', 'rajma', 'organic', 'gi-tagged', 'farm-direct', 'jammu'],
      socialCaption:
        'Sunday Rajma Chawal hits differently with real Bhaderwah Rajmash! Single-origin, unpolished, farm-fresh 1kg pack at ₹240 on TawiKart. #BhaderwahRajmash #RajmaChawal #TawiKart #JammuOrganic #VocalForLocal',
    },
  },
];

export const CONCIERGE_QUICK_PROMPTS = [
  {
    id: 'gifts-1500',
    label: {
      en: 'Authentic Jammu gifts under ₹1,500',
      hi: '₹1,500 के अंदर असली जम्मू उपहार',
      dog: '₹1,500 दे अंदर असली जम्मू तौह्फे',
    },
  },
  {
    id: 'winter-dryfruits',
    label: {
      en: 'Best winter dry fruits from J&K',
      hi: 'जम्मू-कश्मीर के बेहतरीन सर्दियों के सूखे मेवे',
      dog: 'जम्मू-कश्मीर दे बधिया स्याल दे सुक्के मेवे',
    },
  },
  {
    id: 'gi-crafts',
    label: {
      en: 'GI-tagged heritage handicrafts',
      hi: 'जीआई-टैग वाले विरासती हस्तशिल्प',
      dog: 'जीआई-टैग आळे विरासती हत्थ-शिल्प',
    },
  },
  {
    id: 'honey-spices',
    label: {
      en: 'Organic honey, saffron & Dogri spices',
      hi: 'ऑर्गेनिक शहद, केसर और डोगरी मसाले',
      dog: 'ऑर्गेनिक शैह्द, केसर ते डोगरी मसाले',
    },
  },
];
