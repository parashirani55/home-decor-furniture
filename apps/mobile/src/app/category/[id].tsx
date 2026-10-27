import React, { useEffect } from 'react';
import {
  StyleSheet,
  View,
  Text,
  FlatList,
  TouchableOpacity,
  Image,
  Dimensions,
  Alert,
  BackHandler,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { FontAwesome6, FontAwesome } from '@expo/vector-icons';
import { CATEGORIES, PRODUCTS } from '@/constants/data';
import { useAppContext } from '@/context/AppContext';
import { PrimaryButton } from '@/components/ui/Button';
import { sweetAlert } from '@/components/ui/SweetAlert';

const { width } = Dimensions.get('window');

export default function CategoryScreen() {
  const { id } = useLocalSearchParams();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const {
    addToCart,
    isFavorite,
    toggleFavorite,
    cartCount,
    products: contextProducts,
    categories: contextCategories,
  } = useAppContext();

  const handleBack = () => {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace('/explore');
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

  const allCategories = contextCategories && contextCategories.length > 0 ? contextCategories : CATEGORIES;
  const category =
    allCategories.find((c: any) => c.id === id || c.slug === id) ||
    CATEGORIES.find((c: any) => c.id === id);

  const allProducts = contextProducts && contextProducts.length > 0 ? contextProducts : PRODUCTS;
  const categoryProducts = allProducts.filter(
    (p: any) =>
      p.categoryId === id ||
      (category && p.categoryId === category.id) ||
      (category?.title && p.category?.toLowerCase() === category.title.toLowerCase())
  );

  const categoryTitle = category?.title || 'Collection';

  const handleAddToCart = (product: any) => {
    addToCart(product);
    sweetAlert.success('Added to Bag', `${product.title} added to your shopping bag!`);
  };

  const renderProduct = ({ item }: { item: any }) => (
    <TouchableOpacity
      style={styles.productCard}
      onPress={() => router.push(`/product/${item.id}` as any)}
      activeOpacity={0.9}
    >
      <View style={styles.imageWrap}>
        <Image source={{ uri: item.image }} style={styles.productImage} resizeMode="contain" />
        <TouchableOpacity style={styles.heartBtn} onPress={() => toggleFavorite(item.id)}>
          <FontAwesome
            name={isFavorite(item.id) ? 'heart' : 'heart-o'}
            size={16}
            color={isFavorite(item.id) ? '#244A3D' : '#262B28'}
          />
        </TouchableOpacity>
      </View>
      <View style={styles.productInfo}>
        <Text style={styles.productTitle} numberOfLines={1} ellipsizeMode="tail">
          {item.title}
        </Text>
        <Text style={styles.productMaterial} numberOfLines={1} ellipsizeMode="tail">{item.material || 'Solid Saagwood'}</Text>
        <View style={styles.storePickupTag}>
          <FontAwesome6 name="store" size={9} color="#244A3D" />
          <Text style={styles.storePickupText} numberOfLines={1} ellipsizeMode="tail">Store Pickup (Rajkot)</Text>
        </View>
        <View style={styles.productFooter}>
          <Text style={[styles.productPrice, { flexShrink: 0 }]}>{item.price}</Text>
          <PrimaryButton
            size="sm"
            iconName="plus"
            iconType="fa6"
            onPress={() => handleAddToCart(item)}
            style={{ width: 32, minHeight: 32, paddingHorizontal: 0, paddingVertical: 0 }}
          />
        </View>
      </View>
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      <View style={[styles.header, { paddingTop: Math.max(insets.top, 12) }]}>
        <TouchableOpacity
          style={styles.backBtn}
          onPress={handleBack}
          accessibilityRole="button"
          accessibilityLabel="Back to Categories"
        >
          <FontAwesome6 name="chevron-left" size={17} color="#262B28" />
        </TouchableOpacity>
        <Text style={styles.headerTitle} numberOfLines={1}>{categoryTitle}</Text>
        <TouchableOpacity style={styles.cartBtn} onPress={() => router.push('/cart' as any)}>
          <FontAwesome6 name="bag-shopping" size={18} color="#262B28" />
          {cartCount > 0 && (
            <View style={styles.badge}>
              <Text style={styles.badgeText}>{cartCount}</Text>
            </View>
          )}
        </TouchableOpacity>
      </View>

      <FlatList
        data={categoryProducts}
        keyExtractor={(item) => item.id}
        renderItem={renderProduct}
        numColumns={2}
        contentContainerStyle={[styles.listContainer, { paddingBottom: Math.max(insets.bottom + 30, 40) }]}
        columnWrapperStyle={styles.row}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <View style={styles.emptyBox}>
            <Text style={styles.emptyText}>No products currently found in this collection.</Text>
            <PrimaryButton
              title="Browse All Furniture"
              size="md"
              onPress={() => router.push('/home')}
              style={{ marginTop: 14 }}
            />
          </View>
        }
      />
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
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 14,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E5E1D8',
    elevation: 2,
    zIndex: 10,
  },
  backBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: '#F7F5F0',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#E5E1D8',
  },
  headerTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: '#262B28',
  },
  cartBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: '#F7F5F0',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#E5E1D8',
  },
  badge: {
    position: 'absolute',
    top: -2,
    right: -2,
    minWidth: 16,
    height: 16,
    borderRadius: 8,
    backgroundColor: '#B58A5A',
    alignItems: 'center',
    justifyContent: 'center',
  },
  badgeText: {
    color: '#fff',
    fontSize: 9,
    fontWeight: '800',
  },
  listContainer: {
    padding: 14,
    paddingBottom: 40,
  },
  row: {
    justifyContent: 'space-between',
  },
  productCard: {
    width: (width - 40) / 2,
    backgroundColor: '#FFFFFF',
    borderRadius: 10,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: '#E5E1D8',
    overflow: 'hidden',
  },
  imageWrap: {
    position: 'relative',
    height: 150,
    backgroundColor: '#F7F5F0',
  },
  productImage: {
    width: '100%',
    height: '100%',
  },
  heartBtn: {
    position: 'absolute',
    top: 8,
    right: 8,
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: 'rgba(255,255,255,0.9)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  productInfo: {
    padding: 10,
  },
  productTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: '#262B28',
  },
  productMaterial: {
    fontSize: 11,
    color: '#777C76',
    marginTop: 2,
  },
  storePickupTag: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 4,
  },
  storePickupText: {
    fontSize: 9,
    fontWeight: '700',
    color: '#244A3D',
  },
  productFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 8,
  },
  productPrice: {
    fontSize: 14,
    fontWeight: '800',
    color: '#244A3D',
  },
  addBtn: {
    width: 28,
    height: 28,
    borderRadius: 6,
    backgroundColor: '#244A3D',
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyBox: {
    padding: 40,
    alignItems: 'center',
  },
  emptyText: {
    fontSize: 13,
    color: '#777C76',
    textAlign: 'center',
  },
  browseAllBtn: {
    marginTop: 14,
    backgroundColor: '#244A3D',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 8,
  },
  browseAllText: {
    color: '#FFFFFF',
    fontWeight: '700',
    fontSize: 12,
  },
});
