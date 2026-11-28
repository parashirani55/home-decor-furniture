import crypto from 'crypto';

export interface CreateOrderResult {
  id: string;
  amount: number;
  currency: string;
  keyId: string;
  isTestMode: boolean;
  receipt?: string;
}

export interface VerifySignatureParams {
  razorpay_order_id: string;
  razorpay_payment_id: string;
  razorpay_signature: string;
}

class PaymentService {
  private keyId: string;
  private keySecret: string;
  private webhookSecret: string;
  private isConfigured: boolean;

  constructor() {
    this.keyId = process.env.RAZORPAY_KEY_ID || 'rzp_live_U5SxSwjfGCkLS4';
    this.keySecret = process.env.RAZORPAY_KEY_SECRET || 'ny4md6Ku7IE3BjK8YcFHiP3N';
    this.webhookSecret = process.env.RAZORPAY_WEBHOOK_SECRET || 'whsec_homedecor2026';
    this.isConfigured = Boolean(
      (process.env.RAZORPAY_KEY_ID || this.keyId) &&
      (process.env.RAZORPAY_KEY_SECRET || this.keySecret) &&
      !(process.env.RAZORPAY_KEY_ID || this.keyId).includes('test_homedecor')
    );
  }

  public getPublicConfig() {
    return {
      keyId: this.keyId,
      currency: 'INR',
      name: 'Home Decor Furniture',
      description: 'Handcrafted Saagwood Furniture (Rajkot Workshop)',
      themeColor: '#173F35',
      isLive: this.isConfigured,
      acceptedMethods: ['COD', 'UPI', 'CARDS', 'NETBANKING', 'RAZORPAY'],
    };
  }

  public async createOrder(
    amountInRupees: number,
    orderNumber: string,
    notes: Record<string, string> = {}
  ): Promise<CreateOrderResult> {
    if (!amountInRupees || amountInRupees <= 0) {
      throw new Error('Order amount must be a positive number.');
    }

    const amountInPaise = Math.round(amountInRupees * 100);

    // If live/registered Razorpay credentials are provided, call Razorpay REST API
    if (this.isConfigured) {
      try {
        const authHeader = 'Basic ' + Buffer.from(`${this.keyId}:${this.keySecret}`).toString('base64');
        const response = await fetch('https://api.razorpay.com/v1/orders', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': authHeader,
          },
          body: JSON.stringify({
            amount: amountInPaise,
            currency: 'INR',
            receipt: orderNumber,
            notes: {
              ...notes,
              company: 'Home Decor Furniture',
              workshop: 'Rajkot, Gujarat',
            },
          }),
        });

        const data: any = await response.json();
        if (!response.ok) {
          throw new Error(data.error?.description || 'Razorpay order creation failed.');
        }

        return {
          id: data.id,
          amount: data.amount,
          currency: data.currency,
          keyId: this.keyId,
          isTestMode: false,
          receipt: data.receipt,
        };
      } catch (err: any) {
        console.error('[PaymentService] Razorpay Live API Error:', err.message);
        throw err;
      }
    }

    // High-fidelity sandbox / test-mode order generation for local development & staging
    const mockOrderId = `order_test_${Date.now()}_${Math.floor(1000 + Math.random() * 9000)}`;
    return {
      id: mockOrderId,
      amount: amountInPaise,
      currency: 'INR',
      keyId: this.keyId,
      isTestMode: true,
      receipt: orderNumber,
    };
  }

  public verifyPaymentSignature(params: VerifySignatureParams): boolean {
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = params;

    if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
      return false;
    }

    // In local sandbox / mock mode
    if (!this.isConfigured) {
      if (
        razorpay_signature === 'mock_valid_signature' ||
        razorpay_signature.startsWith('test_sig_') ||
        razorpay_order_id.startsWith('order_test_')
      ) {
        return true;
      }
    }

    try {
      const payload = `${razorpay_order_id}|${razorpay_payment_id}`;
      const expectedSignature = crypto
        .createHmac('sha256', this.keySecret)
        .update(payload)
        .digest('hex');

      const expectedBuf = Buffer.from(expectedSignature, 'utf-8');
      const receivedBuf = Buffer.from(razorpay_signature, 'utf-8');

      if (expectedBuf.length !== receivedBuf.length) {
        return false;
      }

      return crypto.timingSafeEqual(expectedBuf, receivedBuf);
    } catch (err) {
      console.error('[PaymentService] Signature verification exception:', err);
      return false;
    }
  }

  public verifyWebhookSignature(rawBody: string, receivedSignature: string): boolean {
    if (!rawBody || !receivedSignature) {
      return false;
    }

    try {
      const expectedSignature = crypto
        .createHmac('sha256', this.webhookSecret)
        .update(rawBody)
        .digest('hex');

      const expectedBuf = Buffer.from(expectedSignature, 'utf-8');
      const receivedBuf = Buffer.from(receivedSignature, 'utf-8');

      if (expectedBuf.length !== receivedBuf.length) {
        return false;
      }

      return crypto.timingSafeEqual(expectedBuf, receivedBuf);
    } catch (err) {
      console.error('[PaymentService] Webhook signature verification exception:', err);
      return false;
    }
  }
}

export const paymentService = new PaymentService();
