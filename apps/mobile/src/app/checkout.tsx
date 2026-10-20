import React, { useState, useEffect } from 'react';
import {
  StyleSheet,
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  TextInput,
  BackHandler,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { FontAwesome6 } from '@expo/vector-icons';
import { useAppContext } from '@/context/AppContext';
import { checkoutApi } from '@/services/api';
import { PrimaryButton } from '@/components/ui/Button';
import { sweetAlert } from '@/components/ui/SweetAlert';

export default function CheckoutScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { cart, cartSubtotal, clearCart, user, isAuthenticated } = useAppContext();

  const [fullName, setFullName] = useState(user?.name || '');
  const [email, setEmail] = useState(user?.email || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [street, setStreet] = useState(user?.addresses?.[0]?.street || '');
  const [city, setCity] = useState(user?.addresses?.[0]?.city || 'Rajkot');
  const [postalCode, setPostalCode] = useState(user?.addresses?.[0]?.postalCode || '360002');
  const [paymentMethod] = useState('COD');
  const [loading, setLoading] = useState(false);

  // If user profile becomes available after hydration, populate empty fields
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
      sweetAlert.warning(
        'Authentication Required',
        'Please sign in or create an account to reserve and complete your store pickup order. Your bag will be preserved.'
      ).then(() => {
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

  const total = cartSubtotal;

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
    if (loading) return;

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
        items: cart.map((it: any) => ({
          productId: it.productId || it.id,
          variantId: it.variantId || undefined,
          quantity: Number(it.quantity) || 1,
        })),
      };

      const orderData = await checkoutApi.placeOrder(payload);
      const orderNum =
        orderData?.orderNumber ||
        orderData?.data?.orderNumber ||
        `VAR-2026-${Math.floor(1000 + Math.random() * 9000)}`;

      // Clear cart only after verified backend order creation
      clearCart();

      await sweetAlert.success(
        'Order Confirmed!',
        `Your reservation #${orderNum} has been confirmed for Cash on Delivery at our Rajkot workshop (Opp. Shiv Krupa Weigh Bridge, Bapu Nagar).`
      );

      router.replace('/orders' as any);
    } catch (e: any) {
      // Never clear cart on failure; inform user accurately with SweetAlert
      await sweetAlert.error(
        'Order Submission Failed',
        e.message || 'We could not submit your order to the server. Please check your network connection and try again.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <View style={[styles.header, { paddingTop: Math.max(insets.top, 12) }]}>
        <TouchableOpacity onPress={handleBack} style={styles.backBtn}>
          <FontAwesome6 name="chevron-left" size={17} color="#14161B" />
        </TouchableOpacity>
        <Text style={styles.headerTitle} numberOfLines={1}>Store Pickup Checkout</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: Math.max(insets.bottom + 90, 110) }}>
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

        {/* Payment Selection - Cash on Delivery Only */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>3. Payment Method</Text>

          <View style={[styles.payOption, styles.payOptionActive]}>
            <View style={{ width: 36, height: 36, borderRadius: 18, backgroundColor: '#811812', justifyContent: 'center', alignItems: 'center' }}>
              <FontAwesome6 name="money-bill-wave" size={16} color="#FFFFFF" />
            </View>
            <View style={{ flex: 1, marginLeft: 12 }}>
              <Text style={styles.payName}>Cash on Delivery (COD)</Text>
              <Text style={styles.payDesc}>Pay in cash upon physical workshop inspection in Rajkot</Text>
            </View>
            <FontAwesome6 name="circle-check" size={20} color="#811812" />
          </View>
        </View>

        {/* Warranty & Service Policy */}
        <View style={{ backgroundColor: '#FFFFFF', borderRadius: 12, padding: 16, borderWidth: 1, borderColor: '#E6E1D8', marginBottom: 16 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 8 }}>
            <FontAwesome6 name="shield-halved" size={16} color="#811812" />
            <Text style={{ fontSize: 14, fontWeight: '700', color: '#14161B' }}>Warranty & Service Policy</Text>
          </View>
          <Text style={{ fontSize: 12, color: '#4B5563', lineHeight: 18, marginBottom: 6 }}>
            • No warranty is provided on the furniture products.
          </Text>
          <Text style={{ fontSize: 12, color: '#4B5563', lineHeight: 18, marginBottom: 6 }}>
            • Six months of service support is provided within Rajkot.
          </Text>
          <Text style={{ fontSize: 12, color: '#4B5563', lineHeight: 18, marginBottom: 6 }}>
            • After the included six-month service period, all service requests are chargeable.
          </Text>
          <Text style={{ fontSize: 12, color: '#4B5563', lineHeight: 18 }}>
            • Service support is limited to Rajkot as specified by the business.
          </Text>
        </View>

        {/* Summary Card */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Payable Total (Cash on Delivery)</Text>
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
      <View style={[styles.bottomBar, { paddingBottom: Math.max(insets.bottom, 12) }]}>
        <PrimaryButton
          title={loading ? 'Reserving Pickup...' : `Confirm & Reserve Pickup (₹${total.toLocaleString('en-IN')})`}
          size="lg"
          loading={loading}
          onPress={handlePlaceOrder}
          fullWidth
        />
      </View>
    </View>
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
    borderColor: '#811812',
    backgroundColor: '#FDF2F1',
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
