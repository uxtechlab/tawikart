export function formatINR(amount) {
  const num = Number(amount) || 0;
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(num);
}

export function slugify(text) {
  return String(text || 'shop')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .slice(0, 60) || 'artisan-shop';
}

export function getLocalizedText(field, lang = 'en') {
  if (!field) return '';
  if (typeof field === 'string') return field;
  return field[lang] || field.en || field.hi || field.dog || '';
}

export function getDiscountPercent(price, mrp) {
  const p = Number(price);
  const m = Number(mrp);
  if (!m || m <= p) return 0;
  return Math.round(((m - p) / m) * 100);
}

export async function copyToClipboard(text) {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // Fall through to execCommand fallback
  }
  try {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.style.position = 'fixed';
    textarea.style.opacity = '0';
    document.body.appendChild(textarea);
    textarea.focus();
    textarea.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(textarea);
    return ok;
  } catch {
    return false;
  }
}

export function compressImageFile(file, maxDim = 760, quality = 0.78) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Could not read the selected image file.'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Unsupported or corrupted image file.'));
      img.onload = () => {
        let { width, height } = img;
        if (width > maxDim || height > maxDim) {
          const ratio = Math.min(maxDim / width, maxDim / height);
          width = Math.round(width * ratio);
          height = Math.round(height * ratio);
        }
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(0, 0, width, height);
        ctx.drawImage(img, 0, 0, width, height);
        const dataUrl = canvas.toDataURL('image/jpeg', quality);
        const base64 = dataUrl.split(',')[1] || '';
        resolve({ dataUrl, base64, mimeType: 'image/jpeg' });
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  });
}

export async function imageUrlToCompressedDataUrl(url, maxDim = 760, quality = 0.78) {
  const res = await fetch(url);
  if (!res.ok) throw new Error('Failed to load sample image.');
  const blob = await res.blob();
  return compressImageFile(blob, maxDim, quality);
}

export function sanitizePhone(phone) {
  const digits = String(phone || '').replace(/\D/g, '');
  if (!digits) return '919999999999';
  if (digits.length === 10) return `91${digits}`;
  return digits;
}

export function buildProductWhatsAppUrl(product, qty = 1, lang = 'en') {
  const phone = sanitizePhone(product.whatsappNumber);
  const title = getLocalizedText(product.title, 'en');
  const localTitle = lang !== 'en' ? ` (${getLocalizedText(product.title, lang)})` : '';
  const total = Number(product.priceINR) * qty;
  const msg = [
    `Namaste ${product.sellerName}! 🙏`,
    `I'd like to order from *TawiKart*:`,
    `• ${title}${localTitle}`,
    `  Qty: ${qty} × ${formatINR(product.priceINR)} = *${formatINR(total)}*`,
    `  District: ${product.district}`,
    ``,
    `Please confirm availability and delivery timeline. Thank you!`,
  ].join('\n');
  return `https://wa.me/${phone}?text=${encodeURIComponent(msg)}`;
}

export function buildOrderWhatsAppUrl({
  items,
  totalINR,
  customerName,
  customerPhone,
  address,
  orderId,
  paymentMethod = 'WhatsApp Order',
  phone = '919999999999',
}) {
  const lines = items.map(
    (item, idx) =>
      `${idx + 1}. ${getLocalizedText(item.product.title, 'en')} — ${item.qty} × ${formatINR(
        item.product.priceINR
      )} = ${formatINR(item.qty * item.product.priceINR)} (${item.product.sellerName})`
  );
  const msg = [
    `Namaste TawiKart! 🛒`,
    orderId ? `Order Ref: *#${orderId}*` : null,
    `Payment Mode: ${paymentMethod}`,
    ``,
    `*Order Items:*`,
    ...lines,
    ``,
    `*Total Payable: ${formatINR(totalINR)}*`,
    ``,
    `*Delivery Details:*`,
    `Name: ${customerName || 'Customer'}`,
    customerPhone ? `Phone: ${customerPhone}` : null,
    `Address: ${address || 'To be shared'}`,
    ``,
    `Please confirm dispatch details. Shukriya! 🙏`,
  ]
    .filter((line) => line !== null)
    .join('\n');
  return `https://wa.me/${sanitizePhone(phone)}?text=${encodeURIComponent(msg)}`;
}

export function buildSellerGroupWhatsAppUrl({
  sellerName,
  sellerPhone,
  items,
  customerName,
  customerPhone,
  address,
  orderId,
}) {
  const subtotal = items.reduce((sum, item) => sum + item.qty * item.product.priceINR, 0);
  const lines = items.map(
    (item, idx) =>
      `${idx + 1}. ${getLocalizedText(item.product.title, 'en')} — ${item.qty} × ${formatINR(
        item.product.priceINR
      )} = ${formatINR(item.qty * item.product.priceINR)}`
  );
  const msg = [
    `Namaste ${sellerName}! 🙏`,
    `New TawiKart order${orderId ? ` (#${orderId})` : ''}:`,
    ...lines,
    `*Subtotal: ${formatINR(subtotal)}*`,
    ``,
    `Customer: ${customerName || 'Customer'}`,
    customerPhone ? `Phone: ${customerPhone}` : null,
    `Address: ${address || 'To be shared'}`,
  ]
    .filter((line) => line !== null)
    .join('\n');
  return `https://wa.me/${sanitizePhone(sellerPhone)}?text=${encodeURIComponent(msg)}`;
}

export function buildUpiUri({ vpa, payeeName, amount, note, txnRef }) {
  const cleanVpa = (vpa || 'tawikart@upi').trim();
  const params = new URLSearchParams({
    pa: cleanVpa,
    pn: payeeName || 'TawiKart',
    am: Number(amount || 0).toFixed(2),
    cu: 'INR',
    tn: note || 'TawiKart Order',
  });
  if (txnRef) params.set('tr', txnRef);
  return `upi://pay?${params.toString()}`;
}

export function generateOrderId() {
  const num = Math.floor(100000 + Math.random() * 900000);
  return `TK-${num}`;
}
