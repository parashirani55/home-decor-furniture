import React, { useState } from 'react';
import { StyleSheet, View, Text, ScrollView, TouchableOpacity, Image, SafeAreaView, Dimensions, Alert, Linking } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { FontAwesome6, FontAwesome } from '@expo/vector-icons';
import { StatusBar } from 'expo-status-bar';
import { PRODUCTS } from '@/constants/data';
import { useAppContext } from '@/context/AppContext';

const { width } = Dimensions.get('window');

export default function ProductScreen() {
  const { id } = useLocalSearchParams();
  const router = useRouter();
  const { addToCart, isFavorite, toggleFavorite, products: contextProducts } = useAppContext();
  const [quantity, setQuantity] = useState(1);

  const allProducts = contextProducts && contextProducts.length > 0 ? contextProducts : PRODUCTS;
  const product = allProducts.find((p: any) => p.id === id);

  if (!product) {
    return (
      <View style={styles.center}>
        <Text style={{ color: '#14161B', fontSize: 16 }}>Product not found</Text>
      </View>
    );
  }

  const handleAddToCart = () => {
    addToCart(product, quantity);
    Alert.alert("Added to Cart", `${quantity} x ${product.title} has been added to your shopping bag.`);
  };

  const handleWhatsAppEnquiry = () => {
    const text = `Namaste Varina Furniture (Rajkot), I am interested in inquiring about this product:\n\n*Product:* ${product.title}\n*Price:* ${product.price}\n*Material:* ${product.material}\n\nPlease confirm availability for store pickup at your Rajkot workshop.`;
    Linking.openURL(`https://wa.me/917600320003?text=${encodeURIComponent(text)}`);
  };

  const handleIncrease = () => setQuantity(q => q + 1);
  const handleDecrease = () => setQuantity(q => q > 1 ? q - 1 : 1);

  return (
    <View style={styles.container}>
      <StatusBar style="light" />
      
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 110 }}>
        {/* Product Image Section */}
        <View style={styles.imageContainer}>
          <Image source={{ uri: product.image }} style={styles.image} resizeMode="cover" />
          
          <View style={styles.headerButtons}>
            <TouchableOpacity style={styles.iconBtn} onPress={() => router.back()}>
              <FontAwesome6 name="chevron-left" size={18} color="#14161B" />
            </TouchableOpacity>
            <TouchableOpacity style={styles.iconBtn} onPress={() => toggleFavorite(product.id)}>
              <FontAwesome name={isFavorite(product.id) ? "heart" : "heart-o"} size={20} color={isFavorite(product.id) ? "#811812" : "#14161B"} />
            </TouchableOpacity>
          </View>
        </View>

        {/* Product Info Section */}
        <View style={styles.infoContainer}>
          <View style={styles.titleRow}>
            <Text style={styles.title}>{product.title}</Text>
            <Text style={[styles.price, { color: '#811812' }]}>{product.price}</Text>
          </View>
          
          <View style={styles.metaRow}>
            <View style={styles.metaBadge}>
              <FontAwesome6 name="seedling" size={13} color="#811812" style={{marginRight: 6}}/>
              <Text style={styles.metaText}>{product.material}</Text>
            </View>
            <View style={styles.metaBadge}>
              <FontAwesome6 name="shield-halved" size={13} color="#811812" style={{marginRight: 6}}/>
              <Text style={styles.metaText}>Solid Saagwood Certified</Text>
            </View>
          </View>

          {/* STORE PICKUP ONLY BANNER */}
          <View style={styles.pickupBox}>
            <View style={styles.pickupIconWrap}>
              <FontAwesome6 name="store" size={16} color="#FFFFFF" />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.pickupTitle}>Store Pickup Only (Rajkot Workshop)</Text>
              <Text style={styles.pickupSubtitle}>
                No home delivery available. Collect order directly from our Rajkot workshop (Opp. Shiv Krupa Weigh Bridge, Bapu Nagar). Arrange your tempo/vehicle for pickup. Zero pickup charges!
              </Text>
            </View>
          </View>

          {/* WhatsApp Direct Enquiry Row */}
          <TouchableOpacity style={styles.whatsappRowBtn} onPress={handleWhatsAppEnquiry} activeOpacity={0.85}>
            <FontAwesome name="whatsapp" size={20} color="#FFFFFF" style={{ marginRight: 8 }} />
            <Text style={styles.whatsappRowText}>Enquire on WhatsApp (+91 76003 20003)</Text>
          </TouchableOpacity>

          {/* Size Info */}
          {product.size && (
            <View style={styles.variantContainer}>
              <Text style={styles.sectionTitle}>Dimension Specifications</Text>
              <View style={styles.sizeOptions}>
                <View style={[styles.sizeOption, styles.sizeOptionActive]}>
                  <Text style={[styles.sizeText, styles.sizeTextActive]}>{product.size}</Text>
                </View>
              </View>
            </View>
          )}

          {/* Description */}
          <View style={styles.descriptionContainer}>
            <Text style={styles.sectionTitle}>Product Details & Woodwork</Text>
            <Text style={styles.descriptionText}>{product.description}</Text>
            <Text style={[styles.descriptionText, { color: '#8E95A2', fontSize: 13 }]}>
              Master Item ID: {product.id} • Handcrafted in Rajkot, Gujarat (Since 1977)
            </Text>
          </View>
        </View>
      </ScrollView>

      {/* Bottom Action Bar */}
      <View style={styles.bottomBar}>
        <View style={styles.quantityContainer}>
          <TouchableOpacity style={styles.quantityBtn} onPress={handleDecrease}>
            <FontAwesome6 name="minus" size={14} color="#14161B" />
          </TouchableOpacity>
          <Text style={styles.quantityText}>{quantity}</Text>
          <TouchableOpacity style={styles.quantityBtn} onPress={handleIncrease}>
            <FontAwesome6 name="plus" size={14} color="#14161B" />
          </TouchableOpacity>
        </View>

        <TouchableOpacity style={styles.whatsappFab} onPress={handleWhatsAppEnquiry}>
          <FontAwesome name="whatsapp" size={22} color="#FFFFFF" />
        </TouchableOpacity>

        <TouchableOpacity style={styles.addToCartBtn} onPress={handleAddToCart}>
          <FontAwesome6 name="bag-shopping" size={16} color="#fff" style={{marginRight: 8}} />
          <Text style={styles.addToCartText}>Add to Bag</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  imageContainer: {
    width: width,
    height: width * 1.05,
    position: 'relative',
    backgroundColor: '#F8F6F2',
  },
  image: {
    width: '100%',
    height: '100%',
  },
  headerButtons: {
    position: 'absolute',
    top: 50,
    left: 20,
    right: 20,
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  iconBtn: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: 'rgba(255,255,255,0.92)',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 5,
    elevation: 4,
  },
  infoContainer: {
    padding: 24,
    backgroundColor: '#fff',
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    marginTop: -28,
  },
  titleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 14,
  },
  title: {
    fontSize: 20,
    fontWeight: '800',
    color: '#14161B',
    flex: 1,
    marginRight: 10,
    lineHeight: 26,
  },
  price: {
    fontSize: 20,
    fontWeight: '800',
    color: '#14161B',
  },
  metaRow: {
    flexDirection: 'row',
    marginBottom: 22,
    flexWrap: 'wrap',
    gap: 8,
  },
  metaBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(184, 156, 125, 0.12)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
  },
  metaText: {
    color: '#14161B',
    fontWeight: '600',
    fontSize: 12,
  },
  variantContainer: {
    marginBottom: 22,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#14161B',
    marginBottom: 10,
  },
  sizeOptions: {
    flexDirection: 'row',
  },
  sizeOption: {
    paddingHorizontal: 18,
    paddingVertical: 9,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#E6E1D8',
    marginRight: 10,
  },
  sizeOptionActive: {
    borderColor: '#14161B',
    backgroundColor: '#14161B',
  },
  sizeText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#717680',
  },
  sizeTextActive: {
    color: '#fff',
  },
  descriptionContainer: {
    marginBottom: 20,
  },
  descriptionText: {
    fontSize: 14,
    color: '#555A64',
    lineHeight: 22,
    marginBottom: 10,
  },
  bottomBar: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 88,
    backgroundColor: '#fff',
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingBottom: 16,
    borderTopWidth: 1,
    borderTopColor: '#E6E1D8',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.05,
    shadowRadius: 10,
    elevation: 8,
  },
  quantityContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F8F6F2',
    borderRadius: 10,
    padding: 4,
    marginRight: 14,
    borderWidth: 1,
    borderColor: '#E6E1D8',
  },
  quantityBtn: {
    width: 34,
    height: 34,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderRadius: 8,
  },
  quantityText: {
    fontSize: 15,
    fontWeight: '700',
    color: '#14161B',
    marginHorizontal: 14,
  },
  addToCartBtn: {
    flex: 1,
    flexDirection: 'row',
    backgroundColor: '#811812',
    height: 48,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
  },
  addToCartText: {
    color: '#fff',
    fontSize: 15,
    fontWeight: '700',
  },
  pickupBox: {
    flexDirection: 'row',
    backgroundColor: '#FDF2F1',
    borderWidth: 1.5,
    borderColor: '#811812',
    borderRadius: 10,
    padding: 14,
    marginBottom: 16,
    alignItems: 'flex-start',
    gap: 12,
  },
  pickupIconWrap: {
    width: 34,
    height: 34,
    borderRadius: 8,
    backgroundColor: '#811812',
    justifyContent: 'center',
    alignItems: 'center',
  },
  pickupTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: '#811812',
    marginBottom: 4,
  },
  pickupSubtitle: {
    fontSize: 12,
    color: '#4B5563',
    lineHeight: 17,
  },
  whatsappRowBtn: {
    flexDirection: 'row',
    backgroundColor: '#25D366',
    borderRadius: 10,
    paddingVertical: 12,
    paddingHorizontal: 16,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20,
    shadowColor: '#25D366',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 5,
    elevation: 3,
  },
  whatsappRowText: {
    color: '#FFFFFF',
    fontWeight: '700',
    fontSize: 13,
  },
  whatsappFab: {
    width: 48,
    height: 48,
    borderRadius: 10,
    backgroundColor: '#25D366',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 10,
  },
});
