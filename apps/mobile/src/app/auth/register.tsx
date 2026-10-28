import React, { useState, useEffect } from 'react';
import {
  StyleSheet,
  View,
  Text,
  TextInput,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  ActivityIndicator,
  Alert,
  BackHandler,
  Image,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { FontAwesome6 } from '@expo/vector-icons';
import { useAppContext } from '@/context/AppContext';
import { PrimaryButton } from '@/components/ui/Button';
import { sweetAlert } from '@/components/ui/SweetAlert';

export default function RegisterScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { register } = useAppContext();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [phone, setPhone] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [gstNumber, setGstNumber] = useState('');
  const [street, setStreet] = useState('');
  const [city, setCity] = useState('Rajkot');
  const [state, setState] = useState('Gujarat');
  const [postalCode, setPostalCode] = useState('360002');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  const handleBack = () => {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace('/auth/login' as any);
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

  const handleRegister = async () => {
    if (!name.trim() || !email.trim() || !password) {
      setErrorMessage('Please fill in your name, email, and password.');
      return;
    }
    if (password.length < 6) {
      setErrorMessage('Password must be at least 6 characters.');
      return;
    }

    setLoading(true);
    setErrorMessage('');

    try {
      await register({
        name: name.trim(),
        email: email.trim(),
        password,
        phone: phone.trim() || undefined,
        companyName: companyName.trim() || undefined,
        gstNumber: gstNumber.trim() || undefined,
        street: street.trim() || undefined,
        city: city.trim() || undefined,
        state: state.trim() || undefined,
        postalCode: postalCode.trim() || undefined,
      });

      await sweetAlert.success(
        'Welcome to Home Decor Furniture',
        'Your client account has been created successfully.'
      );
      if (router.canGoBack()) {
        router.back();
      } else {
        router.replace('/account' as any);
      }
    } catch (err: any) {
      setErrorMessage(err.message || 'Registration failed. Please check your information.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={{ flex: 1 }}
      >
        <ScrollView
          contentContainerStyle={[
            styles.scrollContent,
            {
              paddingTop: Math.max(insets.top + 8, 16),
              paddingBottom: Math.max(insets.bottom + 20, 40),
            },
          ]}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          {/* Header */}
          <View style={styles.header}>
            <TouchableOpacity onPress={handleBack} style={styles.backBtn} accessibilityRole="button" accessibilityLabel="Back">
              <FontAwesome6 name="arrow-left" size={17} color="#252923" />
            </TouchableOpacity>
            <Text style={styles.headerTitle}>New Client Registration</Text>
            <View style={{ width: 38 }} />
          </View>

          {/* Brand Logo */}
          <View style={styles.brandContainer}>
            <Image
              source={require('../../../assets/home-decor-logo.png')}
              style={styles.brandLogo}
              resizeMode="contain"
            />
            <Text style={styles.brandNameText}>HOME DECOR FURNITURE</Text>
            <Text style={styles.brandSubtitle}>
              Handcrafted Luxury & Bespoke Solid Wood Creations
            </Text>
          </View>

          {/* Form Card */}
          <View style={styles.card}>
            <Text style={styles.cardHeading}>Create Your Client Profile</Text>
            <Text style={styles.cardSubheading}>
              Join Home Decor Furniture to order handcrafted furniture, track commissions, and request custom quotes.
            </Text>

            {errorMessage ? (
              <View style={styles.errorBox}>
                <FontAwesome6 name="circle-exclamation" size={14} color="#B84040" />
                <Text style={styles.errorText}>{errorMessage}</Text>
              </View>
            ) : null}

            {/* Full Name */}
            <View style={styles.inputGroup}>
              <Text style={styles.label}>Full Name *</Text>
              <TextInput
                style={styles.input}
                placeholder="e.g. Paras Hirani"
                placeholderTextColor="#74776F"
                value={name}
                onChangeText={setName}
              />
            </View>

            {/* Email */}
            <View style={styles.inputGroup}>
              <Text style={styles.label}>Email Address *</Text>
              <TextInput
                style={styles.input}
                placeholder="e.g. paras@example.com"
                placeholderTextColor="#74776F"
                value={email}
                onChangeText={setEmail}
                autoCapitalize="none"
                keyboardType="email-address"
              />
            </View>

            {/* Password */}
            <View style={styles.inputGroup}>
              <Text style={styles.label}>Password (Min 6 Characters) *</Text>
              <View style={styles.passwordWrap}>
                <TextInput
                  style={[styles.input, { flex: 1, borderWidth: 0, marginBottom: 0 }]}
                  placeholder="Create a strong password"
                  placeholderTextColor="#74776F"
                  value={password}
                  onChangeText={setPassword}
                  secureTextEntry={!showPassword}
                />
                <TouchableOpacity
                  style={{ padding: 10 }}
                  onPress={() => setShowPassword(!showPassword)}
                >
                  <FontAwesome6
                    name={showPassword ? 'eye-slash' : 'eye'}
                    size={14}
                    color="#8E95A2"
                  />
                </TouchableOpacity>
              </View>
            </View>

            {/* Phone */}
            <View style={styles.inputGroup}>
              <Text style={styles.label}>Phone Number</Text>
              <TextInput
                style={styles.input}
                placeholder="e.g. +91 90161 43088"
                placeholderTextColor="#74776F"
                value={phone}
                onChangeText={setPhone}
                keyboardType="phone-pad"
              />
            </View>

            {/* Optional B2B fields */}
            <View style={styles.b2bDivider}>
              <Text style={styles.b2bLabel}>Optional B2B / Business Details</Text>
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>Company / Studio Name</Text>
              <TextInput
                style={styles.input}
                placeholder="e.g. Royal Interiors"
                placeholderTextColor="#74776F"
                value={companyName}
                onChangeText={setCompanyName}
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>GST Number (for B2B Invoices)</Text>
              <TextInput
                style={styles.input}
                placeholder="e.g. 24AAAAA0000A1Z5"
                placeholderTextColor="#74776F"
                value={gstNumber}
                onChangeText={setGstNumber}
                autoCapitalize="characters"
              />
            </View>

            {/* Address fields */}
            <View style={styles.b2bDivider}>
              <Text style={styles.b2bLabel}>Billing & Residence Details</Text>
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>Street / Residence</Text>
              <TextInput
                style={styles.input}
                placeholder="e.g. 150 Feet Ring Road"
                placeholderTextColor="#74776F"
                value={street}
                onChangeText={setStreet}
              />
            </View>

            <View style={styles.row}>
              <View style={[styles.inputGroup, { flex: 1 }]}>
                <Text style={styles.label}>City</Text>
                <TextInput
                  style={styles.input}
                  placeholder="e.g. Rajkot"
                  value={city}
                  onChangeText={setCity}
                  placeholderTextColor="#74776F"
                />
              </View>
              <View style={[styles.inputGroup, { flex: 1 }]}>
                <Text style={styles.label}>Pincode</Text>
                <TextInput
                  style={styles.input}
                  placeholder="e.g. 360002"
                  value={postalCode}
                  onChangeText={setPostalCode}
                  keyboardType="number-pad"
                  placeholderTextColor="#74776F"
                />
              </View>
            </View>

            {/* Submit Button */}
            <PrimaryButton
              title="Create Account"
              onPress={handleRegister}
              loading={loading}
              disabled={loading}
              iconName="user-plus"
              iconType="fa6"
              style={{ width: '100%', marginTop: 12 }}
            />

            {/* Back to sign in */}
            <View style={styles.loginRow}>
              <Text style={styles.loginText}>Already have an account?</Text>
              <TouchableOpacity onPress={() => router.push('/auth/login' as any)}>
                <Text style={styles.loginLink}> Sign In</Text>
              </TouchableOpacity>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8F5EF',
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingBottom: 40,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 14,
  },
  backBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E7E0D5',
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#252923',
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 20,
    borderWidth: 1,
    borderColor: '#E7E0D5',
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    marginTop: 8,
  },
  cardHeading: {
    fontSize: 18,
    fontWeight: '800',
    color: '#252923',
  },
  cardSubheading: {
    fontSize: 12,
    color: '#74776F',
    marginTop: 4,
    marginBottom: 16,
    lineHeight: 18,
  },
  errorBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FDF2F2',
    borderWidth: 1,
    borderColor: '#B84040',
    borderRadius: 8,
    padding: 10,
    marginBottom: 14,
    gap: 8,
  },
  errorText: {
    flex: 1,
    fontSize: 12,
    color: '#B84040',
    fontWeight: '600',
  },
  inputGroup: {
    marginBottom: 12,
  },
  label: {
    fontSize: 11,
    fontWeight: '700',
    color: '#252923',
    marginBottom: 5,
    textTransform: 'uppercase',
    letterSpacing: 0.3,
  },
  input: {
    borderWidth: 1,
    borderColor: '#E7E0D5',
    borderRadius: 8,
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 12,
    paddingVertical: 9,
    fontSize: 14,
    color: '#252923',
  },
  passwordWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E7E0D5',
    borderRadius: 8,
    backgroundColor: '#FFFFFF',
    paddingRight: 6,
  },
  b2bDivider: {
    marginVertical: 10,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: '#E7E0D5',
  },
  b2bLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: '#173F35',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  row: {
    flexDirection: 'row',
    gap: 10,
  },
  submitBtn: {
    backgroundColor: '#173F35',
    paddingVertical: 13,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 10,
  },
  submitBtnText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '800',
    letterSpacing: 0.5,
  },
  loginRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: 16,
  },
  loginText: {
    fontSize: 13,
    color: '#74776F',
  },
  loginLink: {
    fontSize: 13,
    fontWeight: '700',
    color: '#173F35',
  },
  brandContainer: {
    alignItems: 'center',
    marginTop: 6,
    marginBottom: 18,
  },
  brandLogo: {
    width: 84,
    height: 92,
    marginBottom: 8,
  },
  brandNameText: {
    fontSize: 14,
    fontWeight: '800',
    color: '#173F35',
    letterSpacing: 1.5,
    textTransform: 'uppercase',
  },
  brandSubtitle: {
    fontSize: 11,
    color: '#74776F',
    marginTop: 4,
    textAlign: 'center',
  },
});
