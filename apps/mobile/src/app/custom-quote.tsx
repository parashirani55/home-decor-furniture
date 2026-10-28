import React, { useState, useEffect } from 'react';
import {
  StyleSheet,
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  TextInput,
  BackHandler,
  Image,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { FontAwesome6 } from '@expo/vector-icons';
import { useAppContext } from '@/context/AppContext';
import { quotationsApi } from '@/services/api';
import { PrimaryButton } from '@/components/ui/Button';
import { sweetAlert } from '@/components/ui/SweetAlert';

export default function CustomQuoteScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { user } = useAppContext();

  const [customerName, setCustomerName] = useState(user?.name || '');
  const [customerEmail, setCustomerEmail] = useState(user?.email || '');
  const [customerPhone, setCustomerPhone] = useState(user?.phone || '');
  const [roomType, setRoomType] = useState('Living Room');
  const [woodType, setWoodType] = useState('SOLID_WOOD');
  const [dimensions, setDimensions] = useState('');
  const [notes, setNotes] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (user) {
      if (!customerName && user.name) setCustomerName(user.name);
      if (!customerEmail && user.email) setCustomerEmail(user.email);
      if (!customerPhone && user.phone) setCustomerPhone(user.phone);
    }
  }, [user]);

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

  const handleSubmit = async () => {
    if (loading) return;

    const trimmedName = customerName.trim();
    const trimmedEmail = customerEmail.trim();
    const trimmedPhone = customerPhone.trim();
    const trimmedDim = dimensions.trim();

    if (!trimmedName || !trimmedEmail || !trimmedPhone || !trimmedDim || !roomType) {
      await sweetAlert.warning(
        'Required Fields',
        'Please fill in your name, email, phone, room type, and dimensions.'
      );
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(trimmedEmail)) {
      await sweetAlert.warning('Invalid Email', 'Please enter a valid email address.');
      return;
    }

    setLoading(true);
    try {
      const data = await quotationsApi.submitQuotation({
        customerName: trimmedName,
        customerEmail: trimmedEmail,
        customerPhone: trimmedPhone,
        roomType,
        woodType,
        dimensions: trimmedDim,
        notes: notes.trim(),
      });

      const quoteNum = data?.quoteNumber || data?.data?.quoteNumber || `HDF-QT-${Date.now().toString().slice(-4)}`;

      await sweetAlert.success(
        'Inquiry Received!',
        `Your custom furniture request #${quoteNum} has been received by Home Decor Furniture. An artisan concierge will prepare your quotation within 24 hours.`
      );

      router.replace('/quotations' as any);
    } catch (e: any) {
      await sweetAlert.error(
        'Submission Failed',
        e.message || 'Unable to submit your quotation inquiry right now. Please check your network and try again.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <View style={[styles.header, { paddingTop: Math.max(insets.top, 12) }]}>
        <TouchableOpacity
          onPress={handleBack}
          style={styles.backBtn}
          accessibilityRole="button"
          accessibilityLabel="Back"
        >
          <FontAwesome6 name="chevron-left" size={17} color="#252923" />
        </TouchableOpacity>
        <Text style={styles.headerTitle} numberOfLines={1}>Custom Enquiry</Text>
        <TouchableOpacity onPress={() => router.push('/quotations' as any)} style={styles.historyBtn}>
          <FontAwesome6 name="list-check" size={16} color="#173F35" />
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: Math.max(insets.bottom + 40, 60) }} showsVerticalScrollIndicator={false}>
        <View style={styles.introBox}>
          <Image
            source={require('../../assets/home-decor-logo.png')}
            style={styles.introLogo}
            resizeMode="contain"
          />
          <Text style={styles.introTitle}>Home Decor Furniture Bespoke Commissions</Text>
          <Text style={styles.introText}>
            Order custom dining tables, handcrafted swings (Jhullas), living room sofas, and wooden furniture engineered to your room dimensions at our Rajkot workshop.
          </Text>
        </View>

        <View style={styles.card}>
          <Text style={styles.fieldLabel}>Client Name *</Text>
          <TextInput
            style={styles.input}
            value={customerName}
            onChangeText={setCustomerName}
            placeholder="e.g. Paras Hirani"
            placeholderTextColor="#74776F"
          />

          <Text style={styles.fieldLabel}>Phone Number *</Text>
          <TextInput
            style={styles.input}
            value={customerPhone}
            onChangeText={setCustomerPhone}
            keyboardType="phone-pad"
            placeholder="e.g. +91 90161 43088"
            placeholderTextColor="#74776F"
          />

          <Text style={styles.fieldLabel}>Email Address *</Text>
          <TextInput
            style={styles.input}
            value={customerEmail}
            onChangeText={setCustomerEmail}
            autoCapitalize="none"
            keyboardType="email-address"
            placeholder="e.g. client@example.com"
            placeholderTextColor="#74776F"
          />

          <Text style={styles.fieldLabel}>Room / Placement *</Text>
          <TextInput
            style={styles.input}
            value={roomType}
            onChangeText={setRoomType}
            placeholder="e.g. Formal Dining Atelier"
            placeholderTextColor="#74776F"
          />

          <Text style={styles.fieldLabel}>Timber / Wood Type</Text>
          <TextInput
            style={styles.input}
            value={woodType}
            onChangeText={setWoodType}
            placeholder="e.g. Certified Solid Saagwood"
            placeholderTextColor="#74776F"
          />

          <Text style={styles.fieldLabel}>Required Dimensions (L x W x H) *</Text>
          <TextInput
            style={styles.input}
            value={dimensions}
            onChangeText={setDimensions}
            placeholder="e.g. 6ft x 3ft x 30in"
            placeholderTextColor="#74776F"
          />

          <Text style={styles.fieldLabel}>Custom Specifications & Notes</Text>
          <TextInput
            style={[styles.input, { height: 80, textAlignVertical: 'top' }]}
            value={notes}
            onChangeText={setNotes}
            multiline
            placeholder="Carving details, finish preference, fabric style..."
            placeholderTextColor="#74776F"
          />

          <PrimaryButton
            title={loading ? 'Submitting Inquiry...' : 'Submit Custom Enquiry'}
            loading={loading}
            onPress={handleSubmit}
            size="lg"
            fullWidth
            style={{ marginTop: 12 }}
          />
        </View>
      </ScrollView>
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
  headerTitle: { fontSize: 16, fontWeight: '800', color: '#252923' },
  historyBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: 'rgba(23, 63, 53, 0.08)',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#173F35',
  },
  introBox: {
    backgroundColor: 'rgba(23, 63, 53, 0.06)',
    borderWidth: 1.5,
    borderColor: '#173F35',
    padding: 18,
    borderRadius: 12,
    alignItems: 'center',
    marginBottom: 16,
  },
  introLogo: {
    width: 75,
    height: 82,
    marginBottom: 4,
  },
  introTitle: { color: '#173F35', fontSize: 15, fontWeight: '800', marginTop: 4, marginBottom: 4, textAlign: 'center' },
  introText: { color: '#74776F', fontSize: 12, textAlign: 'center', lineHeight: 18 },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 18,
    borderWidth: 1,
    borderColor: '#E7E0D5',
  },
  fieldLabel: { fontSize: 11, fontWeight: '700', color: '#252923', marginBottom: 5, textTransform: 'uppercase' },
  input: {
    borderWidth: 1,
    borderColor: '#E7E0D5',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
    marginBottom: 12,
    backgroundColor: '#FFFFFF',
    color: '#252923',
  },
});
