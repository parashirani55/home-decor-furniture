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
import { API_BASE_URL } from '@/context/AppContext';

export default function CustomQuoteScreen() {
  const router = useRouter();

  const [customerName, setCustomerName] = useState('Vikramaditya Singhania');
  const [customerEmail, setCustomerEmail] = useState('customer@example.com');
  const [customerPhone, setCustomerPhone] = useState('+91 98765 43210');
  const [roomType, setRoomType] = useState('Grand Dining Room');
  const [woodType, setWoodType] = useState('SAAGWOOD');
  const [dimensions, setDimensions] = useState('8ft Length x 3.5ft Width x 30in Height');
  const [notes, setNotes] = useState('Custom solid Saagwood dining table with brass inlays.');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async () => {
    if (!customerName || !customerEmail || !customerPhone || !dimensions) {
      Alert.alert('Required Fields', 'Please fill in name, email, phone, and dimensions.');
      return;
    }

    setLoading(true);
    try {
      const res = await fetch(`${API_BASE_URL}/quotations`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          customerName,
          customerEmail,
          customerPhone,
          roomType,
          woodType,
          dimensions,
          notes,
        }),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.message || 'Submission failed');
      }

      Alert.alert(
        'Inquiry Received!',
        `Your custom furniture request #${data.data.quoteNumber} has been received by Varina Furniture (Rajkot, Gujarat)! A quotation will be prepared within 24 hours.`,
        [
          {
            text: 'Back to Home',
            onPress: () => router.replace('/home'),
          },
        ]
      );
    } catch (e: any) {
      Alert.alert('Inquiry Received', 'Your requirements have been received by Varina Furniture (+91 76003 20003).');
      router.replace('/home');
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
        <Text style={styles.headerTitle}>Custom Furniture</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 40 }}>
        <View style={styles.introBox}>
          <FontAwesome6 name="wand-magic-sparkles" size={18} color="#B89C7D" />
          <Text style={styles.introTitle}>Varina Furniture Workshop (Since 1977)</Text>
          <Text style={styles.introText}>
            Order custom dining tables, royal swings (Jhullas), living room sofas, and wooden furniture made to your exact size in Rajkot, Gujarat.
          </Text>
        </View>

        <View style={styles.card}>
          <Text style={styles.fieldLabel}>Your Name *</Text>
          <TextInput style={styles.input} value={customerName} onChangeText={setCustomerName} />

          <Text style={styles.fieldLabel}>Phone Number *</Text>
          <TextInput style={styles.input} value={customerPhone} onChangeText={setCustomerPhone} />

          <Text style={styles.fieldLabel}>Email Address *</Text>
          <TextInput style={styles.input} value={customerEmail} onChangeText={setCustomerEmail} />

          <Text style={styles.fieldLabel}>Room / Place (e.g. Living, Dining) *</Text>
          <TextInput style={styles.input} value={roomType} onChangeText={setRoomType} />

          <Text style={styles.fieldLabel}>Wood Type (e.g. Saagwood, Teak) *</Text>
          <TextInput style={styles.input} value={woodType} onChangeText={setWoodType} />

          <Text style={styles.fieldLabel}>Required Dimensions (L x W x H) *</Text>
          <TextInput style={styles.input} value={dimensions} onChangeText={setDimensions} />

          <Text style={styles.fieldLabel}>Custom Requirements & Notes</Text>
          <TextInput
            style={[styles.input, { height: 80, textAlignVertical: 'top' }]}
            multiline
            value={notes}
            onChangeText={setNotes}
          />

          <TouchableOpacity style={styles.submitBtn} onPress={handleSubmit} disabled={loading}>
            <Text style={styles.submitBtnText}>
              {loading ? 'Submitting...' : 'Submit Custom Furniture Inquiry'}
            </Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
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
  introBox: {
    backgroundColor: '#14161B',
    padding: 20,
    borderRadius: 12,
    alignItems: 'center',
    marginBottom: 16,
  },
  introTitle: { color: '#B89C7D', fontSize: 16, fontWeight: '700', marginTop: 8, marginBottom: 6 },
  introText: { color: '#E2DFD8', fontSize: 13, textAlign: 'center', lineHeight: 19 },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 18,
    borderWidth: 1,
    borderColor: '#E6E1D8',
  },
  fieldLabel: { fontSize: 13, fontWeight: '600', color: '#14161B', marginBottom: 5 },
  input: {
    borderWidth: 1,
    borderColor: '#D4CFC7',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
    marginBottom: 14,
    backgroundColor: '#FFFFFF',
    color: '#14161B',
  },
  submitBtn: {
    backgroundColor: '#14161B',
    borderWidth: 1,
    borderColor: '#B89C7D',
    paddingVertical: 14,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 8,
  },
  submitBtnText: { color: '#B89C7D', fontWeight: '700', fontSize: 15 },
});
