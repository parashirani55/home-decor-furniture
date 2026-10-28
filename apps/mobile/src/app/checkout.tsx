import React, { useState, useEffect, useCallback } from 'react';
import {
  StyleSheet,
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  TextInput,
  BackHandler,
  Modal,
  ActivityIndicator,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { FontAwesome6 } from '@expo/vector-icons';
import { useAppContext } from '@/context/AppContext';
import { checkoutApi, ordersApi } from '@/services/api';
import { PrimaryButton, SecondaryButton } from '@/components/ui/Button';
import { sweetAlert } from '@/components/ui/SweetAlert';
import {
  pricing,
  formatCurrency,
  calculateLineTotal,
  calculateOrderSummary,
  parsePrice,
} from '@/services/pricing';

export default function CheckoutScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { cart, cartSubtotal, clearCart, user, isAuthenticated, appliedCoupon, removeCoupon } =
    useAppContext();

  const [fullName, setFullName] = useState(user?.name || '');
  const [email, setEmail] = useState(user?.email || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [street, setStreet] = useState(user?.addresses?.[0]?.street || '');
  const [city, setCity] = useState(user?.addresses?.[0]?.city || 'Rajkot');
  const [postalCode, setPostalCode] = useState(user?.addresses?.[0]?.postalCode || '360002');
  const [loading, setLoading] = useState(false);

  // Confirmed order modal state
  const [confirmedOrder, setConfirmedOrder] = useState<any | null>(null);

  // Populate empty fields from profile
  useEffect(() => {
    if (user) {
      if (!fullName && user.name) setFullName(user.name);
      if (!email && user.email) setEmail(user.email);
      if (!phone && user.phone) setPhone(user.phone);
    }
  }, [user]);

  // Enforce authentication for checkout
  useEffect(() => {
    if (!isAuthenticated) {
      sweetAlert
        .warning(
          'Authentication Required',
          'Please sign in or create an account to reserve and complete your store pickup order. Your bag will be preserved.'
        )
        .then(() => {
          router.replace('/auth/login' as any);
        });
    }
  }, [isAuthenticated]);

  const handleBack = () => {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace('/cart' as any);
    }
  };

  useEffect(() => {
    const onBack = () => {
      handleBack();
      return true;
    };
    const sub = BackHandler.addEventListener('hardwareBackPress', onBack);
    return () => sub.remove();
  }, []);

  // Pricing presentation calculations - identical to cart with zero conflict
  const localSummary = calculateOrderSummary({
    items: cart,
    coupon: appliedCoupon,
    shippingFee: 0,
    taxAmount: 0,
  });

  const displaySubtotal = localSummary.subtotal;
  const displayDiscount = localSummary.discountAmount;
  const displayTotal = localSummary.totalAmount;

  const validateCheckoutDetails = (): string | null => {
    const trimmedName = fullName.trim();
    if (!trimmedName || trimmedName.length < 2) {
      return 'Please enter your full name.';
    }

    const trimmedEmail = email.trim();
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!trimmedEmail || !emailRegex.test(trimmedEmail)) {
      return 'Please enter a valid email address.';
    }

    const trimmedPhone = phone.trim();
    const phoneRegex = /^[0-9+\s\-]{10,15}$/;
    if (!trimmedPhone || !phoneRegex.test(trimmedPhone)) {
      return 'Please enter a valid contact phone number (at least 10 digits).';
    }

    const trimmedStreet = street.trim();
    if (!trimmedStreet || trimmedStreet.length < 3) {
      return 'Please enter your street address or residence details.';
    }

    const trimmedCity = city.trim();
    if (!trimmedCity || trimmedCity.length < 2) {
      return 'Please enter your city.';
    }

    const trimmedPostal = postalCode.trim();
    if (!trimmedPostal || trimmedPostal.length < 5) {
      return 'Please enter a valid postal pincode.';
    }

    if (!cart || cart.length === 0) {
      return 'Your shopping bag is currently empty.';
    }

    return null;
  };

  const handlePlaceOrder = async () => {
    if (loading) return; // Prevent repeated button taps / duplicate order creation

    if (!isAuthenticated) {
      await sweetAlert.warning(
        'Sign In Required',
        'You must be signed in to place an order. Redirecting to login...'
      );
      router.replace('/auth/login' as any);
      return;
    }

    const validationError = validateCheckoutDetails();
    if (validationError) {
      await sweetAlert.error('Validation Error', validationError);
      return;
    }

    setLoading(true);
    try {
      const payload = {
        customerName: fullName.trim(),
        customerEmail: email.trim(),
        customerPhone: phone.trim(),
        shippingAddress: {
          fullName: fullName.trim(),
          phone: phone.trim(),
          street: street.trim(),
          city: city.trim(),
          state: 'Gujarat',
          postalCode: postalCode.trim(),
          deliveryNotes: '[STORE PICKUP ONLY - RAJKOT WORKSHOP]',
        },
        paymentMethod: 'COD',
        couponCode: appliedCoupon?.code || undefined,
        items: cart.map((it: any) => {
          const unitPrice =
            typeof it.numericPrice === 'number'
              ? it.numericPrice
              : typeof it.unitPrice === 'number'
              ? it.unitPrice
              : parsePrice(it.price);
          return {
            productId: it.productId || it.id,
            variantId: it.variantId || undefined,
            variantTitle: it.variantTitle || undefined,
            title: it.title || 'Furniture Piece',
            sku: it.sku || undefined,
            unitPrice: unitPrice,
            price: unitPrice,
            numericPrice: unitPrice,
            quantity: Math.max(1, parseInt(String(it.quantity), 10) || 1),
            totalPrice: calculateLineTotal(unitPrice, it.quantity),
          };
        }),
      };

      const orderResponse = await checkoutApi.placeOrder(payload);
      const createdOrder = orderResponse?.data || orderResponse;

      if (!createdOrder || !createdOrder.orderNumber) {
        throw new Error('Order creation was not confirmed by the server.');
      }

      // Persist to local placed orders cache for immediate availability in Orders tab
      await ordersApi.saveLocalPlacedOrder(createdOrder);

      // Clear cart only after verified backend order creation
      clearCart();
      removeCoupon();

      // Show verified Order Confirmation modal
      setConfirmedOrder(createdOrder);
    } catch (e: any) {
      // Never clear cart on failure; inform user accurately with SweetAlert
      await sweetAlert.error(
        'Order Submission Failed',
        e.message ||
          'We could not submit your order to the server. Please check your network connection and try again.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <View style={[styles.header, { paddingTop: Math.max(insets.top, 12) }]}>
        <TouchableOpacity onPress={handleBack} style={styles.backBtn}>
          <FontAwesome6 name="chevron-left" size={17} color="#252923" />
        </TouchableOpacity>
        <Text style={styles.headerTitle} numberOfLines={1}>
          Store Pickup Checkout
        </Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView
        contentContainerStyle={{
          padding: 16,
          paddingBottom: Math.max(insets.bottom + 90, 110),
        }}
      >
        {/* Gujarat Store Pickup Notice */}
        <View style={styles.storePickupBanner}>
          <View style={styles.storePickupIconBox}>
            <FontAwesome6 name="store" size={15} color="#fff" />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.storePickupBannerTitle}>
              Store Workshop Pickup Only (Rajkot)
            </Text>
            <Text style={styles.storePickupBannerSubtitle}>
              No home delivery. Pick up pieces directly from our Rajkot workshop: Opp.
              Shiv Krupa Weigh Bridge, Khad Pith Grass Market, Bapu Nagar, Rajkot. Zero
              pickup charges!
            </Text>
          </View>
        </View>


        {/* Client Details */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>1. Customer Information</Text>
          <TextInput
            style={styles.input}
            placeholder="Full Name"
            placeholderTextColor="#74776F"
            value={fullName}
            onChangeText={setFullName}
          />
          <TextInput
            style={styles.input}
            placeholder="Email Address"
            placeholderTextColor="#74776F"
            keyboardType="email-address"
            value={email}
            onChangeText={setEmail}
          />
          <TextInput
            style={styles.input}
            placeholder="Phone Number"
            placeholderTextColor="#74776F"
            keyboardType="phone-pad"
            value={phone}
            onChangeText={setPhone}
          />
        </View>

        {/* Delivery Residence */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>2. Customer Billing & Pickup Details</Text>
          <TextInput
            style={styles.input}
            placeholder="Street / Residence Details"
            placeholderTextColor="#74776F"
            value={street}
            onChangeText={setStreet}
          />
          <View style={styles.row}>
            <TextInput
              style={[styles.input, { flex: 1 }]}
              placeholder="City in Gujarat"
              placeholderTextColor="#74776F"
              value={city}
              onChangeText={setCity}
            />
            <TextInput
              style={[styles.input, { flex: 1 }]}
              placeholder="Pincode (360002)"
              placeholderTextColor="#74776F"
              keyboardType="number-pad"
              value={postalCode}
              onChangeText={setPostalCode}
            />
          </View>
        </View>

        {/* Selected Items Summary */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>3. Order Line Items ({cart.length})</Text>
          {cart.map((item: any, idx: number) => {
            const lineTotal = calculateLineTotal(item.numericPrice, item.quantity);
            return (
              <View key={item.id || idx} style={styles.checkoutItemRow}>
                <View style={{ flex: 1, marginRight: 8 }}>
                  <Text style={styles.checkoutItemTitle} numberOfLines={1}>
                    {item.title}
                  </Text>
                  {item.variantTitle ? (
                    <Text style={styles.checkoutItemVariant}>
                      Configuration: {item.variantTitle}
                    </Text>
                  ) : null}
                  <Text style={styles.checkoutItemMeta}>
                    Unit Price: {formatCurrency(item.numericPrice)} × Qty: {item.quantity}
                  </Text>
                </View>
                <Text style={styles.checkoutItemLineTotal}>
                  {formatCurrency(lineTotal)}
                </Text>
              </View>
            );
          })}
        </View>

        {/* Payment Selection - Cash on Delivery Only */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>4. Payment Method</Text>

          <View style={[styles.payOption, styles.payOptionActive]}>
            <View style={styles.payIconBox}>
              <FontAwesome6 name="money-bill-wave" size={16} color="#FFFFFF" />
            </View>
            <View style={{ flex: 1, marginLeft: 12 }}>
              <Text style={styles.payName}>Cash on Delivery (COD)</Text>
              <Text style={styles.payDesc}>
                Pay in cash upon physical workshop inspection in Rajkot
              </Text>
            </View>
            <FontAwesome6 name="circle-check" size={20} color="#173F35" />
          </View>
        </View>

        {/* Summary Card with Order Pricing */}
        <View style={styles.card}>
          <View style={styles.summaryHeaderRow}>
            <Text style={styles.cardTitle}>5. Payable Total Breakdown</Text>
          </View>

          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>Subtotal</Text>
            <Text style={styles.summaryVal}>{formatCurrency(displaySubtotal)}</Text>
          </View>

          {displayDiscount > 0 && (
            <View style={styles.summaryRow}>
              <Text style={[styles.summaryLabel, { color: '#327653' }]}>
                Coupon Discount ({appliedCoupon?.code || 'Applied'})
              </Text>
              <Text style={[styles.summaryVal, { color: '#327653' }]}>
                -{formatCurrency(displayDiscount)}
              </Text>
            </View>
          )}

          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>Store Workshop Pickup (Rajkot)</Text>
            <Text style={[styles.summaryVal, { color: '#327653', fontWeight: '800' }]}>
              FREE / ₹0
            </Text>
          </View>

          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>Applicable Taxes</Text>
            <Text style={styles.summaryVal}>₹0 (Included in Workshop Price)</Text>
          </View>

          <View
            style={[
              styles.summaryRow,
              { borderTopWidth: 1, borderTopColor: '#E7E0D5', paddingTop: 10, marginTop: 4 },
            ]}
          >
            <Text style={[styles.summaryLabel, { fontWeight: '700', color: '#252923' }]}>
              Final Payable Amount
            </Text>
            <Text
              style={[
                styles.summaryVal,
                { fontSize: 18, color: '#173F35', fontWeight: '800' },
              ]}
            >
              {formatCurrency(displayTotal)}
            </Text>
          </View>
        </View>
      </ScrollView>

      {/* Commit Button */}
      <View style={[styles.bottomBar, { paddingBottom: Math.max(insets.bottom, 12) }]}>
        <PrimaryButton
          title={
            loading
              ? 'Confirming Order with Workshop...'
              : `Confirm & Reserve Pickup (${formatCurrency(displayTotal)})`
          }
          size="lg"
          loading={loading}
          disabled={loading}
          onPress={handlePlaceOrder}
          fullWidth
        />
      </View>

      {/* Confirmed Order Modal */}
      <Modal visible={!!confirmedOrder} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={styles.confirmationBox}>
            <View style={styles.confirmHeader}>
              <View style={styles.checkIconWrap}>
                <FontAwesome6 name="check" size={20} color="#FFFFFF" />
              </View>
              <View style={{ flex: 1, marginLeft: 12 }}>
                <Text style={styles.confirmTitle}>Reservation Confirmed!</Text>
                <Text style={styles.confirmSubtitle}>
                  Order #{confirmedOrder?.orderNumber}
                </Text>
              </View>
            </View>

            <ScrollView style={{ maxHeight: 340 }} showsVerticalScrollIndicator={false}>
              <Text style={styles.sectionSubhead}>Reserved Items</Text>
              {(confirmedOrder?.items || []).map((it: any, i: number) => {
                const itemTotal = it.totalPrice || calculateLineTotal(it.unitPrice, it.quantity);
                return (
                  <View key={it.id || i} style={styles.confirmedItemRow}>
                    <View style={{ flex: 1, marginRight: 8 }}>
                      <Text style={styles.confirmedItemTitle} numberOfLines={1}>
                        {it.title}
                      </Text>
                      <Text style={styles.confirmedItemMeta}>
                        {formatCurrency(it.unitPrice)} × {it.quantity}
                      </Text>
                    </View>
                    <Text style={styles.confirmedItemTotal}>
                      {formatCurrency(itemTotal)}
                    </Text>
                  </View>
                );
              })}

              <View style={styles.confirmedPricingBox}>
                <View style={styles.confirmedPriceRow}>
                  <Text style={styles.confirmedPriceLabel}>Subtotal</Text>
                  <Text style={styles.confirmedPriceVal}>
                    {formatCurrency(confirmedOrder?.subtotal)}
                  </Text>
                </View>
                {confirmedOrder?.discountAmount > 0 && (
                  <View style={styles.confirmedPriceRow}>
                    <Text style={[styles.confirmedPriceLabel, { color: '#327653' }]}>
                      Discount
                    </Text>
                    <Text style={[styles.confirmedPriceVal, { color: '#327653' }]}>
                      -{formatCurrency(confirmedOrder?.discountAmount)}
                    </Text>
                  </View>
                )}
                <View style={styles.confirmedPriceRow}>
                  <Text style={styles.confirmedPriceLabel}>Workshop Pickup (Rajkot)</Text>
                  <Text style={[styles.confirmedPriceVal, { color: '#327653' }]}>
                    FREE / ₹0
                  </Text>
                </View>
                <View
                  style={[
                    styles.confirmedPriceRow,
                    { borderTopWidth: 1, borderTopColor: '#E7E0D5', paddingTop: 8, marginTop: 4 },
                  ]}
                >
                  <Text style={[styles.confirmedPriceLabel, { fontWeight: '700', color: '#252923' }]}>
                    Total Payable on Pickup
                  </Text>
                  <Text
                    style={[
                      styles.confirmedPriceVal,
                      { fontSize: 16, fontWeight: '800', color: '#173F35' },
                    ]}
                  >
                    {formatCurrency(confirmedOrder?.totalAmount)}
                  </Text>
                </View>
              </View>

              <View style={styles.workshopInfoBox}>
                <FontAwesome6 name="location-dot" size={13} color="#173F35" />
                <Text style={styles.workshopInfoText}>
                  Pickup Location: Home Decor Furniture Workshop, Opp. Shiv Krupa Weigh Bridge, Khad Pith Grass Market,
                  Bapu Nagar, Rajkot, Gujarat 360002
                </Text>
              </View>
            </ScrollView>

            <View style={styles.confirmActionsRow}>
              <SecondaryButton
                title="Return to Catalog"
                size="md"
                style={{ flex: 1 }}
                onPress={() => {
                  setConfirmedOrder(null);
                  router.replace('/home');
                }}
              />
              <PrimaryButton
                title="View in Orders"
                size="md"
                style={{ flex: 1 }}
                onPress={() => {
                  setConfirmedOrder(null);
                  router.replace('/orders' as any);
                }}
              />
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8F5EF' },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 14,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E7E0D5',
  },
  backBtn: { padding: 6 },
  headerTitle: { fontSize: 18, fontWeight: '700', color: '#252923' },
  storePickupBanner: {
    backgroundColor: '#EBF2EE',
    borderWidth: 1.5,
    borderColor: '#173F35',
    borderRadius: 10,
    padding: 14,
    marginBottom: 16,
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
  },
  storePickupIconBox: {
    width: 34,
    height: 34,
    borderRadius: 8,
    backgroundColor: '#173F35',
    justifyContent: 'center',
    alignItems: 'center',
  },
  storePickupBannerTitle: { fontSize: 13, fontWeight: '800', color: '#173F35' },
  storePickupBannerSubtitle: {
    fontSize: 12,
    color: '#74776F',
    marginTop: 2,
    lineHeight: 17,
  },
  noticeBanner: {
    backgroundColor: '#FFFBEB',
    borderWidth: 1,
    borderColor: '#C49A57',
    borderRadius: 8,
    padding: 12,
    marginBottom: 16,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  noticeBannerText: {
    fontSize: 12,
    color: '#92400E',
    fontWeight: '600',
    flex: 1,
    lineHeight: 16,
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: '#E7E0D5',
    marginBottom: 16,
  },
  cardTitle: { fontSize: 15, fontWeight: '700', color: '#252923', marginBottom: 12 },
  summaryHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  syncingBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  syncingText: {
    fontSize: 11,
    color: '#173F35',
    fontWeight: '600',
  },
  input: {
    borderWidth: 1,
    borderColor: '#E7E0D5',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
    marginBottom: 10,
    backgroundColor: '#FFFFFF',
    color: '#252923',
  },
  row: {
    flexDirection: 'row',
    gap: 10,
  },
  checkoutItemRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#F8F5EF',
  },
  checkoutItemTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: '#252923',
  },
  checkoutItemVariant: {
    fontSize: 11,
    color: '#173F35',
    fontWeight: '600',
    marginTop: 1,
  },
  checkoutItemMeta: {
    fontSize: 11,
    color: '#74776F',
    marginTop: 2,
  },
  checkoutItemLineTotal: {
    fontSize: 13,
    fontWeight: '700',
    color: '#252923',
  },
  payOption: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#E7E0D5',
    marginBottom: 10,
    backgroundColor: '#FFFFFF',
  },
  payOptionActive: {
    borderColor: '#173F35',
    backgroundColor: '#EBF2EE',
  },
  payIconBox: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#173F35',
    justifyContent: 'center',
    alignItems: 'center',
  },
  payName: { fontSize: 14, fontWeight: '600', color: '#252923' },
  payDesc: { fontSize: 12, color: '#74776F', marginTop: 2 },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  summaryLabel: { fontSize: 13, color: '#74776F' },
  summaryVal: { fontSize: 13, fontWeight: '600', color: '#252923' },
  bottomBar: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: '#FFFFFF',
    padding: 16,
    borderTopWidth: 1,
    borderTopColor: '#E7E0D5',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.6)',
    justifyContent: 'center',
    padding: 20,
  },
  confirmationBox: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 20,
    borderWidth: 1,
    borderColor: '#E7E0D5',
  },
  confirmHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
    paddingBottom: 14,
    borderBottomWidth: 1,
    borderBottomColor: '#E7E0D5',
  },
  checkIconWrap: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#327653',
    justifyContent: 'center',
    alignItems: 'center',
  },
  confirmTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: '#252923',
  },
  confirmSubtitle: {
    fontSize: 13,
    fontWeight: '700',
    color: '#173F35',
    marginTop: 2,
  },
  sectionSubhead: {
    fontSize: 12,
    fontWeight: '700',
    color: '#252923',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 8,
  },
  confirmedItemRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 6,
    borderBottomWidth: 1,
    borderBottomColor: '#F8F5EF',
  },
  confirmedItemTitle: {
    fontSize: 12,
    fontWeight: '700',
    color: '#252923',
  },
  confirmedItemMeta: {
    fontSize: 11,
    color: '#74776F',
    marginTop: 1,
  },
  confirmedItemTotal: {
    fontSize: 12,
    fontWeight: '700',
    color: '#252923',
  },
  confirmedPricingBox: {
    backgroundColor: '#F8F5EF',
    borderRadius: 8,
    padding: 12,
    marginTop: 12,
    borderWidth: 1,
    borderColor: '#E7E0D5',
  },
  confirmedPriceRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 4,
  },
  confirmedPriceLabel: {
    fontSize: 12,
    color: '#74776F',
  },
  confirmedPriceVal: {
    fontSize: 12,
    fontWeight: '700',
    color: '#252923',
  },
  workshopInfoBox: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
    backgroundColor: '#EBF2EE',
    borderRadius: 8,
    padding: 10,
    marginTop: 12,
    borderWidth: 1,
    borderColor: '#173F35',
  },
  workshopInfoText: {
    fontSize: 11,
    color: '#173F35',
    lineHeight: 15,
    flex: 1,
  },
  confirmActionsRow: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 16,
  },
});
