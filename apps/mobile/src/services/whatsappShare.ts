/**
 * Home Decor Furniture – WhatsApp Direct Product Enquiry Service
 *
 * Implements "Enquire on WhatsApp" with actual product image attachment:
 * 1. Resolves and downloads the product's primary image to the local cache.
 * 2. Prepares formatted product details according to the required enquiry template.
 * 3. Invokes native OS sharing (Android Intent / iOS UIActivityViewController) with
 *    the local file:// URI so WhatsApp receives the actual image attachment along with
 *    the product details message as caption.
 * 4. Falls back gracefully to direct wa.me chat to the configured admin WhatsApp number
 *    (+91 76003 20003) if file attachment is unavailable.
 */

import { Share, Platform, Linking, Alert } from 'react-native';
import * as FileSystemLegacy from 'expo-file-system/legacy';
import { normalizeImageUrl } from './api';
import { formatCurrency } from './pricing';
import BRAND from '../constants/brand';

// ─── Types ───────────────────────────────────────────────────────────────────

export interface EnquireProductParams {
  /** Full product object from the backend */
  product: any;
  /** Currently selected variant, if any */
  selectedVariant?: any | null;
  /** Resolved numeric price (already accounts for variant pricing) */
  numericPrice?: number;
  /** Index of the currently active gallery image (0-based) */
  activeImageIndex?: number;
  /** Resolved gallery image URL list (already normalized) */
  galleryImages?: string[];
}

export type ShareProductParams = EnquireProductParams;

// ─── Helpers ─────────────────────────────────────────────────────────────────

/**
 * Derives the best product image URL to share, preferring the active variant
 * image when one is selected.
 */
function resolveShareImageUrl(params: EnquireProductParams): string {
  const { product, selectedVariant, activeImageIndex = 0, galleryImages = [] } = params;

  // Prefer variant-specific image when a variant is selected
  if (selectedVariant?.imageUrl) {
    const normalized = normalizeImageUrl(selectedVariant.imageUrl);
    if (normalized) return normalized;
  }

  // Use the currently active gallery image
  if (galleryImages.length > 0 && galleryImages[activeImageIndex]) {
    return galleryImages[activeImageIndex];
  }

  // Primary product image
  if (product?.image) {
    return normalizeImageUrl(product.image);
  }

  // First image in images array
  if (Array.isArray(product?.images) && product.images.length > 0) {
    const first = product.images[0];
    return normalizeImageUrl(typeof first === 'string' ? first : first?.url);
  }

  return '';
}

/**
 * Derives the canonical product URL for sharing/enquiry.
 */
function resolveProductUrl(product: any): string {
  const base = BRAND.website.replace(/\/$/, '');
  const idOrSlug = product?.slug || product?.id;
  if (idOrSlug) {
    return `${base}/products/${idOrSlug}`;
  }
  return base;
}

/**
 * Builds the standardized WhatsApp enquiry message.
 */
export function buildProductEnquiryMessage(params: EnquireProductParams): string {
  const { product, selectedVariant, numericPrice } = params;

  const productName = product?.title || product?.name || 'Furniture Piece';
  const productId = product?.sku || product?.id || 'N/A';

  let priceStr: string | null = null;
  if (numericPrice && numericPrice > 0) {
    priceStr = formatCurrency(numericPrice);
  } else if (product?.price) {
    priceStr = formatCurrency(product.price);
  } else if (product?.salePrice || product?.basePrice) {
    priceStr = formatCurrency(product.salePrice || product.basePrice);
  }

  const categoryStr =
    product?.category?.name ||
    (typeof product?.category === 'string' ? product.category : null) ||
    'Furniture';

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

  const productUrl = resolveProductUrl(product);

  const lines: string[] = [
    'Hello, I am interested in this product.',
    '',
    `Product Name: ${productName}`,
    `Product ID: ${productId}`,
    priceStr ? `Price: ${priceStr}` : null,
    `Category: ${categoryStr}`,
    variantStr ? `Variant: ${variantStr}` : null,
    `Product Link: ${productUrl}`,
    '',
    'Please share more details about availability and pricing.',
  ].filter((line) => line !== null) as string[];

  return lines.join('\n');
}

/**
 * Derives a safe file name from the image URL.
 */
function deriveFileName(imageUrl: string, fallbackSlug?: string): string {
  try {
    const urlPath = new URL(imageUrl).pathname;
    const segments = urlPath.split('/');
    const last = segments[segments.length - 1];
    if (last && /\.(jpe?g|png|webp|gif)$/i.test(last)) return last;
  } catch {
    // not a valid URL — fall through
  }
  const clean = (fallbackSlug || 'hdf_product').replace(/[^a-zA-Z0-9_-]/g, '_');
  return `${clean}_${Date.now()}.jpg`;
}

/**
 * Downloads a remote image to the app's cache directory and returns the local
 * `file://` URI. Throws if download fails or the result is invalid.
 */
async function downloadImageToCache(imageUrl: string, fallbackSlug?: string): Promise<string> {
  const cacheDir = FileSystemLegacy.cacheDirectory;
  if (!cacheDir) {
    throw new Error('Cache directory not available on this platform.');
  }

  const fileName = deriveFileName(imageUrl, fallbackSlug);
  const localUri = `${cacheDir}hdf_enquiry_${fileName}`;

  // Remove stale cached file if it exists so we always get a fresh copy
  const info = await FileSystemLegacy.getInfoAsync(localUri);
  if (info.exists) {
    await FileSystemLegacy.deleteAsync(localUri, { idempotent: true });
  }

  const result = await FileSystemLegacy.downloadAsync(imageUrl, localUri);

  if (!result?.uri) {
    throw new Error('Image download returned no URI.');
  }

  // Validate the downloaded file is non-empty
  const downloaded = await FileSystemLegacy.getInfoAsync(result.uri);
  if (!downloaded.exists || (downloaded as any).size === 0) {
    throw new Error('Downloaded image file is empty or missing.');
  }

  return result.uri;
}

/**
 * Opens a WhatsApp deep-link with the product enquiry message prefilled.
 * Used as the direct fallback to the configured admin WhatsApp number.
 */
async function fallbackWhatsAppText(message: string): Promise<void> {
  const waNumber = BRAND.whatsapp.replace(/[^0-9]/g, '');
  const waUrl = `https://wa.me/${waNumber}?text=${encodeURIComponent(message)}`;
  const canOpen = await Linking.canOpenURL(waUrl);
  if (canOpen) {
    await Linking.openURL(waUrl);
  } else {
    // WhatsApp not installed — show text share sheet
    await Share.share({ message });
  }
}

// ─── Main Exports ────────────────────────────────────────────────────────────

/**
 * Enquires on WhatsApp with the actual product image attached:
 * 1. Downloads the selected product's primary image.
 * 2. Prepares all product details into the standardized enquiry template.
 * 3. Uses native sharing so WhatsApp receives the file attachment directly.
 * 4. Falls back to direct wa.me admin chat if attachment is not supported.
 */
export async function enquireOnWhatsApp(params: EnquireProductParams): Promise<void> {
  const message = buildProductEnquiryMessage(params);
  const imageUrl = resolveShareImageUrl(params);
  const adminPhone = BRAND.whatsapp;

  // ── Stage 1: Attempt native image attachment share ─────────────────────────
  if (imageUrl) {
    try {
      const localUri = await downloadImageToCache(
        imageUrl,
        params.product?.slug || params.product?.id
      );

      // React Native Share accepts `url` for the file attachment.
      // On Android this becomes EXTRA_STREAM in the Intent.
      // On iOS it goes into the NSExtensionItem attachment list.
      const sharePayload =
        Platform.OS === 'ios'
          ? { url: localUri, message }
          : { url: localUri, message, title: params.product?.title || BRAND.name };

      const result = await Share.share(sharePayload, {
        dialogTitle: `Enquire on WhatsApp (${adminPhone})`,
        subject: `Enquiry: ${params.product?.title || BRAND.name}`,
      });

      // Clean up cached image after sharing (best effort)
      FileSystemLegacy.deleteAsync(localUri, { idempotent: true }).catch(() => {});

      if (result.action === Share.sharedAction) {
        return; // success
      }
      return;
    } catch (downloadError: any) {
      console.warn('[WhatsApp Enquiry] Image download/share failed:', downloadError?.message);
    }
  }

  // ── Stage 2: Direct WhatsApp admin chat fallback ───────────────────────────
  try {
    await fallbackWhatsAppText(message);
  } catch (fallbackError: any) {
    console.warn('[WhatsApp Enquiry] Text fallback failed:', fallbackError?.message);
    try {
      await Share.share({ message });
    } catch {
      Alert.alert(
        'Enquiry Unavailable',
        'Unable to open WhatsApp on this device.',
        [{ text: 'OK' }]
      );
    }
  }
}

// Aliases for seamless backward compatibility
export const shareProductOnWhatsApp = enquireOnWhatsApp;
export const openWhatsAppEnquiry = enquireOnWhatsApp;
export default enquireOnWhatsApp;
