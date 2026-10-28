import React, { useState, useEffect } from 'react';
import {
  StyleSheet,
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Image,
  TextInput,
  Alert,
  Linking,
  BackHandler,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { FontAwesome6, FontAwesome } from '@expo/vector-icons';
import { useAppContext } from '@/context/AppContext';
import { couponsApi } from '@/services/api';
import BottomNavBar from '@/components/BottomNavBar';
import { PrimaryButton, SecondaryButton, WhatsAppButton } from '@/components/ui/Button';
import { sweetAlert } from '@/components/ui/SweetAlert';
import { pricing, formatCurrency, calculateLineTotal, calculateOrderSummary } from '@/services/pricing';

export default function CartScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const {
    cart,
    updateQuantity,
    removeFromCart,
    cartSubtotal,
    cartCount,
    appliedCoupon,
    applyCoupon,
    removeCoupon,
  } = useAppContext();

  const [couponCode, setCouponCode] = useState(appliedCoupon?.code || '');
  const [validatingCoupon, setValidatingCoupon] = useState(false);

  const handleBack = () => {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace('/home');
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

  // Sync coupon code input if appliedCoupon changes in context
  useEffect(() => {
    if (appliedCoupon?.code) {
      setCouponCode(appliedCoupon.code);
    }
  }, [appliedCoupon]);

  const handleApplyCoupon = async () => {
    const trimmed = couponCode.trim().toUpperCase();
    if (!trimmed) return;

    setValidatingCoupon(true);

    try {
      const couponData = await couponsApi.validateCoupon(trimmed, cartSubtotal);
      if (couponData && (couponData.discountAmount !== undefined || (couponData as any).value !== undefined)) {
        const discountAmt = couponData.discountAmount || (couponData as any).value || 0;
        applyCoupon({
          code: couponData.code || trimmed,
          discountAmount: discountAmt,
          discountType: couponData.type || (couponData as any).discountType,
          discountValue: (couponData as any).discountValue || (couponData as any).value,
        });

        await sweetAlert.success(
          'Coupon Applied!',
          `Code ${couponData.code || trimmed} applied! You saved ${formatCurrency(discountAmt)}.`
        );
      } else {
        throw new Error('Coupon not applicable for this cart amount.');
      }
    } catch (e: any) {
      removeCoupon();
      await sweetAlert.warning(
        'Coupon Notice',
        e.message || 'Invalid coupon code or minimum order requirement not met.'
      );
    } finally {
      setValidatingCoupon(false);
    }
  };

  const handleRemoveCoupon = () => {
    removeCoupon();
    setCouponCode('');
  };

  // Calculate pricing breakdown using unified service
  const orderSummary = calculateOrderSummary({
    items: cart,
    coupon: appliedCoupon,
    shippingFee: 0,
    taxAmount: 0,
  });

  const discount = orderSummary.discountAmount;
  const grandTotal = orderSummary.totalAmount;

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={[styles.header, { paddingTop: Math.max(insets.top, 12) }]}>
        <TouchableOpacity onPress={handleBack} style={styles.backBtn}>
          <FontAwesome6 name="chevron-left" size={17} color="#252923" />
        </TouchableOpacity>
        <Text style={styles.headerTitle} numberOfLines={1}>Shopping Bag ({cartCount})</Text>
        <View style={{ width: 40 }} />
      </View>

      {cart.length === 0 ? (
        <>
        <View style={styles.emptyContainer}>
          <Image
            source={require('../../assets/home-decor-logo.png')}
            style={styles.emptyLogo}
            resizeMode="contain"
          />
          <Text style={styles.emptyTitle}>Your Shopping Bag is Empty</Text>
          <Text style={styles.emptySubtitle}>Explore handcrafted solid Saagwood furniture</Text>
          <PrimaryButton
            title="Browse Furniture Catalog"
            size="md"
            onPress={() => router.replace('/home')}
            style={{ marginTop: 8 }}
          />
        </View>
        <BottomNavBar />
        </>
      ) : (
        <ScrollView contentContainerStyle={{ paddingBottom: Math.max(insets.bottom + 110, 140) }}>
          {/* Store Pickup Banner */}
          <View style={styles.perkBanner}>
            <FontAwesome6 name="store" size={14} color="#173F35" />
            <Text style={styles.perkText}>
              Direct Store Pickup from Rajkot Workshop (FREE / ₹0 Pickup Fee)
            </Text>
          </View>

          {/* Cart Item Cards */}
          <View style={styles.itemsList}>
            {cart.map((item: any) => {
              const lineTotal = calculateLineTotal(item.numericPrice, item.quantity);
              return (
                <View key={item.id} style={styles.itemCard}>
                  <Image source={{ uri: item.image }} style={styles.itemImage} resizeMode="contain" />

                  <View style={styles.itemDetails}>
                    <Text style={styles.itemTitle} numberOfLines={1}>{item.title}</Text>
                    {item.variantTitle ? (
                      <View style={styles.variantBadge}>
                        <FontAwesome6 name="layer-group" size={10} color="#173F35" />
                        <Text style={styles.variantBadgeText}>{item.variantTitle}</Text>
                      </View>
                    ) : null}
                    <Text style={styles.itemMaterial}>{item.material || 'Solid Saagwood'}</Text>

                    {/* Unit price and quantity calculation */}
                    <View style={styles.itemPricingRow}>
                      <Text style={styles.itemPrice}>{formatCurrency(item.numericPrice)}</Text>
                      {item.quantity > 1 && (
                        <Text style={styles.lineSubtotal}>
                          ({item.quantity} × {formatCurrency(item.numericPrice)} = {formatCurrency(lineTotal)})
                        </Text>
                      )}
                    </View>

                    {/* Quantity Stepper */}
                    <View style={styles.actionRow}>
                      <View style={styles.stepper}>
                        <TouchableOpacity
                          style={styles.stepBtn}
                          onPress={() => updateQuantity(item.id, item.quantity - 1)}
                        >
                          <FontAwesome6 name="minus" size={11} color="#252923" />
                        </TouchableOpacity>
                        <Text style={styles.stepQty}>{item.quantity}</Text>
                        <TouchableOpacity
                          style={styles.stepBtn}
                          onPress={() => updateQuantity(item.id, item.quantity + 1)}
                        >
                          <FontAwesome6 name="plus" size={11} color="#252923" />
                        </TouchableOpacity>
                      </View>

                      <TouchableOpacity onPress={() => removeFromCart(item.id)}>
                        <FontAwesome6 name="trash-can" size={15} color="#B84040" />
                      </TouchableOpacity>
                    </View>
                  </View>
                </View>
              );
            })}
          </View>

          {/* Coupon Input / Active Coupon */}
          <View style={styles.couponContainer}>
            <Text style={styles.sectionHeading}>Discount Coupon Code</Text>
            {appliedCoupon ? (
              <View style={styles.activeCouponBox}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, flex: 1 }}>
                  <FontAwesome6 name="tag" size={14} color="#327653" />
                  <View style={{ flex: 1 }}>
                    <Text style={styles.activeCouponCode}>{appliedCoupon.code} Applied</Text>
                    <Text style={styles.activeCouponSavings}>
                      Saving {formatCurrency(discount)} on this reservation
                    </Text>
                  </View>
                </View>
                <TouchableOpacity onPress={handleRemoveCoupon} style={styles.removeCouponBtn}>
                  <Text style={styles.removeCouponText}>Remove</Text>
                </TouchableOpacity>
              </View>
            ) : (
              <View style={styles.couponRow}>
                <TextInput
                  placeholder="Enter coupon code"
                  placeholderTextColor="#74776F"
                  value={couponCode}
                  onChangeText={setCouponCode}
                  autoCapitalize="characters"
                  style={styles.couponInput}
                />
                <SecondaryButton
                  title={validatingCoupon ? 'Checking...' : 'Apply'}
                  size="sm"
                  onPress={handleApplyCoupon}
                />
              </View>
            )}
          </View>

          {/* Price Breakdown */}
          <View style={styles.breakdownCard}>
            <Text style={styles.sectionHeading}>Order Breakdown</Text>

            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>Subtotal</Text>
              <Text style={styles.summaryValue}>{formatCurrency(cartSubtotal)}</Text>
            </View>

            {discount > 0 && (
              <View style={styles.summaryRow}>
                <Text style={[styles.summaryLabel, { color: '#327653' }]}>
                  Coupon Discount ({appliedCoupon?.code})
                </Text>
                <Text style={[styles.summaryValue, { color: '#327653' }]}>
                  -{formatCurrency(discount)}
                </Text>
              </View>
            )}

            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>Store Pickup (Rajkot Workshop)</Text>
              <Text style={[styles.summaryValue, { color: '#327653', fontWeight: '800' }]}>
                FREE / ₹0
              </Text>
            </View>

            <View style={[styles.summaryRow, styles.totalRow]}>
              <Text style={styles.totalLabel}>Total Payable</Text>
              <Text style={[styles.totalValue, { color: '#173F35' }]}>{formatCurrency(grandTotal)}</Text>
            </View>

            {/* Warranty & Service Policy Notice */}
            <View style={{ marginTop: 12, padding: 10, backgroundColor: '#F8F5EF', borderRadius: 8, borderWidth: 1, borderColor: '#E7E0D5' }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 2 }}>
                <FontAwesome6 name="shield-halved" size={12} color="#173F35" />
                <Text style={{ fontSize: 11, fontWeight: '700', color: '#252923' }}>Service Policy Notice</Text>
              </View>
              <Text style={{ fontSize: 11, color: '#74776F', lineHeight: 15 }}>
                No warranty provided on products. 6 months service support provided within Rajkot; chargeable thereafter.
              </Text>
            </View>

            {/* WhatsApp Assistance Button */}
            <WhatsAppButton
              title="Inquire on WhatsApp (+91 76003 20003)"
              size="md"
              onPress={() => Linking.openURL('https://wa.me/917600320003?text=Namaste%20Home%20Decor%20Furniture%2C%20I%20have%20an%20enquiry%20regarding%20store%20pickup%20at%20Rajkot%20workshop.')}
              fullWidth
              style={{ marginTop: 14 }}
            />
          </View>
        </ScrollView>
      )}

      {/* Floating Bottom Checkout Bar */}
      {cart.length > 0 && (
        <View style={[styles.bottomBar, { paddingBottom: Math.max(insets.bottom, 12) }]}>
          <View style={{ flex: 1, marginRight: 12 }}>
            <Text style={styles.barLabel}>Total Valuation</Text>
            <Text style={[styles.barPrice, { color: '#173F35' }]} numberOfLines={1}>{formatCurrency(grandTotal)}</Text>
          </View>
          <PrimaryButton
            title="Store Pickup Checkout"
            size="md"
            iconName="arrow-right"
            iconType="fa6"
            iconPosition="right"
            onPress={() => router.push('/checkout' as any)}
          />
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8F5EF',
  },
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
  backBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: '#F8F5EF',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E7E0D5',
  },
  headerTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#252923',
    letterSpacing: 0.3,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 30,
  },
  emptyLogo: {
    width: 90,
    height: 90,
    marginBottom: 4,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#252923',
    marginTop: 18,
  },
  emptySubtitle: {
    fontSize: 13,
    color: '#74776F',
    marginTop: 6,
    marginBottom: 24,
    textAlign: 'center',
  },
  browseBtn: {
    backgroundColor: '#173F35',
    paddingHorizontal: 22,
    paddingVertical: 12,
    borderRadius: 6,
  },
  browseBtnText: {
    color: '#FFFFFF',
    fontWeight: '700',
    fontSize: 13,
    letterSpacing: 0.5,
    textTransform: 'uppercase',
  },
  perkBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: '#EBF2EE',
    marginHorizontal: 16,
    marginTop: 16,
    marginBottom: 8,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#173F35',
  },
  perkText: {
    fontSize: 12,
    color: '#173F35',
    fontWeight: '600',
    flex: 1,
  },
  itemsList: {
    paddingHorizontal: 16,
    marginTop: 10,
  },
  itemCard: {
    flexDirection: 'row',
    backgroundColor: '#FFFFFF',
    borderRadius: 8,
    padding: 12,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#E7E0D5',
  },
  itemImage: {
    width: 86,
    height: 86,
    borderRadius: 6,
    backgroundColor: '#F8F5EF',
  },
  itemDetails: {
    flex: 1,
    marginLeft: 14,
    justifyContent: 'space-between',
  },
  itemTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#252923',
  },
  itemMaterial: {
    fontSize: 11,
    color: '#74776F',
  },
  itemPrice: {
    fontSize: 15,
    fontWeight: '700',
    color: '#173F35',
  },
  actionRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 6,
  },
  stepper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F8F5EF',
    borderRadius: 4,
    borderWidth: 1,
    borderColor: '#E7E0D5',
  },
  stepBtn: {
    width: 28,
    height: 28,
    justifyContent: 'center',
    alignItems: 'center',
  },
  stepQty: {
    fontSize: 12,
    fontWeight: '700',
    color: '#252923',
    paddingHorizontal: 10,
  },
  couponContainer: {
    marginHorizontal: 16,
    marginTop: 10,
    backgroundColor: '#FFFFFF',
    borderRadius: 8,
    padding: 16,
    borderWidth: 1,
    borderColor: '#E7E0D5',
  },
  sectionHeading: {
    fontSize: 13,
    fontWeight: '700',
    color: '#252923',
    marginBottom: 10,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  couponRow: {
    flexDirection: 'row',
    gap: 10,
  },
  couponInput: {
    flex: 1,
    height: 42,
    backgroundColor: '#FFFFFF',
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#E7E0D5',
    paddingHorizontal: 12,
    fontSize: 13,
    color: '#252923',
  },
  applyBtn: {
    backgroundColor: '#173F35',
    paddingHorizontal: 18,
    borderRadius: 4,
    justifyContent: 'center',
    alignItems: 'center',
  },
  applyBtnText: {
    color: '#FFFFFF',
    fontWeight: '700',
    fontSize: 12,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  couponSuccess: {
    fontSize: 12,
    color: '#327653',
    fontWeight: '600',
    marginTop: 8,
  },
  breakdownCard: {
    marginHorizontal: 16,
    marginTop: 12,
    backgroundColor: '#FFFFFF',
    borderRadius: 8,
    padding: 16,
    borderWidth: 1,
    borderColor: '#E7E0D5',
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 6,
  },
  summaryLabel: {
    fontSize: 12,
    color: '#74776F',
  },
  summaryValue: {
    fontSize: 13,
    fontWeight: '600',
    color: '#252923',
  },
  totalRow: {
    borderTopWidth: 1,
    borderTopColor: '#E7E0D5',
    paddingTop: 10,
    marginTop: 6,
  },
  totalLabel: {
    fontSize: 14,
    fontWeight: '700',
    color: '#252923',
  },
  totalValue: {
    fontSize: 18,
    fontWeight: '700',
    color: '#173F35',
  },
  bottomBar: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: '#FFFFFF',
    borderTopWidth: 1,
    borderTopColor: '#E7E0D5',
    paddingHorizontal: 20,
    paddingVertical: 14,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  barLabel: {
    fontSize: 11,
    color: '#74776F',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  barPrice: {
    fontSize: 18,
    fontWeight: '700',
    color: '#173F35',
  },
  checkoutBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#173F35',
    paddingHorizontal: 22,
    paddingVertical: 12,
    borderRadius: 4,
    borderWidth: 1,
    borderColor: '#173F35',
  },
  checkoutBtnText: {
    color: '#FFFFFF',
    fontWeight: '700',
    fontSize: 13,
    letterSpacing: 0.5,
    textTransform: 'uppercase',
  },
  variantBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#EBF2EE',
    alignSelf: 'flex-start',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
    borderWidth: 1,
    borderColor: '#C5D8CD',
    marginTop: 2,
  },
  variantBadgeText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#173F35',
  },
  itemPricingRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 6,
    flexWrap: 'wrap',
    marginTop: 2,
  },
  lineSubtotal: {
    fontSize: 11,
    color: '#74776F',
    fontWeight: '500',
  },
  activeCouponBox: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#EBF7F0',
    borderWidth: 1,
    borderColor: '#C5E6D2',
    borderRadius: 6,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  activeCouponCode: {
    fontSize: 13,
    fontWeight: '800',
    color: '#327653',
  },
  activeCouponSavings: {
    fontSize: 11,
    color: '#327653',
    fontWeight: '600',
    marginTop: 1,
  },
  removeCouponBtn: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 4,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E7E0D5',
  },
  removeCouponText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#B84040',
  },
});
