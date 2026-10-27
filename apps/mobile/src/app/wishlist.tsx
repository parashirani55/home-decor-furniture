import React, { useEffect } from 'react';
import {
  StyleSheet,
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Image,
  Alert,
  Linking,
  BackHandler,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { FontAwesome6, FontAwesome } from '@expo/vector-icons';
import { useAppContext } from '@/context/AppContext';
import BottomNavBar from '@/components/BottomNavBar';
import { PrimaryButton } from '@/components/ui/Button';
import { sweetAlert } from '@/components/ui/SweetAlert';

export default function WishlistScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { products, favorites, toggleFavorite, addToCart } = useAppContext();

  const favoriteProducts = products.filter((p) => favorites.includes(p.id));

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

  const handleAddToCart = (product: any) => {
    addToCart(product);
    sweetAlert.success('Added to Bag', `${product.title} has been added to your shopping bag.`);
  };

  const handleWhatsApp = (product: any) => {
    const text = `Namaste Home Decor Furniture (Rajkot), I am interested in inquiring about this piece from my wishlist:\n\n*Product:* ${product.title}\n*Price:* ${product.price}\n*Material:* ${product.material}\n\nPlease confirm availability for workshop pickup.`;
    Linking.openURL(`https://wa.me/917600320003?text=${encodeURIComponent(text)}`);
  };

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={[styles.header, { paddingTop: Math.max(insets.top, 12) }]}>
        <TouchableOpacity
          style={styles.backBtn}
          onPress={handleBack}
          accessibilityRole="button"
          accessibilityLabel="Back to Home"
        >
          <FontAwesome6 name="chevron-left" size={17} color="#262B28" />
        </TouchableOpacity>
        <Text style={styles.headerTitle} numberOfLines={1}>Saved Wishlist ({favoriteProducts.length})</Text>
        <View style={{ width: 38 }} />
      </View>

      {favoriteProducts.length === 0 ? (
        <View style={styles.emptyContainer}>
          <FontAwesome name="heart-o" size={54} color="#244A3D" />
          <Text style={styles.emptyTitle}>Your Wishlist is Empty</Text>
          <Text style={styles.emptySubtitle}>
            Save your favorite handcrafted solid Saagwood pieces to review and order anytime.
          </Text>
          <PrimaryButton
            title="Browse Furniture Catalog"
            size="md"
            onPress={() => router.replace('/home')}
            style={{ marginTop: 8 }}
          />
        </View>
      ) : (
        <ScrollView contentContainerStyle={[styles.scrollContent, { paddingBottom: Math.max(insets.bottom + 80, 100) }]} showsVerticalScrollIndicator={false}>
          {favoriteProducts.map((p) => (
            <View key={p.id} style={styles.card}>
              <TouchableOpacity
                onPress={() => router.push(`/product/${p.id}` as any)}
                activeOpacity={0.85}
              >
                <Image source={{ uri: p.image }} style={styles.productImg} resizeMode="contain" />
              </TouchableOpacity>

              <View style={styles.cardInfo}>
                <View style={styles.titleRow}>
                  <TouchableOpacity
                    style={{ flex: 1, marginRight: 8 }}
                    onPress={() => router.push(`/product/${p.id}` as any)}
                  >
                    <Text style={styles.productTitle} numberOfLines={1} ellipsizeMode="tail">
                      {p.title}
                    </Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    onPress={() => toggleFavorite(p.id)}
                    style={styles.heartBtn}
                  >
                    <FontAwesome name="heart" size={18} color="#244A3D" />
                  </TouchableOpacity>
                </View>

                <Text style={styles.materialText} numberOfLines={1} ellipsizeMode="tail">
                  {p.material || 'Solid Saagwood'}
                </Text>

                <View style={styles.storePickupTag}>
                  <FontAwesome6 name="store" size={10} color="#244A3D" />
                  <Text style={styles.storePickupText} numberOfLines={1} ellipsizeMode="tail">Store Pickup (Rajkot Workshop)</Text>
                </View>

                <View style={styles.footerRow}>
                  <Text style={[styles.price, { flexShrink: 0 }]}>{p.price}</Text>

                  <View style={styles.btnRow}>
                    <TouchableOpacity
                      style={styles.waBtn}
                      onPress={() => handleWhatsApp(p)}
                      accessibilityRole="button"
                      accessibilityLabel="WhatsApp Enquiry"
                    >
                      <FontAwesome name="whatsapp" size={16} color="#FFFFFF" />
                    </TouchableOpacity>

                    <PrimaryButton
                      title="Add to Bag"
                      size="sm"
                      iconName="bag-shopping"
                      iconType="fa6"
                      onPress={() => handleAddToCart(p)}
                    />
                  </View>
                </View>
              </View>
            </View>
          ))}
        </ScrollView>
      )}

      {/* Universal Bottom Navigation */}
      <BottomNavBar />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F7F5F0',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 14,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E5E1D8',
  },
  backBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: '#F7F5F0',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E5E1D8',
  },
  headerTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: '#262B28',
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 40,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 30,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: '#262B28',
    marginTop: 16,
  },
  emptySubtitle: {
    fontSize: 13,
    color: '#777C76',
    textAlign: 'center',
    marginTop: 6,
    marginBottom: 24,
    lineHeight: 18,
  },
  browseBtn: {
    backgroundColor: '#244A3D',
    paddingHorizontal: 22,
    paddingVertical: 12,
    borderRadius: 8,
  },
  browseBtnText: {
    color: '#FFFFFF',
    fontWeight: '700',
    fontSize: 13,
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: '#E5E1D8',
    overflow: 'hidden',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 6,
  },
  productImg: {
    width: '100%',
    height: 180,
    backgroundColor: '#F7F5F0',
  },
  cardInfo: {
    padding: 14,
  },
  titleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  productTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: '#262B28',
  },
  heartBtn: {
    padding: 4,
  },
  materialText: {
    fontSize: 12,
    color: '#777C76',
    marginTop: 2,
  },
  storePickupTag: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 6,
  },
  storePickupText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#244A3D',
  },
  footerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 10,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: '#E5E1D8',
  },
  price: {
    fontSize: 16,
    fontWeight: '800',
    color: '#244A3D',
  },
  btnRow: {
    flexDirection: 'row',
    gap: 8,
  },
  waBtn: {
    width: 34,
    height: 34,
    borderRadius: 8,
    backgroundColor: '#25D366',
    justifyContent: 'center',
    alignItems: 'center',
  },
  addBagBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#244A3D',
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 8,
  },
  addBagText: {
    color: '#FFFFFF',
    fontWeight: '700',
    fontSize: 12,
  },
});
