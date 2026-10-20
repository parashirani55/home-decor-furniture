import React, { useState, useEffect } from 'react';
import {
  StyleSheet,
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Modal,
  Linking,
  ActivityIndicator,
  BackHandler,
  Image,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { FontAwesome6, FontAwesome } from '@expo/vector-icons';
import { useAppContext } from '@/context/AppContext';
import { authApi } from '@/services/api';
import BottomNavBar from '@/components/BottomNavBar';
import { PrimaryButton, OutlineButton } from '@/components/ui/Button';
import { sweetAlert } from '@/components/ui/SweetAlert';

export default function AccountScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { user, isAuthenticated, logout, updateProfile, refreshProfile, favorites, cartCount } =
    useAppContext();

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

  // Edit Profile Modal State
  const [editModalVisible, setEditModalVisible] = useState(false);
  const [editName, setEditName] = useState(user?.name || '');
  const [editPhone, setEditPhone] = useState(user?.phone || '');
  const [editCompany, setEditCompany] = useState(user?.customerProfile?.companyName || '');
  const [editGst, setEditGst] = useState(user?.customerProfile?.gstNumber || '');
  const [updating, setUpdating] = useState(false);

  // Add Address Modal State
  const [addressModalVisible, setAddressModalVisible] = useState(false);
  const [addrStreet, setAddrStreet] = useState('');
  const [addrCity, setAddrCity] = useState('Rajkot');
  const [addrState, setAddrState] = useState('Gujarat');
  const [addrPostal, setAddrPostal] = useState('360002');
  const [addrSaving, setAddrSaving] = useState(false);

  const handleOpenEdit = () => {
    setEditName(user?.name || '');
    setEditPhone(user?.phone || '');
    setEditCompany(user?.customerProfile?.companyName || '');
    setEditGst(user?.customerProfile?.gstNumber || '');
    setEditModalVisible(true);
  };

  const handleSaveProfile = async () => {
    if (!editName.trim()) {
      await sweetAlert.warning('Required', 'Please enter your full name.');
      return;
    }

    setUpdating(true);
    try {
      await updateProfile({
        name: editName.trim(),
        phone: editPhone.trim() || undefined,
        companyName: editCompany.trim() || undefined,
        gstNumber: editGst.trim() || undefined,
      });
      setEditModalVisible(false);
      await sweetAlert.success('Updated', 'Your profile details have been saved successfully.');
    } catch (err: any) {
      await sweetAlert.error('Update Failed', err.message || 'Failed to update profile.');
    } finally {
      setUpdating(false);
    }
  };

  const handleAddAddress = async () => {
    if (!addrStreet.trim() || !addrCity.trim() || !addrPostal.trim()) {
      await sweetAlert.warning('Required', 'Please fill in street, city, and pincode.');
      return;
    }

    setAddrSaving(true);
    try {
      await authApi.addAddress({
        fullName: user?.name || 'Customer',
        phone: user?.phone || '',
        street: addrStreet.trim(),
        city: addrCity.trim(),
        state: addrState.trim(),
        postalCode: addrPostal.trim(),
        isDefault: true,
      });
      await refreshProfile();
      setAddressModalVisible(false);
      setAddrStreet('');
      await sweetAlert.success('Address Saved', 'Your address has been added successfully.');
    } catch (err: any) {
      await sweetAlert.error('Error', err.message || 'Failed to add address.');
    } finally {
      setAddrSaving(false);
    }
  };

  const handleLogout = async () => {
    await sweetAlert.confirm(
      'Sign Out',
      'Are you sure you want to sign out from Varina Furniture?',
      async () => {
        await logout();
        router.replace('/home');
      }
    );
  };

  return (
    <View style={styles.container}>
      {/* Top Header */}
      <View style={[styles.header, { paddingTop: Math.max(insets.top, 12) }]}>
        <TouchableOpacity
          onPress={handleBack}
          style={styles.backBtn}
          accessibilityRole="button"
          accessibilityLabel="Back to Home"
        >
          <FontAwesome6 name="chevron-left" size={17} color="#14161B" />
        </TouchableOpacity>
        <Text style={styles.headerTitle} numberOfLines={1}>Client Account</Text>
        {isAuthenticated ? (
          <TouchableOpacity onPress={handleLogout} style={styles.logoutIconBtn}>
            <FontAwesome6 name="arrow-right-from-bracket" size={16} color="#811812" />
          </TouchableOpacity>
        ) : (
          <View style={{ width: 38 }} />
        )}
      </View>

      <ScrollView contentContainerStyle={[styles.scrollContent, { paddingBottom: Math.max(insets.bottom + 80, 100) }]} showsVerticalScrollIndicator={false}>
        {/* User Profile Card */}
        {isAuthenticated ? (
          <View style={styles.profileCard}>
            <View style={styles.avatarWrap}>
              <Text style={styles.avatarText}>
                {user?.name ? user.name.charAt(0).toUpperCase() : 'V'}
              </Text>
            </View>
            <View style={styles.profileDetails}>
              <View style={styles.nameRow}>
                <Text style={styles.userName} numberOfLines={1} ellipsizeMode="tail">{user?.name || 'Valued Client'}</Text>
                <View style={styles.roleBadge}>
                  <Text style={styles.roleBadgeText}>{user?.role || 'CUSTOMER'}</Text>
                </View>
              </View>
              <Text style={styles.userEmail} numberOfLines={1} ellipsizeMode="tail">{user?.email}</Text>
              {user?.phone ? <Text style={styles.userPhone} numberOfLines={1}>{user?.phone}</Text> : null}
              {user?.customerProfile?.companyName ? (
                <Text style={styles.userCompany} numberOfLines={1} ellipsizeMode="tail">
                  {user.customerProfile.companyName}{' '}
                  {user.customerProfile.gstNumber ? `• GST: ${user.customerProfile.gstNumber}` : ''}
                </Text>
              ) : null}
            </View>

            <TouchableOpacity style={styles.editProfileBtn} onPress={handleOpenEdit}>
              <FontAwesome6 name="pen-to-square" size={13} color="#811812" />
              <Text style={styles.editProfileText}>Edit</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <View style={styles.guestCard}>
            <Image
              source={require('../../assets/varina-logo-dark.png')}
              style={styles.accountBrandLogo}
              resizeMode="contain"
            />
            <Text style={styles.guestTitle}>Welcome to Varina Furniture</Text>
            <Text style={styles.guestSubtitle}>
              Sign in to manage your workshop pickups, access custom quotations, and track orders.
            </Text>
            <View style={styles.guestBtnRow}>
              <PrimaryButton
                title="Sign In"
                size="md"
                onPress={() => router.push('/auth/login' as any)}
                style={{ flex: 1 }}
              />
              <OutlineButton
                title="Create Account"
                size="md"
                onPress={() => router.push('/auth/register' as any)}
                style={{ flex: 1 }}
              />
            </View>
          </View>
        )}

        {/* Quick Menu Shortcuts */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Orders & Commissions</Text>
        </View>

        <View style={styles.menuGroup}>
          <TouchableOpacity
            style={styles.menuItem}
            onPress={() => router.push('/orders' as any)}
            activeOpacity={0.7}
          >
            <View style={[styles.menuIconWrap, { backgroundColor: '#FDF2F1' }]}>
              <FontAwesome6 name="box" size={16} color="#811812" />
            </View>
            <View style={styles.menuContent}>
              <Text style={styles.menuTitle}>My Orders & Store Pickup Status</Text>
              <Text style={styles.menuSubtitle}>Track processing, invoices & Rajkot pickup</Text>
            </View>
            <FontAwesome6 name="chevron-right" size={13} color="#811812" />
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.menuItem}
            onPress={() => router.push('/quotations' as any)}
            activeOpacity={0.7}
          >
            <View style={[styles.menuIconWrap, { backgroundColor: '#FDF2F1' }]}>
              <FontAwesome6 name="wand-magic-sparkles" size={16} color="#811812" />
            </View>
            <View style={styles.menuContent}>
              <Text style={styles.menuTitle}>Custom Furniture Quotations</Text>
              <Text style={styles.menuSubtitle}>Inquiries for custom furniture orders</Text>
            </View>
            <FontAwesome6 name="chevron-right" size={13} color="#811812" />
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.menuItem}
            onPress={() => router.push('/wishlist' as any)}
            activeOpacity={0.7}
          >
            <View style={[styles.menuIconWrap, { backgroundColor: '#FDF2F1' }]}>
              <FontAwesome name="heart" size={16} color="#811812" />
            </View>
            <View style={styles.menuContent}>
              <Text style={styles.menuTitle}>Saved Wishlist ({favorites.length})</Text>
              <Text style={styles.menuSubtitle}>Bookmarked pieces for your space</Text>
            </View>
            <FontAwesome6 name="chevron-right" size={13} color="#811812" />
          </TouchableOpacity>
        </View>

        {/* Saved Addresses Section */}
        {isAuthenticated && (
          <>
            <View style={[styles.sectionHeader, { flexDirection: 'row', justifyContent: 'space-between' }]}>
              <Text style={styles.sectionTitle}>Saved Addresses</Text>
              <TouchableOpacity onPress={() => setAddressModalVisible(true)}>
                <Text style={styles.addAddressLink}>+ Add Address</Text>
              </TouchableOpacity>
            </View>

            {user?.addresses && user.addresses.length > 0 ? (
              <View style={styles.addressList}>
                {user.addresses.map((addr: any, idx: number) => (
                  <View key={addr.id || idx} style={styles.addressCard}>
                    <View style={styles.addressHeader}>
                      <FontAwesome6 name="location-dot" size={13} color="#811812" />
                      <Text style={styles.addressType}>{addr.type || 'Shipping'}</Text>
                      {addr.isDefault && <Text style={styles.defaultBadge}>Default</Text>}
                    </View>
                    <Text style={styles.addressText}>{addr.street}</Text>
                    <Text style={styles.addressSubText}>
                      {addr.city}, {addr.state} - {addr.postalCode}
                    </Text>
                  </View>
                ))}
              </View>
            ) : (
              <View style={styles.emptyAddressBox}>
                <Text style={styles.emptyAddressText}>
                  No saved addresses. Add your billing or delivery details.
                </Text>
              </View>
            )}
          </>
        )}


        {/* Workshop & Concierge Info */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Artisan Workshop & Concierge</Text>
        </View>

        <View style={styles.workshopCard}>
          <View style={styles.workshopHeader}>
            <View style={styles.workshopIcon}>
              <FontAwesome6 name="store" size={16} color="#FFFFFF" />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.workshopTitle}>Varina Furniture Workshop</Text>
              <Text style={styles.workshopSubtitle}>Rajkot, Gujarat (Since 1977)</Text>
            </View>
          </View>
          <Text style={styles.workshopAddr}>
            Opp. Shiv Krupa Weigh Bridge, Khad Pith Grass Market, Bapu Nagar, Rajkot, Gujarat 360002
          </Text>

          <View style={styles.conciergeBtnRow}>
            <TouchableOpacity
              style={styles.whatsappBtn}
              onPress={() =>
                Linking.openURL(
                  'https://wa.me/917600320003?text=Namaste%20Varina%20Furniture%2C%20I%20have%20an%20inquiry%20regarding%20my%20account%20and%20orders.'
                )
              }
            >
              <FontAwesome name="whatsapp" size={16} color="#FFFFFF" />
              <Text style={styles.btnTextWhite}>WhatsApp Concierge</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.callBtn}
              onPress={() => Linking.openURL('tel:+917600320003')}
            >
              <FontAwesome6 name="phone" size={14} color="#14161B" />
              <Text style={styles.btnTextDark}>+91 76003 20003</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Logout Button */}
        {isAuthenticated && (
          <TouchableOpacity style={styles.logoutBtn} onPress={handleLogout}>
            <FontAwesome6 name="arrow-right-from-bracket" size={15} color="#811812" />
            <Text style={styles.logoutBtnText}>Sign Out from Mobile App</Text>
          </TouchableOpacity>
        )}
      </ScrollView>

      {/* Edit Profile Modal */}
      <Modal visible={editModalVisible} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={styles.modalBox}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Edit Client Profile</Text>
              <TouchableOpacity onPress={() => setEditModalVisible(false)}>
                <FontAwesome6 name="xmark" size={18} color="#14161B" />
              </TouchableOpacity>
            </View>

            <Text style={styles.fieldLabel}>Full Name</Text>
            <TextInput style={styles.modalInput} value={editName} onChangeText={setEditName} />

            <Text style={styles.fieldLabel}>Phone Number</Text>
            <TextInput
              style={styles.modalInput}
              value={editPhone}
              onChangeText={setEditPhone}
              keyboardType="phone-pad"
            />

            <Text style={styles.fieldLabel}>Company Name (Optional)</Text>
            <TextInput style={styles.modalInput} value={editCompany} onChangeText={setEditCompany} />

            <Text style={styles.fieldLabel}>GST Number (Optional)</Text>
            <TextInput
              style={styles.modalInput}
              value={editGst}
              onChangeText={setEditGst}
              autoCapitalize="characters"
            />

            <TouchableOpacity
              style={styles.modalSaveBtn}
              onPress={handleSaveProfile}
              disabled={updating}
            >
              {updating ? (
                <ActivityIndicator color="#FFFFFF" size="small" />
              ) : (
                <Text style={styles.modalSaveText}>Save Changes</Text>
              )}
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* Add Address Modal */}
      <Modal visible={addressModalVisible} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={styles.modalBox}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Add Billing / Delivery Address</Text>
              <TouchableOpacity onPress={() => setAddressModalVisible(false)}>
                <FontAwesome6 name="xmark" size={18} color="#14161B" />
              </TouchableOpacity>
            </View>

            <Text style={styles.fieldLabel}>Street / Building / Area *</Text>
            <TextInput
              style={styles.modalInput}
              value={addrStreet}
              onChangeText={setAddrStreet}
              placeholder="e.g. 150 Feet Ring Road"
            />

            <View style={{ flexDirection: 'row', gap: 10 }}>
              <View style={{ flex: 1 }}>
                <Text style={styles.fieldLabel}>City *</Text>
                <TextInput style={styles.modalInput} value={addrCity} onChangeText={setAddrCity} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.fieldLabel}>Pincode *</Text>
                <TextInput
                  style={styles.modalInput}
                  value={addrPostal}
                  onChangeText={setAddrPostal}
                  keyboardType="number-pad"
                />
              </View>
            </View>

            <Text style={styles.fieldLabel}>State</Text>
            <TextInput style={styles.modalInput} value={addrState} onChangeText={setAddrState} />

            <TouchableOpacity
              style={styles.modalSaveBtn}
              onPress={handleAddAddress}
              disabled={addrSaving}
            >
              {addrSaving ? (
                <ActivityIndicator color="#FFFFFF" size="small" />
              ) : (
                <Text style={styles.modalSaveText}>Save Address</Text>
              )}
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* Universal Bottom Navigation */}
      <BottomNavBar />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8F6F2',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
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
    fontSize: 18,
    fontWeight: '800',
    color: '#14161B',
  },
  logoutIconBtn: {
    padding: 6,
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 40,
  },
  profileCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 18,
    borderWidth: 1,
    borderColor: '#E6E1D8',
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 6,
  },
  avatarWrap: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: '#811812',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 14,
  },
  avatarText: {
    color: '#FFFFFF',
    fontSize: 22,
    fontWeight: '800',
  },
  profileDetails: {
    flex: 1,
  },
  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  userName: {
    fontSize: 16,
    fontWeight: '800',
    color: '#14161B',
  },
  roleBadge: {
    backgroundColor: '#FDF2F1',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  roleBadgeText: {
    fontSize: 9,
    fontWeight: '800',
    color: '#811812',
  },
  userEmail: {
    fontSize: 12,
    color: '#717680',
    marginTop: 2,
  },
  userPhone: {
    fontSize: 12,
    color: '#717680',
    marginTop: 1,
  },
  userCompany: {
    fontSize: 11,
    color: '#811812',
    fontWeight: '600',
    marginTop: 2,
  },
  editProfileBtn: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 6,
    backgroundColor: '#FDF2F1',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  editProfileText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#811812',
  },
  guestCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 22,
    borderWidth: 1,
    borderColor: '#E6E1D8',
    alignItems: 'center',
    marginBottom: 20,
  },
  accountBrandLogo: {
    width: 170,
    height: 48,
    marginBottom: 8,
  },
  guestTitle: {
    fontSize: 17,
    fontWeight: '800',
    color: '#14161B',
    marginTop: 12,
  },
  guestSubtitle: {
    fontSize: 12,
    color: '#717680',
    textAlign: 'center',
    marginTop: 4,
    marginBottom: 16,
    lineHeight: 18,
  },
  guestBtnRow: {
    flexDirection: 'row',
    gap: 10,
    width: '100%',
  },
  guestLoginBtn: {
    flex: 1,
    backgroundColor: '#811812',
    paddingVertical: 11,
    borderRadius: 8,
    alignItems: 'center',
  },
  guestLoginBtnText: {
    color: '#FFFFFF',
    fontWeight: '700',
    fontSize: 13,
  },
  guestRegisterBtn: {
    flex: 1,
    backgroundColor: '#F8F6F2',
    borderWidth: 1,
    borderColor: '#E6E1D8',
    paddingVertical: 11,
    borderRadius: 8,
    alignItems: 'center',
  },
  guestRegisterBtnText: {
    color: '#14161B',
    fontWeight: '700',
    fontSize: 13,
  },
  sectionHeader: {
    marginBottom: 10,
  },
  sectionTitle: {
    fontSize: 13,
    fontWeight: '800',
    color: '#14161B',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  addAddressLink: {
    fontSize: 12,
    fontWeight: '700',
    color: '#811812',
  },
  menuGroup: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#E6E1D8',
    marginBottom: 20,
    overflow: 'hidden',
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
    borderBottomWidth: 1,
    borderBottomColor: '#F0ECE4',
  },
  menuIconWrap: {
    width: 38,
    height: 38,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  menuContent: {
    flex: 1,
  },
  menuTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#14161B',
  },
  menuSubtitle: {
    fontSize: 11,
    color: '#717680',
    marginTop: 2,
  },
  addressList: {
    gap: 8,
    marginBottom: 20,
  },
  addressCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 10,
    padding: 12,
    borderWidth: 1,
    borderColor: '#E6E1D8',
  },
  addressHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 4,
  },
  addressType: {
    fontSize: 12,
    fontWeight: '700',
    color: '#14161B',
  },
  defaultBadge: {
    fontSize: 10,
    backgroundColor: '#FDF2F1',
    color: '#811812',
    fontWeight: '700',
    paddingHorizontal: 6,
    paddingVertical: 1,
    borderRadius: 4,
    marginLeft: 'auto',
  },
  addressText: {
    fontSize: 13,
    color: '#14161B',
    fontWeight: '600',
  },
  addressSubText: {
    fontSize: 12,
    color: '#717680',
    marginTop: 2,
  },
  emptyAddressBox: {
    backgroundColor: '#FFFFFF',
    padding: 14,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#E6E1D8',
    marginBottom: 20,
    alignItems: 'center',
  },
  emptyAddressText: {
    fontSize: 12,
    color: '#717680',
  },
  workshopCard: {
    backgroundColor: '#14161B',
    borderRadius: 14,
    padding: 18,
    marginBottom: 20,
  },
  workshopHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
  },
  workshopIcon: {
    width: 36,
    height: 36,
    borderRadius: 8,
    backgroundColor: '#811812',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 10,
  },
  workshopTitle: {
    fontSize: 14,
    fontWeight: '800',
    color: '#FFFFFF',
  },
  workshopSubtitle: {
    fontSize: 11,
    color: '#FFFFFF',
    opacity: 0.9,
  },
  workshopAddr: {
    fontSize: 12,
    color: '#D4CFC7',
    lineHeight: 18,
    marginBottom: 14,
  },
  conciergeBtnRow: {
    flexDirection: 'row',
    gap: 8,
  },
  whatsappBtn: {
    flex: 1,
    flexDirection: 'row',
    backgroundColor: '#25D366',
    paddingVertical: 10,
    borderRadius: 6,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  btnTextWhite: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '700',
  },
  callBtn: {
    flex: 1,
    flexDirection: 'row',
    backgroundColor: '#F8F6F2',
    paddingVertical: 10,
    borderRadius: 6,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  btnTextDark: {
    color: '#14161B',
    fontSize: 12,
    fontWeight: '700',
  },
  logoutBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E6E1D8',
    paddingVertical: 13,
    borderRadius: 10,
    marginTop: 4,
  },
  logoutBtnText: {
    color: '#811812',
    fontSize: 13,
    fontWeight: '700',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    padding: 20,
  },
  modalBox: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 20,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  modalTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: '#14161B',
  },
  fieldLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: '#14161B',
    marginBottom: 4,
    textTransform: 'uppercase',
  },
  modalInput: {
    borderWidth: 1,
    borderColor: '#D4CFC7',
    borderRadius: 8,
    backgroundColor: '#FAF9F6',
    paddingHorizontal: 12,
    paddingVertical: 8,
    fontSize: 13,
    marginBottom: 12,
    color: '#14161B',
  },
  modalSaveBtn: {
    backgroundColor: '#811812',
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 6,
  },
  modalSaveText: {
    color: '#FFFFFF',
    fontWeight: '800',
    fontSize: 14,
  },
});
