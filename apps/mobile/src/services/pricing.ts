/**
 * Home Decor Furniture App - Unified Pricing Service
 *
 * Authoritative presentation & calculation service ensuring identical pricing
 * across Cart, Checkout, Order Confirmation, Order History, and Order Details.
 *
 * Rules:
 *  - Line-item subtotal = Unit price × Quantity
 *  - Order total = Subtotal − Valid discounts + Applicable taxes + Applicable shipping charges
 *  - All calculations rounded to 2 decimal places to prevent floating-point errors.
 */

export interface LineItem {
  id?: string;
  productId?: string;
  variantId?: string | null;
  title?: string;
  variantTitle?: string;
  sku?: string;
  unitPrice?: number;
  numericPrice?: number;
  price?: string | number;
  quantity?: number;
  totalPrice?: number;
}

export interface CouponDiscount {
  code: string;
  discountAmount?: number;
  discountType?: 'PERCENTAGE' | 'FIXED' | string;
  discountValue?: number;
  minOrderAmount?: number;
  maxDiscount?: number | null;
}

export interface OrderPricingSummary {
  subtotal: number;
  discountAmount: number;
  shippingFee: number;
  taxAmount: number;
  totalAmount: number;
  itemCount: number;
  currency: string;
}

/**
 * Safely parses any price value (number or string with currency symbols, commas)
 * into a valid float. Returns 0 if invalid or negative.
 */
export function parsePrice(val: any): number {
  if (val === null || val === undefined) return 0;
  if (typeof val === 'number') {
    return isNaN(val) || !isFinite(val) ? 0 : Math.max(0, val);
  }
  const clean = String(val).replace(/[^0-9.-]+/g, '');
  const parsed = parseFloat(clean);
  return isNaN(parsed) || !isFinite(parsed) ? 0 : Math.max(0, parsed);
}

/**
 * Rounds a number safely to 2 decimal places to avoid IEEE 754 precision issues.
 */
export function roundToCurrency(amount: number): number {
  return Math.round((amount + Number.EPSILON) * 100) / 100;
}

/**
 * Formats numeric values into standard Indian Rupee notation (e.g. ₹12,500).
 */
export function formatCurrency(amount: number | string | null | undefined): string {
  const num = parsePrice(amount);
  return `₹${Math.round(num).toLocaleString('en-IN')}`;
}

/**
 * Formats with decimals if needed (e.g. ₹12,500.50).
 */
export function formatCurrencyExact(amount: number | string | null | undefined): string {
  const num = parsePrice(amount);
  return `₹${num.toLocaleString('en-IN', { minimumFractionDigits: 0, maximumFractionDigits: 2 })}`;
}

/**
 * Calculates the line-item total: Unit Price × Quantity.
 */
export function calculateLineTotal(unitPrice: number | string, quantity: number | string = 1): number {
  const p = parsePrice(unitPrice);
  const q = Math.max(1, parseInt(String(quantity), 10) || 1);
  return roundToCurrency(p * q);
}

/**
 * Calculates the subtotal for a collection of cart or order line items.
 */
export function calculateSubtotal(items: any[] = []): number {
  if (!Array.isArray(items) || items.length === 0) return 0;
  const rawSum = items.reduce((acc, item) => {
    const unitPrice =
      typeof item.unitPrice === 'number'
        ? item.unitPrice
        : typeof item.numericPrice === 'number'
        ? item.numericPrice
        : parsePrice(item.price);
    const qty = Math.max(1, parseInt(String(item.quantity), 10) || 1);
    return acc + calculateLineTotal(unitPrice, qty);
  }, 0);
  return roundToCurrency(rawSum);
}

/**
 * Calculates total item count across all lines.
 */
export function calculateTotalCount(items: any[] = []): number {
  if (!Array.isArray(items)) return 0;
  return items.reduce((acc, item) => {
    const qty = Math.max(1, parseInt(String(item.quantity), 10) || 1);
    return acc + qty;
  }, 0);
}

/**
 * Calculates valid discount amount from a coupon object against a given subtotal.
 */
export function calculateCouponDiscount(coupon: CouponDiscount | null | undefined, subtotal: number): number {
  if (!coupon) return 0;
  const sub = roundToCurrency(subtotal);

  // Check minimum order requirement
  if (coupon.minOrderAmount && sub < coupon.minOrderAmount) {
    return 0;
  }

  // Pre-calculated discount amount from backend validation
  if (typeof coupon.discountAmount === 'number' && coupon.discountAmount > 0) {
    return Math.min(sub, roundToCurrency(coupon.discountAmount));
  }

  // Calculation from discountType and discountValue
  if (coupon.discountType === 'PERCENTAGE' && typeof coupon.discountValue === 'number') {
    let disc = (sub * coupon.discountValue) / 100;
    if (coupon.maxDiscount && disc > coupon.maxDiscount) {
      disc = coupon.maxDiscount;
    }
    return Math.min(sub, roundToCurrency(disc));
  }

  if (coupon.discountType === 'FIXED' && typeof coupon.discountValue === 'number') {
    return Math.min(sub, roundToCurrency(coupon.discountValue));
  }

  return 0;
}

/**
 * Computes complete authoritative order pricing summary.
 */
export function calculateOrderSummary(params: {
  items: any[];
  coupon?: CouponDiscount | null;
  shippingFee?: number;
  taxAmount?: number;
}): OrderPricingSummary {
  const { items = [], coupon = null, shippingFee = 0, taxAmount = 0 } = params;
  const subtotal = calculateSubtotal(items);
  const discountAmount = calculateCouponDiscount(coupon, subtotal);
  const cleanShipping = roundToCurrency(Math.max(0, shippingFee));
  const cleanTax = roundToCurrency(Math.max(0, taxAmount));
  const taxable = Math.max(0, subtotal - discountAmount);
  const totalAmount = roundToCurrency(taxable + cleanShipping + cleanTax);
  const itemCount = calculateTotalCount(items);

  return {
    subtotal,
    discountAmount,
    shippingFee: cleanShipping,
    taxAmount: cleanTax,
    totalAmount,
    itemCount,
    currency: 'INR',
  };
}

/**
 * Checks whether two total amounts differ materially (beyond standard precision).
 */
export function haveTotalsMateriallyChanged(totalA: number, totalB: number, threshold = 1): boolean {
  return Math.abs(roundToCurrency(totalA) - roundToCurrency(totalB)) >= threshold;
}

export const pricing = {
  parsePrice,
  roundToCurrency,
  formatCurrency,
  formatCurrencyExact,
  calculateLineTotal,
  calculateSubtotal,
  calculateTotalCount,
  calculateCouponDiscount,
  calculateOrderSummary,
  haveTotalsMateriallyChanged,
};

export default pricing;
