import React, { useState } from 'react';
import {
  StyleSheet,
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Image,
  SafeAreaView,
  TextInput,
  Alert,
  Linking,
} from 'react-native';
import { useRouter } from 'expo-router';
import { FontAwesome6, FontAwesome } from '@expo/vector-icons';
import { useAppContext, API_BASE_URL } from '@/context/AppContext';

export default function CartScreen() {
  const router = useRouter();
  const { cart, updateQuantity, removeFromCart, cartSubtotal, cartCount } = useAppContext();

  const [couponCode, setCouponCode] = useState('');
  const [discount, setDiscount] = useState(0);
  const [couponMessage, setCouponMessage] = useState('');

  const handleApplyCoupon = async () => {
    if (!couponCode.trim()) return;

    try {
      const res = await fetch(`${API_BASE_URL}/coupons/validate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code: couponCode.trim(), cartTotal: cartSubtotal }),
      });
      const data = await res.json();
      if (data.success) {
        setDiscount(data.data.discountAmount);
        setCouponMessage(`Applied ${data.data.code}: -₹${data.data.discountAmount.toLocaleString('en-IN')}`);
      } else {
        Alert.alert('Coupon Error', data.message || 'Invalid coupon code');
      }
    } catch (e) {
      if (couponCode.toUpperCase() === 'LUXURY10' && cartSubtotal >= 25000) {
        const d = (cartSubtotal * 10) / 100;
        setDiscount(d);
        setCouponMessage(`Applied LUXURY10: -₹${d.toLocaleString('en-IN')}`);
      } else if (couponCode.toUpperCase() === 'VARINAWELCOME' && cartSubtotal >= 20000) {
        setDiscount(2500);
        setCouponMessage('Applied VARINAWELCOME: -₹2,500');
      } else {
        Alert.alert('Coupon', 'Minimum spend not met or code invalid.');
      }
    }
  };

  const shippingFee = 0; // Store Pickup Only (Zero Shipping Fee)
  const taxable = Math.max(0, cartSubtotal - discount);
  const grandTotal = taxable;

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <FontAwesome6 name="chevron-left" size={17} color="#14161B" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Shopping Bag ({cartCount})</Text>
        <View style={{ width: 40 }} />
      </View>

      {cart.length === 0 ? (
        <View style={styles.emptyContainer}>
          <FontAwesome6 name="bag-shopping" size={54} color="#B89C7D" />
          <Text style={styles.emptyTitle}>Your Shopping Bag is Empty</Text>
          <Text style={styles.emptySubtitle}>Explore our authentic solid Saagwood furniture</Text>
          <TouchableOpacity style={styles.browseBtn} onPress={() => router.replace('/home')}>
            <Text style={styles.browseBtnText}>Browse Furniture Catalog</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <ScrollView contentContainerStyle={{ paddingBottom: 130 }}>
          {/* Store Pickup Banner */}
          <View style={styles.perkBanner}>
            <FontAwesome6 name="store" size={14} color="#B89C7D" />
            <Text style={styles.perkText}>
              Direct Store Pickup from Rajkot Workshop (FREE / ₹0 Pickup Fee)
            </Text>
          </View>

          {/* Cart Item Cards */}
          <View style={styles.itemsList}>
            {cart.map((item: any) => (
              <View key={item.id} style={styles.itemCard}>
                <Image source={{ uri: item.image }} style={styles.itemImage} />

                <View style={styles.itemDetails}>
                  <Text style={styles.itemTitle} numberOfLines={1}>{item.title}</Text>
                  <Text style={styles.itemMaterial}>{item.material || 'Saagwood'} {item.size ? `• ${item.size}` : ''}</Text>
                  <Text style={styles.itemPrice}>
                    ₹{(item.numericPrice || 10000).toLocaleString('en-IN')}
                  </Text>

                  {/* Quantity Stepper */}
                  <View style={styles.actionRow}>
                    <View style={styles.stepper}>
                      <TouchableOpacity
                        style={styles.stepBtn}
                        onPress={() => updateQuantity(item.id, item.quantity - 1)}
                      >
                        <FontAwesome6 name="minus" size={11} color="#14161B" />
                      </TouchableOpacity>
                      <Text style={styles.stepQty}>{item.quantity}</Text>
                      <TouchableOpacity
                        style={styles.stepBtn}
                        onPress={() => updateQuantity(item.id, item.quantity + 1)}
                      >
                        <FontAwesome6 name="plus" size={11} color="#14161B" />
                      </TouchableOpacity>
                    </View>

                    <TouchableOpacity onPress={() => removeFromCart(item.id)}>
                      <FontAwesome6 name="trash-can" size={15} color="#9E3535" />
                    </TouchableOpacity>
                  </View>
                </View>
              </View>
            ))}
          </View>

          {/* Coupon Input */}
          <View style={styles.couponContainer}>
            <Text style={styles.sectionHeading}>Discount Coupon Code</Text>
            <View style={styles.couponRow}>
              <TextInput
                placeholder="Try LUXURY10 or VARINAWELCOME"
                value={couponCode}
                onChangeText={setCouponCode}
                autoCapitalize="characters"
                style={styles.couponInput}
              />
              <TouchableOpacity style={styles.applyBtn} onPress={handleApplyCoupon}>
                <Text style={styles.applyBtnText}>Apply</Text>
              </TouchableOpacity>
            </View>
            {couponMessage ? <Text style={styles.couponSuccess}>{couponMessage}</Text> : null}
          </View>

          {/* Price Breakdown */}
          <View style={styles.breakdownCard}>
            <Text style={styles.sectionHeading}>Order Breakdown</Text>

            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>Subtotal</Text>
              <Text style={styles.summaryValue}>₹{cartSubtotal.toLocaleString('en-IN')}</Text>
            </View>

            {discount > 0 && (
              <View style={styles.summaryRow}>
                <Text style={[styles.summaryLabel, { color: '#2E6B4A' }]}>Coupon Discount</Text>
                <Text style={[styles.summaryValue, { color: '#2E6B4A' }]}>-₹{discount.toLocaleString('en-IN')}</Text>
              </View>
            )}

            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>Store Pickup (Rajkot Workshop)</Text>
              <Text style={[styles.summaryValue, { color: '#25D366', fontWeight: '800' }]}>
                FREE / ₹0
              </Text>
            </View>

            <View style={[styles.summaryRow, styles.totalRow]}>
              <Text style={styles.totalLabel}>Total Payable</Text>
              <Text style={[styles.totalValue, { color: '#811812' }]}>₹{grandTotal.toLocaleString('en-IN')}</Text>
            </View>

            {/* WhatsApp Assistance Button */}
            <TouchableOpacity
              style={{
                marginTop: 14,
                flexDirection: 'row',
                backgroundColor: '#25D366',
                borderRadius: 8,
                paddingVertical: 10,
                paddingHorizontal: 14,
                alignItems: 'center',
                justifyContent: 'center',
              }}
              onPress={() => Linking.openURL('https://wa.me/917600320003?text=Namaste%20Varina%20Furniture%2C%20I%20have%20an%20enquiry%20regarding%20store%20pickup%20at%20Rajkot%20workshop.')}
            >
              <FontAwesome name="whatsapp" size={17} color="#fff" style={{ marginRight: 8 }} />
              <Text style={{ color: '#fff', fontSize: 13, fontWeight: '700' }}>Inquire on WhatsApp (+91 76003 20003)</Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      )}

      {/* Floating Bottom Checkout Bar */}
      {cart.length > 0 && (
        <View style={styles.bottomBar}>
          <View>
            <Text style={styles.barLabel}>Total Valuation</Text>
            <Text style={[styles.barPrice, { color: '#811812' }]}>₹{grandTotal.toLocaleString('en-IN')}</Text>
          </View>
          <TouchableOpacity
            style={[styles.checkoutBtn, { backgroundColor: '#811812' }]}
            onPress={() => router.push('/checkout' as any)}
          >
            <Text style={styles.checkoutBtnText}>Store Pickup Checkout</Text>
            <FontAwesome6 name="arrow-right" size={13} color="#fff" />
          </TouchableOpacity>
        </View>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8F6F2',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 14,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E6E1D8',
  },
  backBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: '#F8F6F2',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E6E1D8',
  },
  headerTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#14161B',
    letterSpacing: 0.3,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 30,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#14161B',
    marginTop: 18,
  },
  emptySubtitle: {
    fontSize: 13,
    color: '#6B6861',
    marginTop: 6,
    marginBottom: 24,
    textAlign: 'center',
  },
  browseBtn: {
    backgroundColor: '#14161B',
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
    backgroundColor: 'rgba(184, 156, 125, 0.14)',
    marginHorizontal: 16,
    marginTop: 16,
    marginBottom: 8,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: 'rgba(184, 156, 125, 0.35)',
  },
  perkText: {
    fontSize: 12,
    color: '#14161B',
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
    borderColor: '#E6E1D8',
  },
  itemImage: {
    width: 86,
    height: 86,
    borderRadius: 6,
    backgroundColor: '#F8F6F2',
  },
  itemDetails: {
    flex: 1,
    marginLeft: 14,
    justifyContent: 'space-between',
  },
  itemTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#14161B',
  },
  itemMaterial: {
    fontSize: 11,
    color: '#6B6861',
  },
  itemPrice: {
    fontSize: 15,
    fontWeight: '700',
    color: '#14161B',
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
    backgroundColor: '#F8F6F2',
    borderRadius: 4,
    borderWidth: 1,
    borderColor: '#E6E1D8',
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
    color: '#14161B',
    paddingHorizontal: 10,
  },
  couponContainer: {
    marginHorizontal: 16,
    marginTop: 10,
    backgroundColor: '#FFFFFF',
    borderRadius: 8,
    padding: 16,
    borderWidth: 1,
    borderColor: '#E6E1D8',
  },
  sectionHeading: {
    fontSize: 13,
    fontWeight: '700',
    color: '#14161B',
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
    backgroundColor: '#F8F6F2',
    borderRadius: 4,
    borderWidth: 1,
    borderColor: '#E6E1D8',
    paddingHorizontal: 12,
    fontSize: 13,
    color: '#14161B',
  },
  applyBtn: {
    backgroundColor: '#14161B',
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
    color: '#2E6B4A',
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
    borderColor: '#E6E1D8',
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 6,
  },
  summaryLabel: {
    fontSize: 12,
    color: '#6B6861',
  },
  summaryValue: {
    fontSize: 13,
    fontWeight: '600',
    color: '#14161B',
  },
  totalRow: {
    borderTopWidth: 1,
    borderTopColor: '#E6E1D8',
    paddingTop: 10,
    marginTop: 6,
  },
  totalLabel: {
    fontSize: 14,
    fontWeight: '700',
    color: '#14161B',
  },
  totalValue: {
    fontSize: 18,
    fontWeight: '700',
    color: '#14161B',
  },
  bottomBar: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: '#FFFFFF',
    borderTopWidth: 1,
    borderTopColor: '#E6E1D8',
    paddingHorizontal: 20,
    paddingVertical: 14,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  barLabel: {
    fontSize: 11,
    color: '#6B6861',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  barPrice: {
    fontSize: 18,
    fontWeight: '700',
    color: '#14161B',
  },
  checkoutBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#14161B',
    paddingHorizontal: 22,
    paddingVertical: 12,
    borderRadius: 4,
    borderWidth: 1,
    borderColor: '#B89C7D',
  },
  checkoutBtnText: {
    color: '#FFFFFF',
    fontWeight: '700',
    fontSize: 13,
    letterSpacing: 0.5,
    textTransform: 'uppercase',
  },
});
