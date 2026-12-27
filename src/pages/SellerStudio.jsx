import React, { useState, useRef, useEffect, useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Camera,
  Mic,
  MicOff,
  Sparkles,
  Loader2,
  Copy,
  Check,
  Store,
  ShieldCheck,
  Trash2,
  Pencil,
  ExternalLink,
  Upload,
  Wand2,
  ArrowLeft,
  AlertCircle,
  MessageCircle,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { PRODUCT_CATEGORIES, SELLER_DISTRICTS, SELLER_DEMO_PRESETS } from '../data/constants';
import { generateListingFromImage, generateListingFromVoice } from '../services/geminiService';
import {
  compressImageFile,
  imageUrlToCompressedDataUrl,
  copyToClipboard,
  formatINR,
  slugify,
} from '../utils/format';

const EMPTY_DRAFT = {
  title_en: '',
  title_hi: '',
  title_dogri: '',
  description_en: '',
  description_hi: '',
  description_dogri: '',
  category: 'Handicrafts',
  suggestedPriceINR: '',
  district: 'Jammu',
  unit: '1 Unit',
  isGITagged: false,
  tags: '',
  socialCaption: '',
  image: '',
};

export default function SellerStudio({ embedded = false }) {
  const {
    t,
    language,
    products,
    sellerProfile,
    setSellerProfile,
    settings,
    apiStatus,
    addProduct,
    updateProduct,
    deleteProduct,
    addToast,
  } = useStore();

  const navigate = useNavigate();
  const fileInputRef = useRef(null);
  const recognitionRef = useRef(null);

  const [draft, setDraft] = useState({ ...EMPTY_DRAFT, district: sellerProfile.district || 'Jammu' });
  const [editingId, setEditingId] = useState(null);
  const [imageBase64, setImageBase64] = useState('');
  const [imageMime, setImageMime] = useState('image/jpeg');
  const [activePresetId, setActivePresetId] = useState('');
  const [voiceLang, setVoiceLang] = useState('hi-IN');
  const [transcript, setTranscript] = useState('');
  const [isListening, setIsListening] = useState(false);
  const [speechSupported, setSpeechSupported] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [lastResultMeta, setLastResultMeta] = useState(null);
  const [copyTab, setCopyTab] = useState('en');
  const [captionCopied, setCaptionCopied] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);

  useEffect(() => {
    const SpeechAPI = window.SpeechRecognition || window.webkitSpeechRecognition;
    setSpeechSupported(Boolean(SpeechAPI));
    return () => {
      try {
        recognitionRef.current?.stop();
      } catch {
        // ignore
      }
    };
  }, []);

  const sellerListings = useMemo(
    () => products.filter((p) => p.isSellerCreated),
    [products]
  );

  const applyGeneratedListing = (result, imageDataUrlOverride = null) => {
    const l = result.listing;
    setDraft((prev) => ({
      title_en: l.title_en,
      title_hi: l.title_hi,
      title_dogri: l.title_dogri,
      description_en: l.description_en,
      description_hi: l.description_hi,
      description_dogri: l.description_dogri,
      category: l.category,
      suggestedPriceINR: String(l.suggestedPriceINR),
      district: l.district,
      unit: l.unit || prev.unit || '1 Unit',
      isGITagged: Boolean(l.isGITagged),
      tags: Array.isArray(l.tags) ? l.tags.join(', ') : String(l.tags || ''),
      socialCaption: l.socialCaption || '',
      image: imageDataUrlOverride || prev.image || '/images/basohli-miniature.jpg',
    }));
    setLastResultMeta({
      source: result.source,
      fallbackReason: result.fallbackReason,
    });
    addToast(
      result.source === 'live'
        ? 'Gemini generated your 3-language listing!'
        : `Demo Fallback filled your listing (${result.fallbackReason || 'offline-safe'}).`,
      { variant: result.source === 'live' ? 'success' : 'info' }
    );
  };

  const handleFileChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const compressed = await compressImageFile(file, 760, 0.78);
      setDraft((prev) => ({ ...prev, image: compressed.dataUrl }));
      setImageBase64(compressed.base64);
      setImageMime(compressed.mimeType);
      setActivePresetId('');
    } catch (err) {
      addToast(err.message || 'Could not load image.', { variant: 'error' });
    }
  };

  const handleGenerateFromPhoto = async () => {
    if (!imageBase64 && !draft.image) {
      addToast('Upload a photo or tap a Demo Preset first.', { variant: 'info' });
      return;
    }
    setGenerating(true);
    try {
      const result = await generateListingFromImage({
        base64: imageBase64,
        mimeType: imageMime,
        apiKey: settings.apiKey,
        model: settings.model,
        forceDemoMode: settings.forceDemoMode,
        hint: transcript.trim(),
        defaultDistrict: sellerProfile.district || 'Jammu',
        presetId: activePresetId,
      });
      applyGeneratedListing(result);
    } finally {
      setGenerating(false);
    }
  };

  const toggleVoiceRecording = () => {
    const SpeechAPI = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechAPI) {
      addToast(t.voiceUnsupported, { variant: 'info' });
      return;
    }

    if (isListening) {
      try {
        recognitionRef.current?.stop();
      } catch {
        // ignore
      }
      setIsListening(false);
      return;
    }

    const recognition = new SpeechAPI();
    recognition.lang = voiceLang;
    recognition.continuous = true;
    recognition.interimResults = true;

    let finalBuffer = transcript ? `${transcript.trim()} ` : '';

    recognition.onresult = (event) => {
      let interim = '';
      for (let i = event.resultIndex; i < event.results.length; i += 1) {
        const chunk = event.results[i][0].transcript;
        if (event.results[i].isFinal) {
          finalBuffer += `${chunk} `;
        } else {
          interim += chunk;
        }
      }
      setTranscript((finalBuffer + interim).trim());
    };

    recognition.onerror = (event) => {
      console.warn('Speech recognition error:', event.error);
      setIsListening(false);
      if (event.error !== 'no-speech' && event.error !== 'aborted') {
        addToast(`Mic error: ${event.error}. Try typing or a demo preset.`, { variant: 'error' });
      }
    };

    recognition.onend = () => {
      setIsListening(false);
    };

    recognitionRef.current = recognition;
    try {
      recognition.start();
      setIsListening(true);
    } catch {
      setIsListening(false);
    }
  };

  const handleGenerateFromVoice = async () => {
    if (!transcript.trim()) {
      addToast('Speak or type a product note first.', { variant: 'info' });
      return;
    }
    setGenerating(true);
    try {
      const result = await generateListingFromVoice({
        transcript: transcript.trim(),
        apiKey: settings.apiKey,
        model: settings.model,
        forceDemoMode: settings.forceDemoMode,
        defaultDistrict: sellerProfile.district || 'Jammu',
        presetId: activePresetId,
      });
      applyGeneratedListing(result);
    } finally {
      setGenerating(false);
    }
  };

  const handleDemoPreset = async (preset) => {
    setActivePresetId(preset.id);
    setTranscript(preset.voiceSample);
    setGenerating(true);
    try {
      let loadedDataUrl = preset.imageUrl;
      let loadedBase64 = '';
      let loadedMime = 'image/jpeg';
      try {
        const compressed = await imageUrlToCompressedDataUrl(preset.imageUrl, 760, 0.78);
        loadedDataUrl = compressed.dataUrl;
        loadedBase64 = compressed.base64;
        loadedMime = compressed.mimeType;
        setImageBase64(loadedBase64);
        setImageMime(loadedMime);
      } catch {
        // Fallback to URL preview if fetch fails
      }
      setDraft((prev) => ({ ...prev, image: loadedDataUrl }));

      const isVoicePreset = preset.id === 'preset-rajmash';
      const result = isVoicePreset
        ? await generateListingFromVoice({
            transcript: preset.voiceSample,
            apiKey: settings.apiKey,
            model: settings.model,
            forceDemoMode: settings.forceDemoMode,
            defaultDistrict: preset.listing.district,
            presetId: preset.id,
          })
        : await generateListingFromImage({
            base64: loadedBase64,
            mimeType: loadedMime,
            apiKey: settings.apiKey,
            model: settings.model,
            forceDemoMode: settings.forceDemoMode,
            hint: preset.voiceSample,
            defaultDistrict: preset.listing.district,
            presetId: preset.id,
          });
      applyGeneratedListing(result, loadedDataUrl);
    } finally {
      setGenerating(false);
    }
  };

  const handleCopyCaption = async () => {
    if (!draft.socialCaption) return;
    const ok = await copyToClipboard(draft.socialCaption);
    if (ok) {
      setCaptionCopied(true);
      addToast('Caption copied for WhatsApp / Instagram!', { variant: 'info' });
      setTimeout(() => setCaptionCopied(false), 1800);
    }
  };

  const handlePublish = (e) => {
    e.preventDefault();
    if (!draft.title_en.trim()) {
      addToast('Please generate or enter a product title first.', { variant: 'error' });
      return;
    }
    if (!draft.suggestedPriceINR || Number(draft.suggestedPriceINR) <= 0) {
      addToast('Please enter a valid price in ₹.', { variant: 'error' });
      return;
    }

    if (editingId) {
      updateProduct(editingId, draft, sellerProfile);
      addToast(`Updated "${draft.title_en}"!`, {
        variant: 'success',
        actionLabel: 'View Shop',
        actionTo: `/shop/${slugify(sellerProfile.shopName)}`,
      });
      setEditingId(null);
      setDraft({ ...EMPTY_DRAFT, district: sellerProfile.district || 'Jammu' });
      setTranscript('');
      setImageBase64('');
      setLastResultMeta(null);
      return;
    }

    const created = addProduct(draft, sellerProfile);
    addToast(`Published "${created.title.en}" to TawiKart!`, {
      variant: 'success',
      actionLabel: 'Open Shop',
      actionTo: `/shop/${created.sellerSlug}`,
      duration: 5000,
    });
    setDraft({ ...EMPTY_DRAFT, district: sellerProfile.district || 'Jammu' });
    setTranscript('');
    setImageBase64('');
    setLastResultMeta(null);
    navigate(`/product/${created.id}`);
  };

  const handleEditExisting = (product) => {
    setEditingId(product.id);
    setDraft({
      title_en: product.title.en,
      title_hi: product.title.hi,
      title_dogri: product.title.dog,
      description_en: product.description.en,
      description_hi: product.description.hi,
      description_dogri: product.description.dog,
      category: product.category,
      suggestedPriceINR: String(product.priceINR),
      district: product.district,
      unit: product.unit || '1 Unit',
      isGITagged: Boolean(product.isGITagged),
      tags: (product.tags || []).join(', '),
      socialCaption: product.socialCaption || '',
      image: product.image,
    });
    setLastResultMeta(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDeleteExisting = (id) => {
    if (confirmDeleteId !== id) {
      setConfirmDeleteId(id);
      setTimeout(() => setConfirmDeleteId(null), 4000);
      return;
    }
    deleteProduct(id);
    setConfirmDeleteId(null);
    if (editingId === id) {
      setEditingId(null);
      setDraft({ ...EMPTY_DRAFT, district: sellerProfile.district || 'Jammu' });
    }
    addToast('Listing removed.', { variant: 'info' });
  };

  const previewTitle =
    copyTab === 'hi'
      ? draft.title_hi || draft.title_en
      : copyTab === 'dog'
      ? draft.title_dogri || draft.title_en
      : draft.title_en;

  const previewDescription =
    copyTab === 'hi'
      ? draft.description_hi || draft.description_en
      : copyTab === 'dog'
      ? draft.description_dogri || draft.description_en
      : draft.description_en;

  const Wrapper = embedded ? 'div' : 'main';
  return (
    <Wrapper className={embedded ? 'space-y-6' : 'mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8'}>
      {/* Header Banner */}
      {!embedded && (
      <div className="mb-6 flex flex-col gap-4 rounded-3xl border border-stone-200 bg-white p-5 shadow-xs sm:flex-row sm:items-center sm:justify-between sm:p-6">
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center gap-2">
            <Link
              to="/"
              className="inline-flex items-center gap-1 rounded-full bg-stone-100 px-2.5 py-1 text-xs font-semibold text-stone-600 hover:bg-stone-200"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              {t.backToMarketplace}
            </Link>
            <span className="inline-flex items-center gap-1 rounded-full bg-orange-50 px-2.5 py-1 text-xs font-bold text-[#C2410C]">
              <Sparkles className="h-3.5 w-3.5" />
              {t.studioBadge}
            </span>
            <span
              className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-bold ${
                apiStatus.isLive
                  ? 'bg-emerald-50 text-[#065F46]'
                  : 'bg-amber-50 text-amber-900'
              }`}
            >
              {apiStatus.isLive ? t.liveGemini : t.demoMode}
            </span>
          </div>
          <h1 className="text-2xl font-extrabold tracking-tight text-[#1C1917] sm:text-3xl">
            {t.studioTitle}
          </h1>
          <p className="max-w-2xl text-sm text-stone-600">{t.studioSubtitle}</p>
        </div>

        <Link
          to={`/shop/${slugify(sellerProfile.shopName)}`}
          className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-[#065F46]/25 bg-emerald-50 px-4 py-2 text-xs font-bold text-[#065F46] hover:bg-[#065F46] hover:text-white transition-colors"
        >
          <Store className="h-4 w-4" />
          {sellerProfile.shopName}
        </Link>
      </div>
      )}

      {/* Stage-Safe Demo Preset Strip */}
      <div className="mb-6 rounded-2xl border border-amber-200 bg-amber-50/70 px-4 py-3">
        <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-2 text-xs font-bold text-amber-950">
            <Wand2 className="h-4 w-4 text-[#C2410C] shrink-0" />
            <span>{t.demoPresetsLabel}</span>
          </div>
          <div className="flex flex-wrap gap-2">
            {SELLER_DEMO_PRESETS.map((preset) => (
              <button
                key={preset.id}
                type="button"
                disabled={generating}
                onClick={() => handleDemoPreset(preset)}
                className="inline-flex items-center gap-1.5 rounded-full border border-amber-300 bg-white px-3 py-1.5 text-xs font-bold text-[#1C1917] shadow-2xs hover:border-[#C2410C] hover:bg-orange-50 disabled:opacity-50 transition-colors"
              >
                <Sparkles className="h-3.5 w-3.5 text-[#C2410C]" />
                {preset.label[language] || preset.label.en}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Main 2-Column Studio Grid */}
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Left column: Seller Profile + Photo Input + Voice Input */}
        <div className="space-y-5 lg:col-span-5">
          {/* Seller Shop Profile */}
          <section className="rounded-3xl border border-stone-200 bg-white p-5 shadow-xs">
            <h2 className="flex items-center gap-2 text-sm font-extrabold text-[#1C1917]">
              <Store className="h-4 w-4 text-[#065F46]" />
              {t.sellerProfileTitle}
            </h2>
            <div className="mt-3 grid gap-3 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label className="text-[11px] font-bold text-stone-600">
                  {t.shopNameLabel}
                </label>
                <input
                  type="text"
                  value={sellerProfile.shopName}
                  onChange={(e) =>
                    setSellerProfile({ ...sellerProfile, shopName: e.target.value })
                  }
                  className="mt-1 w-full rounded-xl border border-stone-200 bg-[#FAF9F6] px-3 py-2 text-xs font-semibold text-[#1C1917] focus:border-[#C2410C] focus:bg-white focus:outline-none"
                />
              </div>
              <div>
                <label className="text-[11px] font-bold text-stone-600">
                  {t.sellerWhatsAppLabel}
                </label>
                <input
                  type="text"
                  value={sellerProfile.whatsappNumber}
                  onChange={(e) =>
                    setSellerProfile({ ...sellerProfile, whatsappNumber: e.target.value })
                  }
                  className="mt-1 w-full rounded-xl border border-stone-200 bg-[#FAF9F6] px-3 py-2 text-xs text-[#1C1917] focus:border-[#C2410C] focus:bg-white focus:outline-none"
                />
              </div>
              <div>
                <label className="text-[11px] font-bold text-stone-600">
                  {t.sellerDistrictLabel}
                </label>
                <select
                  value={sellerProfile.district}
                  onChange={(e) =>
                    setSellerProfile({ ...sellerProfile, district: e.target.value })
                  }
                  className="mt-1 w-full rounded-xl border border-stone-200 bg-[#FAF9F6] px-3 py-2 text-xs font-medium text-[#1C1917] focus:border-[#C2410C] focus:bg-white focus:outline-none"
                >
                  {SELLER_DISTRICTS.map((d) => (
                    <option key={d.id} value={d.id}>
                      {d.label[language] || d.label.en}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </section>

          {/* 1. Snap-to-Listing */}
          <section className="rounded-3xl border border-stone-200 bg-white p-5 shadow-xs">
            <h2 className="flex items-center gap-2 text-sm font-extrabold text-[#1C1917]">
              <Camera className="h-4 w-4 text-[#C2410C]" />
              {t.snapTitle}
            </h2>
            <p className="mt-1 text-xs text-stone-500">{t.snapHint}</p>

            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              capture="environment"
              onChange={handleFileChange}
              className="hidden"
            />

            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="group relative mt-3 flex w-full flex-col items-center justify-center overflow-hidden rounded-2xl border-2 border-dashed border-stone-300 bg-[#FAF9F6] hover:border-[#C2410C] hover:bg-orange-50/40 transition-colors"
            >
              {draft.image ? (
                <div className="relative h-48 w-full">
                  <img
                    src={draft.image}
                    alt="Product preview"
                    className="h-full w-full object-cover"
                  />
                  <div className="absolute inset-0 flex items-center justify-center bg-black/35 opacity-0 group-hover:opacity-100 transition-opacity">
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-white px-3.5 py-1.5 text-xs font-bold text-[#1C1917]">
                      <Upload className="h-3.5 w-3.5" />
                      {t.changePhoto}
                    </span>
                  </div>
                </div>
              ) : (
                <div className="flex flex-col items-center py-9 px-4 text-center">
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-orange-100 text-[#C2410C]">
                    <Camera className="h-6 w-6" />
                  </div>
                  <span className="mt-2.5 text-xs font-bold text-[#1C1917]">
                    {t.uploadPhoto}
                  </span>
                  <span className="mt-0.5 text-[11px] text-stone-400">
                    JPG / PNG / WebP • Auto-compressed for mobile
                  </span>
                </div>
              )}
            </button>

            <button
              type="button"
              disabled={generating || (!draft.image && !imageBase64)}
              onClick={handleGenerateFromPhoto}
              className="mt-3 inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#C2410C] px-4 py-2.5 text-sm font-bold text-white shadow-sm hover:bg-[#9A3412] disabled:opacity-45 transition-colors"
            >
              {generating ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  {t.generatingListing}
                </>
              ) : (
                <>
                  <Sparkles className="h-4 w-4 text-amber-200" />
                  {t.generateFromPhoto}
                </>
              )}
            </button>

            <div className="mt-3">
              <label className="block text-[11px] font-bold text-stone-600">
                Or paste an online image URL (HTTPS)
              </label>
              <input
                type="url"
                value={draft.image?.startsWith('http') ? draft.image : ''}
                onChange={(e) => setDraft({ ...draft, image: e.target.value })}
                placeholder="https://..."
                className="mt-1 w-full rounded-xl border border-stone-200 bg-[#FAF9F6] px-3 py-1.5 text-xs text-[#1C1917] focus:border-[#C2410C] focus:bg-white focus:outline-none"
              />
            </div>
          </section>

          {/* 2. Voice-to-Listing */}
          <section className="rounded-3xl border border-stone-200 bg-white p-5 shadow-xs">
            <div className="flex items-center justify-between gap-2">
              <h2 className="flex items-center gap-2 text-sm font-extrabold text-[#1C1917]">
                <Mic className="h-4 w-4 text-[#065F46]" />
                {t.voiceTitle}
              </h2>
              <div className="inline-flex rounded-full border border-stone-200 bg-[#FAF9F6] p-0.5">
                {[
                  { id: 'hi-IN', label: 'HI-IN' },
                  { id: 'en-IN', label: 'EN-IN' },
                ].map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setVoiceLang(opt.id)}
                    className={`rounded-full px-2 py-0.5 text-[10.5px] font-bold transition-colors ${
                      voiceLang === opt.id ? 'bg-[#065F46] text-white' : 'text-stone-600'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>
            <p className="mt-1 text-xs text-stone-500">{t.voiceHint}</p>

            {!speechSupported && (
              <div className="mt-2.5 flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50 p-2.5 text-[11px] text-amber-900">
                <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                <span>{t.voiceUnsupported}</span>
              </div>
            )}

            <div className="mt-4 flex items-center gap-4">
              <button
                type="button"
                onClick={toggleVoiceRecording}
                className={`relative flex h-16 w-16 shrink-0 items-center justify-center rounded-full shadow-md transition-all ${
                  isListening
                    ? 'bg-red-600 text-white'
                    : 'bg-[#065F46] text-white hover:bg-[#064E3B]'
                }`}
                aria-label={isListening ? t.stopListening : t.startListening}
              >
                {isListening && (
                  <span className="animate-tk-pulse-ring absolute inset-0 rounded-full bg-red-500" />
                )}
                {isListening ? (
                  <MicOff className="relative z-10 h-6 w-6" />
                ) : (
                  <Mic className="relative z-10 h-6 w-6" />
                )}
              </button>
              <div className="min-w-0 flex-1">
                <div className="text-xs font-bold text-[#1C1917]">
                  {isListening ? t.listeningNow : t.startListening}
                </div>
                <textarea
                  rows={3}
                  value={transcript}
                  onChange={(e) => setTranscript(e.target.value)}
                  placeholder={t.voiceTranscriptPlaceholder}
                  className="mt-1.5 w-full resize-none rounded-xl border border-stone-200 bg-[#FAF9F6] px-3 py-2 text-xs text-[#1C1917] placeholder:text-stone-400 focus:border-[#065F46] focus:bg-white focus:outline-none"
                />
              </div>
            </div>

            <button
              type="button"
              disabled={generating || !transcript.trim()}
              onClick={handleGenerateFromVoice}
              className="mt-3 inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#065F46] px-4 py-2.5 text-sm font-bold text-white shadow-sm hover:bg-[#064E3B] disabled:opacity-45 transition-colors"
            >
              {generating ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  {t.generatingListing}
                </>
              ) : (
                <>
                  <Sparkles className="h-4 w-4 text-amber-200" />
                  {t.generateFromVoice}
                </>
              )}
            </button>
          </section>
        </div>

        {/* Right column: Live Editable Preview + Publish */}
        <form
          onSubmit={handlePublish}
          className="rounded-3xl border border-stone-200 bg-white p-5 shadow-xs sm:p-6 lg:col-span-7 space-y-5"
        >
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-stone-100 pb-3">
            <div>
              <h2 className="text-base font-extrabold text-[#1C1917]">
                {editingId ? `Editing Listing` : t.previewTitle}
              </h2>
              {lastResultMeta && (
                <p className="text-[11px] font-medium text-stone-500">
                  Generated via{' '}
                  <strong className={lastResultMeta.source === 'live' ? 'text-[#065F46]' : 'text-[#C2410C]'}>
                    {lastResultMeta.source === 'live' ? 'Gemini Live API' : 'Demo Fallback'}
                  </strong>
                  {lastResultMeta.fallbackReason ? ` • ${lastResultMeta.fallbackReason}` : ''}
                </p>
              )}
            </div>

            {editingId && (
              <button
                type="button"
                onClick={() => {
                  setEditingId(null);
                  setDraft({ ...EMPTY_DRAFT, district: sellerProfile.district || 'Jammu' });
                }}
                className="rounded-full border border-stone-200 px-3 py-1 text-xs font-bold text-stone-600 hover:bg-stone-100"
              >
                {t.cancelEdit}
              </button>
            )}
          </div>

          {/* Live card preview snippet */}
          <div className="flex flex-col gap-3 rounded-2xl border border-stone-200 bg-[#FAF9F6] p-3 sm:flex-row sm:items-center">
            <div className="h-24 w-full shrink-0 overflow-hidden rounded-xl bg-stone-200 sm:h-24 sm:w-32">
              {draft.image ? (
                <img src={draft.image} alt="Listing preview" className="h-full w-full object-cover" />
              ) : (
                <div className="flex h-full w-full items-center justify-center text-stone-400">
                  <Camera className="h-6 w-6" />
                </div>
              )}
            </div>
            <div className="min-w-0 flex-1 space-y-1">
              <div className="flex flex-wrap items-center gap-1.5">
                {draft.isGITagged && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-[#065F46] px-2 py-0.5 text-[10px] font-bold text-white">
                    <ShieldCheck className="h-3 w-3" />
                    {t.giBadge}
                  </span>
                )}
                <span className="rounded-full bg-orange-50 px-2 py-0.5 text-[10px] font-bold text-[#C2410C]">
                  {draft.district}
                </span>
                <span className="rounded-full bg-stone-200 px-2 py-0.5 text-[10px] font-semibold text-stone-700">
                  {draft.category}
                </span>
              </div>
              <div className="text-sm font-extrabold text-[#1C1917] line-clamp-1">
                {previewTitle || 'Your generated product title will appear here'}
              </div>
              <p className="text-xs text-stone-500 line-clamp-2">
                {previewDescription || 'Upload a photo or speak in Hindi/English to auto-fill all three languages.'}
              </p>
              <div className="text-base font-extrabold text-[#1C1917] tabular-nums">
                {draft.suggestedPriceINR ? formatINR(draft.suggestedPriceINR) : '₹ —'}
                {draft.unit && (
                  <span className="ml-2 text-xs font-medium text-stone-400">{draft.unit}</span>
                )}
              </div>
            </div>
          </div>

          {/* Multilingual Title & Description Editor */}
          <div>
            <div className="flex items-center justify-between gap-2 mb-2.5">
              <span className="text-xs font-bold uppercase tracking-wider text-stone-500">
                {t.editLanguageTabs}
              </span>
              <div className="inline-flex rounded-full border border-stone-200 bg-[#FAF9F6] p-0.5">
                {[
                  { id: 'en', label: 'English' },
                  { id: 'hi', label: 'हिंदी' },
                  { id: 'dog', label: 'डोगरी' },
                ].map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setCopyTab(tab.id)}
                    className={`rounded-full px-3 py-1 text-xs font-bold transition-colors ${
                      copyTab === tab.id ? 'bg-[#1C1917] text-white' : 'text-stone-600'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-3">
              <div>
                <label className="text-xs font-bold text-stone-700">
                  {t.productTitleLabel} ({copyTab.toUpperCase()})
                </label>
                <input
                  type="text"
                  required={copyTab === 'en'}
                  value={
                    copyTab === 'hi'
                      ? draft.title_hi
                      : copyTab === 'dog'
                      ? draft.title_dogri
                      : draft.title_en
                  }
                  onChange={(e) => {
                    const val = e.target.value;
                    if (copyTab === 'hi') setDraft({ ...draft, title_hi: val });
                    else if (copyTab === 'dog') setDraft({ ...draft, title_dogri: val });
                    else setDraft({ ...draft, title_en: val });
                  }}
                  placeholder="e.g., Organic Bhaderwah Rajmash – 1kg"
                  className="mt-1 w-full rounded-xl border border-stone-300 bg-[#FAF9F6] px-3.5 py-2 text-sm text-[#1C1917] focus:border-[#C2410C] focus:bg-white focus:outline-none"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-stone-700">
                  {t.descriptionLabel} ({copyTab.toUpperCase()})
                </label>
                <textarea
                  rows={3}
                  value={
                    copyTab === 'hi'
                      ? draft.description_hi
                      : copyTab === 'dog'
                      ? draft.description_dogri
                      : draft.description_en
                  }
                  onChange={(e) => {
                    const val = e.target.value;
                    if (copyTab === 'hi') setDraft({ ...draft, description_hi: val });
                    else if (copyTab === 'dog') setDraft({ ...draft, description_dogri: val });
                    else setDraft({ ...draft, description_en: val });
                  }}
                  className="mt-1 w-full resize-none rounded-xl border border-stone-300 bg-[#FAF9F6] px-3.5 py-2 text-xs leading-relaxed text-[#1C1917] focus:border-[#C2410C] focus:bg-white focus:outline-none"
                />
              </div>
            </div>
          </div>

          {/* Structured Metadata */}
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <div className="lg:col-span-2">
              <label className="text-xs font-bold text-stone-700">{t.categoryLabel}</label>
              <select
                value={draft.category}
                onChange={(e) => setDraft({ ...draft, category: e.target.value })}
                className="mt-1 w-full rounded-xl border border-stone-300 bg-[#FAF9F6] px-3 py-2 text-xs font-semibold text-[#1C1917] focus:border-[#C2410C] focus:bg-white focus:outline-none"
              >
                {PRODUCT_CATEGORIES.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.label[language] || c.label.en}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="text-xs font-bold text-stone-700">{t.priceLabel}</label>
              <input
                type="number"
                min="10"
                required
                value={draft.suggestedPriceINR}
                onChange={(e) => setDraft({ ...draft, suggestedPriceINR: e.target.value })}
                placeholder="340"
                className="mt-1 w-full rounded-xl border border-stone-300 bg-[#FAF9F6] px-3 py-2 text-xs font-bold text-[#1C1917] tabular-nums focus:border-[#C2410C] focus:bg-white focus:outline-none"
              />
            </div>
            <div>
              <label className="text-xs font-bold text-stone-700">{t.unitLabel}</label>
              <input
                type="text"
                value={draft.unit}
                onChange={(e) => setDraft({ ...draft, unit: e.target.value })}
                placeholder="500g"
                className="mt-1 w-full rounded-xl border border-stone-300 bg-[#FAF9F6] px-3 py-2 text-xs text-[#1C1917] focus:border-[#C2410C] focus:bg-white focus:outline-none"
              />
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="text-xs font-bold text-stone-700">{t.sellerDistrictLabel}</label>
              <select
                value={draft.district}
                onChange={(e) => setDraft({ ...draft, district: e.target.value })}
                className="mt-1 w-full rounded-xl border border-stone-300 bg-[#FAF9F6] px-3 py-2 text-xs font-semibold text-[#1C1917] focus:border-[#C2410C] focus:bg-white focus:outline-none"
              >
                {SELLER_DISTRICTS.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.label[language] || d.label.en}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="text-xs font-bold text-stone-700">{t.tagsLabel}</label>
              <input
                type="text"
                value={draft.tags}
                onChange={(e) => setDraft({ ...draft, tags: e.target.value })}
                placeholder="kaladi, udhampur, organic"
                className="mt-1 w-full rounded-xl border border-stone-300 bg-[#FAF9F6] px-3 py-2 text-xs text-[#1C1917] focus:border-[#C2410C] focus:bg-white focus:outline-none"
              />
            </div>
          </div>

          <label className="flex cursor-pointer items-center gap-2.5 rounded-2xl border border-emerald-200 bg-emerald-50/70 px-3.5 py-2.5">
            <input
              type="checkbox"
              checked={Boolean(draft.isGITagged)}
              onChange={(e) => setDraft({ ...draft, isGITagged: e.target.checked })}
              className="h-4 w-4 accent-[#065F46]"
            />
            <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#065F46]">
              <ShieldCheck className="h-4 w-4" />
              {t.giToggleLabel}
            </span>
          </label>

          {/* Copyable WhatsApp / Instagram Caption */}
          <div className="rounded-2xl border border-stone-200 bg-[#FAF9F6] p-3.5">
            <div className="flex items-center justify-between gap-2">
              <label className="inline-flex items-center gap-1.5 text-xs font-bold text-stone-700">
                <MessageCircle className="h-3.5 w-3.5 text-[#065F46]" />
                {t.socialCaptionLabel}
              </label>
              <button
                type="button"
                onClick={handleCopyCaption}
                disabled={!draft.socialCaption}
                className="inline-flex items-center gap-1 rounded-full bg-white px-2.5 py-1 text-[11px] font-bold text-[#065F46] ring-1 ring-stone-200 hover:bg-emerald-50 disabled:opacity-40"
              >
                {captionCopied ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
                {t.copyCaption}
              </button>
            </div>
            <textarea
              rows={2}
              value={draft.socialCaption}
              onChange={(e) => setDraft({ ...draft, socialCaption: e.target.value })}
              placeholder="Ready-to-post WhatsApp Status / Instagram caption with hashtags…"
              className="mt-2 w-full resize-none rounded-xl border border-stone-200 bg-white px-3 py-2 text-xs text-stone-700 focus:border-[#065F46] focus:outline-none"
            />
          </div>

          <button
            type="submit"
            className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#C2410C] px-6 py-3 text-sm font-extrabold text-white shadow-md hover:bg-[#9A3412] transition-colors"
          >
            <Sparkles className="h-4 w-4 text-amber-200" />
            {editingId ? t.updateButton : t.publishButton}
          </button>
        </form>
      </div>

      {/* Published Seller Listings Management */}
      <section className="mt-10 rounded-3xl border border-stone-200 bg-white p-5 shadow-xs sm:p-6">
        <div className="flex items-center justify-between gap-2 mb-4">
          <h2 className="text-base font-extrabold text-[#1C1917]">
            {t.yourListingsTitle} ({sellerListings.length})
          </h2>
        </div>

        {sellerListings.length === 0 ? (
          <p className="rounded-2xl border border-dashed border-stone-200 bg-[#FAF9F6] py-8 text-center text-xs font-medium text-stone-500">
            {t.noSellerListings}
          </p>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {sellerListings.map((item) => (
              <div
                key={item.id}
                className="flex gap-3 rounded-2xl border border-stone-200 bg-[#FAF9F6] p-3"
              >
                <img
                  src={item.image}
                  alt={item.title.en}
                  className="h-18 w-18 shrink-0 rounded-xl object-cover bg-stone-200"
                />
                <div className="min-w-0 flex-1">
                  <div className="truncate text-xs font-extrabold text-[#1C1917]">
                    {item.title[language] || item.title.en}
                  </div>
                  <div className="text-[11px] text-stone-500">
                    {item.district} • {formatINR(item.priceINR)}
                  </div>
                  <div className="mt-2 flex flex-wrap items-center gap-1.5">
                    <Link
                      to={`/product/${item.id}`}
                      className="inline-flex items-center gap-1 rounded-full bg-white px-2 py-1 text-[10.5px] font-bold text-stone-700 ring-1 ring-stone-200 hover:bg-stone-100"
                    >
                      <ExternalLink className="h-3 w-3" />
                      {t.viewListing}
                    </Link>
                    <button
                      type="button"
                      onClick={() => handleEditExisting(item)}
                      className="inline-flex items-center gap-1 rounded-full bg-white px-2 py-1 text-[10.5px] font-bold text-[#065F46] ring-1 ring-emerald-200 hover:bg-emerald-50"
                    >
                      <Pencil className="h-3 w-3" />
                      {t.editListing}
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteExisting(item.id)}
                      className={`inline-flex items-center gap-1 rounded-full px-2 py-1 text-[10.5px] font-bold transition-colors ${
                        confirmDeleteId === item.id
                          ? 'bg-red-600 text-white'
                          : 'bg-white text-red-600 ring-1 ring-red-200 hover:bg-red-50'
                      }`}
                    >
                      <Trash2 className="h-3 w-3" />
                      {confirmDeleteId === item.id ? 'Confirm?' : t.deleteListing}
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </Wrapper>
  );
}
