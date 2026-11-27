/**
 * Home Decor Furniture – Storefront WhatsApp Product Enquiry Service
 *
 * Implements "Enquire on WhatsApp" with product image attachment:
 * 1. Resolves and downloads the product's primary image.
 * 2. Prepares formatted product details in the required enquiry structure.
 * 3. Uses Web Share API with file support when supported by the browser,
 *    allowing direct attachment of the image and enquiry message into WhatsApp.
 * 4. Falls back to automatic device image download + direct wa.me chat to the
 *    configured admin WhatsApp number (+91 76003 20003), explaining the platform
 *    limitation clearly so the customer can attach the downloaded image.
 */

import { API_BASE } from '../config';

export const ADMIN_WHATSAPP_NUMBER = '917600320003';
export const ADMIN_WHATSAPP_DISPLAY = '+91 76003 20003';

export interface BuildProductEnquiryMessageParams {
  title: string;
  id?: string;
  sku?: string;
  price?: number | string | null;
  category?: string | null;
  variant?: string | null;
  url?: string;
}

/**
 * Builds the standardized WhatsApp enquiry message.
 */
export function buildProductEnquiryMessage(params: BuildProductEnquiryMessageParams): string {
  const { title, id, sku, price, category, variant, url } = params;

  const productName = title || 'Furniture Piece';
  const productId = sku || id || 'N/A';

  let priceStr: string | null = null;
  if (price !== undefined && price !== null && price !== '') {
    if (typeof price === 'number' && price > 0) {
      priceStr = `₹${price.toLocaleString('en-IN')}`;
    } else {
      const parsed = typeof price === 'string' ? parseFloat(price.replace(/[^0-9.]/g, '')) : price;
      if (!isNaN(parsed) && parsed > 0) {
        priceStr = `₹${parsed.toLocaleString('en-IN')}`;
      } else if (typeof price === 'string' && price.trim()) {
        priceStr = price.trim();
      }
    }
  }

  const categoryStr = category || 'Furniture';
  const linkStr =
    url ||
    (typeof window !== 'undefined'
      ? `${window.location.origin}/products/${sku || id}`
      : 'https://homedecorfurniture.in');

  const lines: string[] = [
    'Hello, I am interested in this product.',
    '',
    `Product Name: ${productName}`,
    `Product ID: ${productId}`,
    priceStr ? `Price: ${priceStr}` : null,
    `Category: ${categoryStr}`,
    variant ? `Variant: ${variant}` : null,
    `Product Link: ${linkStr}`,
    '',
    'Please share more details about availability and pricing.',
  ].filter((line): line is string => line !== null);

  return lines.join('\n');
}

/**
 * Resolves a fully-qualified image URL.
 */
export function resolveAbsoluteImageUrl(url?: string | null): string {
  if (!url || !url.trim()) {
    return 'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?auto=format&fit=crop&w=800&q=80';
  }
  const clean = url.trim();
  if (clean.startsWith('http://') || clean.startsWith('https://')) {
    return clean;
  }
  if (typeof window !== 'undefined') {
    const origin = window.location.origin;
    if (clean.startsWith('/')) {
      return `${origin}${clean}`;
    }
    return `${origin}/${clean}`;
  }
  const base = API_BASE.replace(/\/$/, '');
  return clean.startsWith('/') ? `${base}${clean}` : `${base}/${clean}`;
}

/**
 * Derives a clean filename for image download.
 */
function deriveFileName(imageUrl: string, fallbackSlug?: string): string {
  try {
    const pathname = new URL(imageUrl).pathname;
    const segments = pathname.split('/');
    const last = segments[segments.length - 1];
    if (last && /\.(jpe?g|png|webp|gif)$/i.test(last)) {
      return last;
    }
  } catch {
    // URL parsing failed
  }
  const cleanSlug = (fallbackSlug || 'hdf-product').replace(/[^a-zA-Z0-9_-]/g, '_');
  return `${cleanSlug}_primary.jpg`;
}

/**
 * Downloads a Blob to the user's device.
 */
function downloadBlob(blob: Blob, fileName: string): void {
  const blobUrl = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = blobUrl;
  a.download = fileName;
  a.style.display = 'none';
  document.body.appendChild(a);
  a.click();
  setTimeout(() => {
    document.body.removeChild(a);
    URL.revokeObjectURL(blobUrl);
  }, 1200);
}

/**
 * Triggers direct download via link.
 */
function triggerDirectDownload(url: string, fileName: string): void {
  const a = document.createElement('a');
  a.href = url;
  a.download = fileName;
  a.target = '_blank';
  a.style.display = 'none';
  document.body.appendChild(a);
  a.click();
  setTimeout(() => {
    document.body.removeChild(a);
  }, 1000);
}

/**
 * Shows an elegant in-page notification banner explaining the sharing status.
 */
export function showEnquiryNotification(message: string, durationMs = 7000): void {
  if (typeof document === 'undefined') return;

  const existingToast = document.getElementById('hdf-enquiry-toast');
  if (existingToast) {
    existingToast.remove();
  }

  const toast = document.createElement('div');
  toast.id = 'hdf-enquiry-toast';
  toast.setAttribute('role', 'alert');
  toast.style.position = 'fixed';
  toast.style.bottom = '24px';
  toast.style.right = '24px';
  toast.style.maxWidth = '420px';
  toast.style.width = 'calc(100vw - 48px)';
  toast.style.backgroundColor = '#1D2026';
  toast.style.color = '#FFFFFF';
  toast.style.padding = '14px 18px';
  toast.style.borderRadius = '10px';
  toast.style.boxShadow = '0 10px 30px rgba(0, 0, 0, 0.35), 0 0 0 1px rgba(37, 211, 102, 0.4)';
  toast.style.display = 'flex';
  toast.style.alignItems = 'flex-start';
  toast.style.gap = '12px';
  toast.style.zIndex = '99999';
  toast.style.fontSize = '13px';
  toast.style.lineHeight = '1.45';
  toast.style.fontFamily = 'inherit';
  toast.style.animation = 'hdfFadeIn 0.3s ease';

  toast.innerHTML = `
    <div style="width: 28px; height: 28px; border-radius: 50%; background-color: #25D366; display: flex; align-items: center; justify-content: center; flex-shrink: 0; margin-top: 1px;">
      <i class="fa-brands fa-whatsapp" style="color: #FFFFFF; font-size: 16px;"></i>
    </div>
    <div style="flex: 1;">
      <div style="font-weight: 700; color: #FFFFFF; margin-bottom: 2px; font-size: 13.5px;">Enquire on WhatsApp</div>
      <div style="color: #E5E7EB; font-size: 12.5px;">${message}</div>
    </div>
    <button type="button" aria-label="Close" style="background: transparent; border: none; color: #9CA3AF; cursor: pointer; font-size: 16px; padding: 0 4px; line-height: 1;">&times;</button>
  `;

  const closeBtn = toast.querySelector('button');
  if (closeBtn) {
    closeBtn.onclick = () => toast.remove();
  }

  document.body.appendChild(toast);

  setTimeout(() => {
    if (toast.parentElement) {
      toast.style.transition = 'opacity 0.4s ease';
      toast.style.opacity = '0';
      setTimeout(() => toast.remove(), 400);
    }
  }, durationMs);
}

export interface EnquireProductWebParams {
  product: {
    id: string;
    title: string;
    slug?: string;
    sku?: string;
    basePrice?: number;
    salePrice?: number | null;
    price?: number;
    material?: string;
    image?: string;
    images?: any[];
    category?: any;
  };
  selectedVariant?: any;
  currentPrice?: number;
  selectedImage?: string;
}

/**
 * Handles the complete "Enquire on WhatsApp" flow on the website:
 * 1. Derives product details, message, and primary image.
 * 2. Downloads the image.
 * 3. Uses Web Share API with file attachment if supported.
 * 4. Fallback: downloads image file to user's device and opens WhatsApp directly
 *    to admin (+91 76003 20003) with a notification guiding the user.
 */
export async function enquireOnWhatsAppWeb(params: EnquireProductWebParams): Promise<void> {
  const { product, selectedVariant, currentPrice, selectedImage } = params;

  // Resolve active price
  const price =
    currentPrice !== undefined && currentPrice !== null
      ? currentPrice
      : product.salePrice && product.salePrice < (product.basePrice || 0)
      ? product.salePrice
      : product.basePrice || product.price || null;

  // Resolve active image
  const rawImage =
    selectedImage ||
    product.image ||
    (Array.isArray(product.images) && product.images.length > 0
      ? typeof product.images[0] === 'string'
        ? product.images[0]
        : product.images[0]?.url
      : null);
  const imageUrl = resolveAbsoluteImageUrl(rawImage);

  // Resolve category name
  const categoryName =
    product.category?.name ||
    (typeof product.category === 'string' ? product.category : null) ||
    'Furniture';

  // Resolve variant string
  let variantStr: string | null = null;
  if (selectedVariant) {
    if (typeof selectedVariant === 'string') {
      variantStr = selectedVariant;
    } else {
      const parts = [
        selectedVariant.title || selectedVariant.name,
        selectedVariant.size ? `Size: ${selectedVariant.size}` : null,
        selectedVariant.finish ? `Finish: ${selectedVariant.finish}` : null,
        selectedVariant.color ? `Color: ${selectedVariant.color}` : null,
      ].filter(Boolean);
      variantStr = parts.length > 0 ? parts.join(' | ') : selectedVariant.title || null;
    }
  }

  // Resolve product URL
  const productPath = `/products/${product.slug || product.id}`;
  const fullProductUrl =
    typeof window !== 'undefined'
      ? `${window.location.origin}${productPath}`
      : `https://homedecorfurniture.in${productPath}`;

  // Build the message per specification
  const message = buildProductEnquiryMessage({
    title: product.title,
    id: product.id,
    sku: product.sku,
    price,
    category: categoryName,
    variant: variantStr,
    url: fullProductUrl,
  });

  const fileName = deriveFileName(imageUrl, product.slug || product.id);

  // Step 1: Download / fetch the product image as Blob
  let imageBlob: Blob | null = null;
  try {
    const res = await fetch(imageUrl, { mode: 'cors' });
    if (res.ok) {
      imageBlob = await res.blob();
    }
  } catch (fetchErr) {
    console.warn('[WhatsApp Enquiry] Direct fetch failed (likely cross-origin):', fetchErr);
  }

  // Step 2: Attempt Web Share API with File Attachment
  if (
    imageBlob &&
    typeof navigator !== 'undefined' &&
    typeof navigator.share === 'function' &&
    typeof navigator.canShare === 'function'
  ) {
    try {
      const file = new File([imageBlob], fileName, {
        type: imageBlob.type || 'image/jpeg',
      });

      if (navigator.canShare({ files: [file] })) {
        await navigator.share({
          files: [file],
          title: product.title,
          text: message,
        });
        return; // Successfully shared with image attachment via native share sheet!
      }
    } catch (shareErr: any) {
      if (shareErr?.name === 'AbortError') {
        // User dismissed the native share sheet
        return;
      }
      console.warn('[WhatsApp Enquiry] Web Share failed, switching to direct chat fallback:', shareErr);
    }
  }

  // Step 3: Platform does not support opening a specific chat with direct file attachment
  // Execute closest supported native sharing flow:
  // 1. Download image automatically to the device.
  // 2. Open admin WhatsApp chat with prefilled enquiry details.
  // 3. Explain the limitation clearly to the user.
  if (imageBlob) {
    downloadBlob(imageBlob, fileName);
  } else if (imageUrl) {
    triggerDirectDownload(imageUrl, fileName);
  }

  const waUrl = `https://wa.me/${ADMIN_WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
  if (typeof window !== 'undefined') {
    window.open(waUrl, '_blank', 'noopener,noreferrer');
  }

  showEnquiryNotification(
    `Product image downloaded. Opening WhatsApp chat with admin (${ADMIN_WHATSAPP_DISPLAY}) — please attach the downloaded image.`
  );
}
