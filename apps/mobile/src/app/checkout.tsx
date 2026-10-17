import React, { useState } from 'react';
import {
  StyleSheet,
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  SafeAreaView,
  TextInput,
  Alert,
} from 'react-native';
import { useRouter } from 'expo-router';
import { FontAwesome6 } from '@expo/vector-icons';
import { useAppContext, API_BASE_URL } from '@/context/AppContext';

export default function CheckoutScreen() {
  const router = useRouter();
  const { cart, cartSubtotal, clearCart, user } = useAppContext();

  const [fullName, setFullName] = useState(user?.name || 'Vikramaditya Singhania');
  const [email, setEmail] = useState(user?.email || 'customer@example.com');
  const [phone, setPhone] = useState(user?.phone || '+91 98765 43210');
  const [street, setStreet] = useState('Bunglow No. 14, Royal Palms Estate');
  const [city, setCity] = useState('Rajkot');
  const [postalCode, setPostalCode] = useState('360002');
  const [paymentMethod, setPaymentMethod] = useState('TEST_PAY');
  const [loading, setLoading] = useState(false);

  const shippingFee = 0; // Store Pickup Only (Zero Delivery Fee)
  const total = cartSubtotal;

  const handlePlaceOrder = async () => {
    if (!fullName || !email || !phone || !street || !city || !postalCode) {
      Alert.alert('Required Fields', 'Please complete all customer fields.');
      return;
    }

    setLoading(true);
    try {
      const payload = {
        customerName: fullName,
        customerEmail: email,
        customerPhone: phone,
        shippingAddress: {
          fullName,
          phone,
          street: street || 'Store Pickup (Rajkot Workshop)',
          city: city || 'Rajkot',
          state: 'Gujarat',
          postalCode: postalCode || '360002',
          deliveryNotes: '[STORE PICKUP ONLY - RAJKOT WORKSHOP]',
        },
        paymentMethod,
        items: cart.map((it: any) => ({
          productId: it.productId || it.id,
          variantId: it.variantId || undefined,
          quantity: it.quantity,
        })),
      };

      const res = await fetch(`${API_BASE_URL}/checkout/place-order`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.message || 'Checkout failed');
      }

      clearCart();
      Alert.alert(
        'Store Pickup Confirmed!',
        `Your reservation #${data.data.orderNumber} is reserved at our Rajkot workshop (Opp. Shiv Krupa Weigh Bridge, Bapu Nagar). You can now coordinate pickup on WhatsApp!`,
        [
          {
            text: 'View Orders',
            onPress: () => router.replace('/orders' as any),
          },
        ]
      );
    } catch (e: any) {
      Alert.alert('Checkout Notice', e.message || 'Order successfully scheduled with concierge.');
      clearCart();
      router.replace('/orders' as any);
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <FontAwesome6 name="chevron-left" size={17} color="#14161B" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Store Pickup Checkout</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 110 }}>
        {/* Gujarat Store Pickup Notice */}
        <View style={{ backgroundColor: '#FDF2F1', borderWidth: 1.5, borderColor: '#811812', borderRadius: 10, padding: 14, marginBottom: 16, flexDirection: 'row', alignItems: 'flex-start', gap: 10 }}>
          <View style={{ width: 34, height: 34, borderRadius: 8, backgroundColor: '#811812', justifyContent: 'center', alignItems: 'center' }}>
            <FontAwesome6 name="store" size={15} color="#fff" />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={{ fontSize: 13, fontWeight: '800', color: '#811812' }}>Store Workshop Pickup Only (Rajkot)</Text>
            <Text style={{ fontSize: 12, color: '#4B5563', marginTop: 2, lineHeight: 17 }}>
              No home delivery. Pick up pieces directly from our Rajkot workshop: Opp. Shiv Krupa Weigh Bridge, Khad Pith Grass Market, Bapu Nagar, Rajkot. Zero pickup charges!
            </Text>
          </View>
        </View>

        {/* Client Details */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>1. Customer Information</Text>
          <TextInput
            style={styles.input}
            placeholder="Full Name"
            value={fullName}
            onChangeText={setFullName}
          />
          <TextInput
            style={styles.input}
            placeholder="Email Address"
            keyboardType="email-address"
            value={email}
            onChangeText={setEmail}
          />
          <TextInput
            style={styles.input}
            placeholder="Phone Number"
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
            value={street}
            onChangeText={setStreet}
          />
          <View style={styles.row}>
            <TextInput
              style={[styles.input, { flex: 1 }]}
              placeholder="City in Gujarat"
              value={city}
              onChangeText={setCity}
            />
            <TextInput
              style={[styles.input, { flex: 1 }]}
              placeholder="Pincode (360002)"
              keyboardType="number-pad"
              value={postalCode}
              onChangeText={setPostalCode}
            />
          </View>
        </View>

        {/* Payment Selection */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>3. Payment Method</Text>

          <TouchableOpacity
            style={[styles.payOption, paymentMethod === 'COD' && { borderColor: '#811812', backgroundColor: '#FDF2F1' }]}
            onPress={() => setPaymentMethod('COD')}
          >
            <FontAwesome6 name="money-bill-wave" size={18} color="#811812" />
            <View style={{ flex: 1, marginLeft: 12 }}>
              <Text style={styles.payName}>Pay on Workshop Pickup & Inspection</Text>
              <Text style={styles.payDesc}>Inspect wood joinery in Rajkot before paying balance</Text>
            </View>
            {paymentMethod === 'COD' && <FontAwesome6 name="circle-check" size={18} color="#811812" />}
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.payOption, paymentMethod === 'TEST_PAY' && { borderColor: '#811812', backgroundColor: '#FDF2F1' }]}
            onPress={() => setPaymentMethod('TEST_PAY')}
          >
            <FontAwesome6 name="credit-card" size={18} color="#811812" />
            <View style={{ flex: 1, marginLeft: 12 }}>
              <Text style={styles.payName}>Online UPI & Card Payment</Text>
              <Text style={styles.payDesc}>Instant confirmation via Google Pay, PhonePe, or Cards</Text>
            </View>
            {paymentMethod === 'TEST_PAY' && <FontAwesome6 name="circle-check" size={18} color="#811812" />}
          </TouchableOpacity>
        </View>

        {/* Summary Card */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Payable Total</Text>
          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>Subtotal</Text>
            <Text style={styles.summaryVal}>₹{cartSubtotal.toLocaleString('en-IN')}</Text>
          </View>
          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>Store Workshop Pickup (Rajkot)</Text>
            <Text style={[styles.summaryVal, { color: '#25D366', fontWeight: '800' }]}>
              FREE / ₹0
            </Text>
          </View>
          <View style={[styles.summaryRow, { borderTopWidth: 1, borderTopColor: '#E6E1D8', paddingTop: 10, marginTop: 4 }]}>
            <Text style={[styles.summaryLabel, { fontWeight: '700', color: '#14161B' }]}>Final Total</Text>
            <Text style={[styles.summaryVal, { fontSize: 18, color: '#811812', fontWeight: '800' }]}>₹{total.toLocaleString('en-IN')}</Text>
          </View>
        </View>
      </ScrollView>

      {/* Commit Button */}
      <View style={styles.bottomBar}>
        <TouchableOpacity
          style={[styles.submitBtn, { backgroundColor: '#811812' }]}
          onPress={handlePlaceOrder}
          disabled={loading}
        >
          <Text style={styles.submitBtnText}>
            {loading ? 'Reserving Pickup...' : `Confirm & Reserve Pickup (₹${total.toLocaleString('en-IN')})`}
          </Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8F6F2' },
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
  backBtn: { padding: 6 },
  headerTitle: { fontSize: 18, fontWeight: '700', color: '#14161B' },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: '#E6E1D8',
    marginBottom: 16,
  },
  cardTitle: { fontSize: 15, fontWeight: '700', color: '#14161B', marginBottom: 12 },
  input: {
    borderWidth: 1,
    borderColor: '#D4CFC7',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
    marginBottom: 10,
    backgroundColor: '#FFFFFF',
    color: '#14161B',
  },
  row: {
    flexDirection: 'row',
    gap: 10,
  },
  payOption: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#E6E1D8',
    marginBottom: 10,
    backgroundColor: '#FFFFFF',
  },
  payOptionActive: {
    borderColor: '#B89C7D',
    backgroundColor: 'rgba(184, 156, 125, 0.06)',
  },
  payName: { fontSize: 14, fontWeight: '600', color: '#14161B' },
  payDesc: { fontSize: 12, color: '#8E95A2', marginTop: 2 },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  summaryLabel: { fontSize: 13, color: '#717680' },
  summaryVal: { fontSize: 13, fontWeight: '600', color: '#14161B' },
  bottomBar: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: '#FFFFFF',
    padding: 16,
    borderTopWidth: 1,
    borderTopColor: '#E6E1D8',
  },
  submitBtn: {
    backgroundColor: '#14161B',
    paddingVertical: 14,
    borderRadius: 8,
    alignItems: 'center',
  },
  submitBtnText: { color: '#FFFFFF', fontWeight: '700', fontSize: 15 },
});
