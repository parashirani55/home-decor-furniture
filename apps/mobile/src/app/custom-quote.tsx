import React, { useState, useEffect } from 'react';
import {
  StyleSheet,
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Alert,
  BackHandler,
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
  const [woodType, setWoodType] = useState('SAAGWOOD');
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

      const quoteNum = data?.quoteNumber || data?.data?.quoteNumber || `VAR-QT-${Date.now().toString().slice(-4)}`;

      await sweetAlert.success(
        'Inquiry Received!',
        `Your custom furniture request #${quoteNum} has been received by Varina Furniture (Rajkot). An artisan concierge will prepare your quotation within 24 hours.`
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
          <FontAwesome6 name="chevron-left" size={17} color="#14161B" />
        </TouchableOpacity>
        <Text style={styles.headerTitle} numberOfLines={1}>Custom Enquiry</Text>
        <TouchableOpacity onPress={() => router.push('/quotations' as any)} style={styles.historyBtn}>
          <FontAwesome6 name="list-check" size={16} color="#811812" />
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: Math.max(insets.bottom + 40, 60) }} showsVerticalScrollIndicator={false}>
        <View style={styles.introBox}>
          <FontAwesome6 name="wand-magic-sparkles" size={20} color="#811812" />
          <Text style={styles.introTitle}>Artisan Custom Commissions (Since 1977)</Text>
          <Text style={styles.introText}>
            Order custom dining tables, royal swings (Jhullas), living room sofas, and wooden furniture made to your exact room size at our Rajkot workshop.
          </Text>
        </View>

        <View style={styles.card}>
          <Text style={styles.fieldLabel}>Client Name *</Text>
          <TextInput style={styles.input} value={customerName} onChangeText={setCustomerName} />

          <Text style={styles.fieldLabel}>Phone Number *</Text>
          <TextInput
            style={styles.input}
            value={customerPhone}
            onChangeText={setCustomerPhone}
            keyboardType="phone-pad"
          />

          <Text style={styles.fieldLabel}>Email Address *</Text>
          <TextInput
            style={styles.input}
            value={customerEmail}
            onChangeText={setCustomerEmail}
            keyboardType="email-address"
            autoCapitalize="none"
          />

          <Text style={styles.fieldLabel}>Room / Placement (e.g. Living, Dining, Mandir) *</Text>
          <TextInput style={styles.input} value={roomType} onChangeText={setRoomType} />

          <Text style={styles.fieldLabel}>Wood Specification (e.g. SAAGWOOD, TEAK) *</Text>
          <TextInput style={styles.input} value={woodType} onChangeText={setWoodType} />

          <Text style={styles.fieldLabel}>Required Dimensions (Length x Width x Height) *</Text>
          <TextInput style={styles.input} value={dimensions} onChangeText={setDimensions} />

          <Text style={styles.fieldLabel}>Custom Requirements, Inlays, Polish Notes</Text>
          <TextInput
            style={[styles.input, { height: 80, textAlignVertical: 'top' }]}
            multiline
            value={notes}
            onChangeText={setNotes}
          />

          <PrimaryButton
            title="Submit Custom Enquiry"
            size="lg"
            loading={loading}
            onPress={handleSubmit}
            fullWidth
            style={{ marginTop: 12 }}
          />
        </View>
      </ScrollView>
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
  backBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: '#F8F6F2',
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerTitle: { fontSize: 16, fontWeight: '800', color: '#14161B' },
  historyBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: '#FDF2F1',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#811812',
  },
  introBox: {
    backgroundColor: '#FDF2F1',
    borderWidth: 1.5,
    borderColor: '#811812',
    padding: 18,
    borderRadius: 12,
    alignItems: 'center',
    marginBottom: 16,
  },
  introTitle: { color: '#811812', fontSize: 15, fontWeight: '800', marginTop: 8, marginBottom: 4 },
  introText: { color: '#4B5563', fontSize: 12, textAlign: 'center', lineHeight: 18 },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 18,
    borderWidth: 1,
    borderColor: '#E6E1D8',
  },
  fieldLabel: { fontSize: 11, fontWeight: '700', color: '#14161B', marginBottom: 5, textTransform: 'uppercase' },
  input: {
    borderWidth: 1,
    borderColor: '#D4CFC7',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
    marginBottom: 12,
    backgroundColor: '#FAF9F6',
    color: '#14161B',
  },
  submitBtn: {
    backgroundColor: '#811812',
    paddingVertical: 14,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 8,
  },
  submitBtnText: { color: '#FFFFFF', fontWeight: '800', fontSize: 14 },
});
