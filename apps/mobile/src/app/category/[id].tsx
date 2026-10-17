import React from 'react';
import { StyleSheet, View, Text, FlatList, TouchableOpacity, Image, SafeAreaView, Dimensions, Alert } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { FontAwesome6, FontAwesome } from '@expo/vector-icons';
import { CATEGORIES, PRODUCTS } from '@/constants/data';
import { useAppContext } from '@/context/AppContext';

const { width } = Dimensions.get('window');

export default function CategoryScreen() {
  const { id } = useLocalSearchParams();
  const router = useRouter();
  const { addToCart, isFavorite, toggleFavorite, cartCount, products: contextProducts } = useAppContext();

  const category = CATEGORIES.find(c => c.id === id);
  const allProducts = contextProducts && contextProducts.length > 0 ? contextProducts : PRODUCTS;
  const categoryProducts = allProducts.filter((p: any) => p.categoryId === id);

  if (!category) {
    return (
      <View style={styles.center}>
        <Text style={{ color: '#14161B', fontSize: 16 }}>Collection not found</Text>
      </View>
    );
  }

  const handleAddToCart = (product: any) => {
    addToCart(product);
    Alert.alert("Success", `${product.title} added to your shopping bag!`);
  };

  const renderProduct = ({ item }: { item: any }) => (
    <TouchableOpacity style={styles.productCard} onPress={() => router.push(`/product/${item.id}` as any)} activeOpacity={0.9}>
      <Image source={{ uri: item.image }} style={styles.productImage} />
      <TouchableOpacity style={styles.heartBtn} onPress={() => toggleFavorite(item.id)}>
        <FontAwesome name={isFavorite(item.id) ? "heart" : "heart-o"} size={16} color={isFavorite(item.id) ? "#9E3535" : "#14161B"} />
      </TouchableOpacity>
      <View style={styles.productInfo}>
        <Text style={styles.productTitle} numberOfLines={2}>{item.title}</Text>
        <Text style={styles.productMaterial}>{item.material}</Text>
        {item.size && <Text style={styles.productSize}>Size: {item.size}</Text>}
        <View style={styles.productFooter}>
          <Text style={styles.productPrice}>{item.price}</Text>
          <TouchableOpacity style={styles.addBtn} onPress={() => handleAddToCart(item)}>
            <FontAwesome6 name="plus" size={12} color="#fff" />
          </TouchableOpacity>
        </View>
      </View>
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity style={styles.backBtn} onPress={() => router.back()}>
          <FontAwesome6 name="chevron-left" size={17} color="#14161B" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>{category.title}</Text>
        <TouchableOpacity style={styles.cartBtn} onPress={() => router.push('/cart' as any)}>
          <FontAwesome6 name="bag-shopping" size={18} color="#14161B" />
          {cartCount > 0 && (
            <View style={styles.badge}>
              <Text style={styles.badgeText}>{cartCount}</Text>
            </View>
          )}
        </TouchableOpacity>
      </View>

      <FlatList
        data={categoryProducts}
        keyExtractor={item => item.id}
        renderItem={renderProduct}
        numColumns={2}
        contentContainerStyle={styles.listContainer}
        columnWrapperStyle={styles.row}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={<Text style={styles.emptyText}>No products found in this category.</Text>}
      />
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
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 14,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#E6E1D8',
    elevation: 2,
    zIndex: 10,
  },
  backBtn: {
    padding: 6,
  },
  headerTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: '#14161B',
  },
  cartBtn: {
    padding: 6,
    position: 'relative',
  },
  badge: {
    position: 'absolute',
    top: 0,
    right: 0,
    minWidth: 16,
    height: 16,
    borderRadius: 8,
    backgroundColor: '#14161B',
    borderWidth: 1,
    borderColor: '#B89C7D',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 3,
  },
  badgeText: {
    color: '#B89C7D',
    fontSize: 9,
    fontWeight: 'bold',
  },
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F8F6F2',
  },
  listContainer: {
    padding: 15,
  },
  row: {
    justifyContent: 'space-between',
  },
  productCard: {
    width: (width - 45) / 2,
    backgroundColor: '#fff',
    borderRadius: 14,
    marginBottom: 15,
    padding: 10,
    borderWidth: 1,
    borderColor: '#E6E1D8',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.04,
    shadowRadius: 8,
    elevation: 2,
  },
  productImage: {
    width: '100%',
    height: 130,
    borderRadius: 10,
    marginBottom: 10,
    backgroundColor: '#F8F6F2',
  },
  heartBtn: {
    position: 'absolute',
    top: 16,
    right: 16,
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: 'rgba(255,255,255,0.92)',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  productInfo: {
    flex: 1,
  },
  productTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: '#14161B',
    marginBottom: 3,
  },
  productMaterial: {
    fontSize: 11,
    color: '#8E95A2',
    marginBottom: 2,
  },
  productSize: {
    fontSize: 11,
    color: '#8E95A2',
    marginBottom: 6,
  },
  productFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 'auto',
    paddingTop: 4,
  },
  productPrice: {
    fontSize: 14,
    fontWeight: '800',
    color: '#14161B',
  },
  addBtn: {
    width: 28,
    height: 28,
    borderRadius: 8,
    backgroundColor: '#14161B',
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyText: {
    textAlign: 'center',
    marginTop: 50,
    color: '#8E95A2',
    fontSize: 15,
  }
});
