import React, { useState } from 'react';
import { StyleSheet, View, Text, ScrollView, TextInput, TouchableOpacity, Image, SafeAreaView, Dimensions, Alert, Linking } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { FontAwesome6, FontAwesome } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { CATEGORIES, PRODUCTS } from '@/constants/data';
import { useAppContext } from '@/context/AppContext';

const { width } = Dimensions.get('window');

export default function HomeScreen() {
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState('');
  const { cartCount, toggleFavorite, isFavorite, addToCart, products: contextProducts, categories: contextCategories } = useAppContext();

  const displayProducts = contextProducts && contextProducts.length > 0 ? contextProducts : PRODUCTS;
  const rawCategories = contextCategories && contextCategories.length > 0 ? contextCategories : CATEGORIES;
  const displayCategories = rawCategories.filter(
    (c: any) => c.productCount !== 0 && c.title !== 'Custom Furniture' && c.id !== 'custom-furniture' && c.slug !== 'custom-furniture'
  );

  const filteredProducts = displayProducts.filter((p: any) => {
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase().trim();
    return (
      p.title?.toLowerCase().includes(q) ||
      p.category?.toLowerCase().includes(q) ||
      p.material?.toLowerCase().includes(q) ||
      p.description?.toLowerCase().includes(q)
    );
  });

  const popularSuggestions = [
    'Dining Chair',
    'Saagwood Table',
    'Jhulla Swing',
    'Center Table',
    'King Bed',
  ];

  const handleAddToCart = (product: any) => {
    addToCart(product);
    Alert.alert("Added to Bag", `${product.title} has been added to your shopping bag.`);
  };

  const handleWhatsAppEnquiry = (product: any) => {
    const text = `Namaste Varina Furniture (Rajkot), I am inquiring about:\n\n*Product:* ${product.title}\n*Price:* ${product.price}\n*Material:* ${product.material}\n\nPlease confirm availability for store pickup at your Rajkot workshop.`;
    Linking.openURL(`https://wa.me/917600320003?text=${encodeURIComponent(text)}`);
  };

  const renderProductCard = (product: any, isHorizontal = false) => (
    <TouchableOpacity 
      key={product.id} 
      style={[styles.productCard, isHorizontal ? styles.horizontalCard : styles.gridCard]}
      onPress={() => router.push(`/product/${product.id}` as any)}
      activeOpacity={0.9}
    >
      <View style={styles.imageWrapper}>
        <Image source={{ uri: product.image }} style={styles.productImage} />
        <View style={styles.ratingBadge}>
          <FontAwesome name="star" size={11} color="#B89C7D" />
          <Text style={styles.ratingText}>{product.rating}</Text>
        </View>
        <TouchableOpacity 
          style={styles.heartBtn} 
          onPress={() => toggleFavorite(product.id)}
        >
          <FontAwesome name={isFavorite(product.id) ? "heart" : "heart-o"} size={16} color={isFavorite(product.id) ? "#811812" : "#14161B"} />
        </TouchableOpacity>
      </View>
      <View style={styles.productInfo}>
        <Text style={styles.productTitle} numberOfLines={1}>{product.title}</Text>
        <Text style={styles.productMaterial}>{product.material} {product.size ? `• ${product.size}` : ''}</Text>
        <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 4, gap: 4 }}>
          <FontAwesome6 name="store" size={10} color="#811812" />
          <Text style={{ fontSize: 10, color: '#811812', fontWeight: '700' }}>Store Pickup (Rajkot)</Text>
        </View>
        <View style={styles.productFooter}>
          <Text style={[styles.productPrice, { color: '#811812' }]}>{product.price}</Text>
          <View style={{ flexDirection: 'row', gap: 6 }}>
            <TouchableOpacity 
              style={{ width: 30, height: 30, borderRadius: 8, backgroundColor: '#25D366', justifyContent: 'center', alignItems: 'center' }} 
              onPress={() => handleWhatsAppEnquiry(product)}
            >
              <FontAwesome name="whatsapp" size={16} color="#fff" />
            </TouchableOpacity>
            <TouchableOpacity style={[styles.addBtn, { backgroundColor: '#811812' }]} onPress={() => handleAddToCart(product)}>
              <FontAwesome6 name="plus" size={13} color="#fff" />
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </TouchableOpacity>
  );

  const renderFeedCard = (product: any) => (
    <TouchableOpacity 
      key={`feed-${product.id}`} 
      style={styles.feedCard}
      onPress={() => router.push(`/product/${product.id}` as any)}
      activeOpacity={0.9}
    >
      <View style={styles.feedImageWrapper}>
        <Image source={{ uri: product.image }} style={styles.feedProductImage} />
        <View style={styles.feedRatingBadge}>
          <FontAwesome name="star" size={12} color="#B89C7D" />
          <Text style={styles.feedRatingText}>{product.rating}</Text>
        </View>
        <TouchableOpacity 
          style={styles.feedHeartBtn} 
          onPress={() => toggleFavorite(product.id)}
        >
          <FontAwesome name={isFavorite(product.id) ? "heart" : "heart-o"} size={18} color={isFavorite(product.id) ? "#811812" : "#14161B"} />
        </TouchableOpacity>
      </View>
      <View style={styles.feedProductInfo}>
        <View style={styles.feedTitleRow}>
          <Text style={styles.feedProductTitle} numberOfLines={1}>{product.title}</Text>
          <Text style={[styles.feedProductPrice, { color: '#811812' }]}>{product.price}</Text>
        </View>
        <Text style={styles.feedProductDesc} numberOfLines={2}>{product.description}</Text>
        
        <View style={{ flexDirection: 'row', alignItems: 'center', marginVertical: 6, gap: 5 }}>
          <FontAwesome6 name="store" size={11} color="#811812" />
          <Text style={{ fontSize: 11, color: '#811812', fontWeight: '700' }}>Store Pickup Only • Rajkot Workshop (Gujarat)</Text>
        </View>

        <View style={styles.feedFooter}>
          <View style={styles.feedTags}>
            <View style={styles.feedTag}>
              <Text style={styles.feedTagText}>{product.material}</Text>
            </View>
            {product.size && (
              <View style={styles.feedTag}>
                <Text style={styles.feedTagText}>{product.size}</Text>
              </View>
            )}
          </View>
          <View style={{ flexDirection: 'row', gap: 8 }}>
            <TouchableOpacity 
              style={{ flexDirection: 'row', alignItems: 'center', backgroundColor: '#25D366', paddingHorizontal: 12, paddingVertical: 8, borderRadius: 8 }} 
              onPress={() => handleWhatsAppEnquiry(product)}
            >
              <FontAwesome name="whatsapp" size={15} color="#fff" style={{ marginRight: 6 }} />
              <Text style={{ color: '#fff', fontSize: 12, fontWeight: '700' }}>WhatsApp</Text>
            </TouchableOpacity>
            <TouchableOpacity style={[styles.feedAddBtn, { backgroundColor: '#811812' }]} onPress={() => handleAddToCart(product)}>
              <FontAwesome6 name="bag-shopping" size={14} color="#fff" style={{marginRight: 6}} />
              <Text style={styles.feedAddBtnText}>Add</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar style="dark" />
      
      {/* Header section with Visible Dark Logo */}
      <View style={styles.header}>
        <View>
          <Image
            source={require('../../assets/varina-logo-dark.png')}
            style={{ width: 150, height: 44, resizeMode: 'contain' }}
          />
          <Text style={styles.sinceBadge}>Since 1977 • Rajkot, Gujarat</Text>
        </View>
        <View style={styles.headerRight}>
          <TouchableOpacity style={styles.iconBtn} onPress={() => router.push('/orders' as any)}>
            <FontAwesome6 name="receipt" size={18} color="#14161B" />
          </TouchableOpacity>
          <TouchableOpacity style={[styles.iconBtn, { marginLeft: 10 }]} onPress={() => router.push('/cart' as any)}>
            <FontAwesome6 name="bag-shopping" size={18} color="#14161B" />
            {cartCount > 0 && (
              <View style={styles.badge}>
                <Text style={styles.badgeText}>{cartCount}</Text>
              </View>
            )}
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 120 }}>
        
        {/* Gujarat Audience Notice: Store Pickup Only */}
        <View style={{ marginHorizontal: 15, marginTop: 8, marginBottom: 14, backgroundColor: '#FDF2F1', borderWidth: 1.5, borderColor: '#811812', borderRadius: 10, padding: 12, flexDirection: 'row', alignItems: 'center', gap: 10 }}>
          <View style={{ width: 34, height: 34, borderRadius: 8, backgroundColor: '#811812', justifyContent: 'center', alignItems: 'center' }}>
            <FontAwesome6 name="store" size={15} color="#fff" />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={{ fontSize: 12, fontWeight: '800', color: '#811812' }}>Gujarat Store Pickup Only (Rajkot)</Text>
            <Text style={{ fontSize: 11, color: '#4B5563', marginTop: 1 }}>
              No delivery service. Pick up orders from our Rajkot workshop. Zero pickup charges!
            </Text>
          </View>
        </View>

        {/* Search Bar with Live Suggestions */}
        <View style={styles.searchContainer}>
          <View style={styles.searchBox}>
            <FontAwesome6 name="magnifying-glass" size={15} color="#811812" style={styles.searchIcon} />
            <TextInput 
              style={styles.searchInput}
              placeholder="Search dining, beds, swings, tables... (Live)"
              value={searchQuery}
              onChangeText={setSearchQuery}
              placeholderTextColor="#9B9890"
            />
            {searchQuery.length > 0 && (
              <TouchableOpacity onPress={() => setSearchQuery('')} style={{ padding: 4 }}>
                <FontAwesome6 name="xmark" size={14} color="#9B9890" />
              </TouchableOpacity>
            )}
          </View>
          <TouchableOpacity 
            style={[styles.filterBtn, { backgroundColor: '#25D366' }]} 
            onPress={() => Linking.openURL('https://wa.me/917600320003?text=Namaste%20Varina%20Furniture%2C%20I%20have%20an%20enquiry%20regarding%20store%20pickup%20at%20Rajkot%20workshop.')}
          >
            <FontAwesome name="whatsapp" size={20} color="#fff" />
          </TouchableOpacity>
        </View>

        {/* Live Search Quick Suggestion Chips */}
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 14 }} contentContainerStyle={{ paddingHorizontal: 15, gap: 6 }}>
          {popularSuggestions.map((s, i) => (
            <TouchableOpacity 
              key={i} 
              onPress={() => setSearchQuery(s)}
              style={{
                backgroundColor: searchQuery === s ? '#811812' : '#F8F6F2',
                borderWidth: 1,
                borderColor: searchQuery === s ? '#811812' : '#E6E1D8',
                borderRadius: 16,
                paddingHorizontal: 12,
                paddingVertical: 6,
              }}
            >
              <Text style={{ fontSize: 12, fontWeight: '700', color: searchQuery === s ? '#fff' : '#14161B' }}>
                {s}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        {searchQuery.trim().length > 0 ? (
          /* Live Search Results View */
          <View style={{ paddingHorizontal: 15, marginBottom: 20 }}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
              <Text style={{ fontSize: 16, fontWeight: '800', color: '#14161B' }}>
                Found {filteredProducts.length} Results for "{searchQuery}"
              </Text>
              <TouchableOpacity onPress={() => setSearchQuery('')}>
                <Text style={{ fontSize: 13, color: '#811812', fontWeight: '700' }}>Clear Search</Text>
              </TouchableOpacity>
            </View>

            {filteredProducts.length === 0 ? (
              <View style={{ padding: 40, alignItems: 'center', backgroundColor: '#F8F6F2', borderRadius: 12 }}>
                <FontAwesome6 name="magnifying-glass" size={32} color="#811812" style={{ marginBottom: 10 }} />
                <Text style={{ fontSize: 15, fontWeight: '700', color: '#14161B' }}>No pieces matched "{searchQuery}"</Text>
                <Text style={{ fontSize: 13, color: '#717680', marginTop: 4, textAlign: 'center' }}>
                  Try another term or chat with our Rajkot workshop directly on WhatsApp.
                </Text>
                <TouchableOpacity 
                  onPress={() => Linking.openURL(`https://wa.me/917600320003?text=${encodeURIComponent(`Namaste Varina Furniture, I am searching for: ${searchQuery}. Please advise.`)}`)}
                  style={{ marginTop: 14, flexDirection: 'row', alignItems: 'center', backgroundColor: '#25D366', paddingHorizontal: 16, paddingVertical: 10, borderRadius: 8 }}
                >
                  <FontAwesome name="whatsapp" size={16} color="#fff" style={{ marginRight: 8 }} />
                  <Text style={{ color: '#fff', fontWeight: '700', fontSize: 13 }}>Ask Workshop on WhatsApp</Text>
                </TouchableOpacity>
              </View>
            ) : (
              <View style={styles.feedContainer}>
                {filteredProducts.map((product: any) => renderFeedCard(product))}
              </View>
            )}
          </View>
        ) : (
          /* Regular Home Feed */
          <>
            {/* Promo Banner */}
            <View style={styles.bannerContainer}>
              <Image 
                source={{ uri: 'https://images.unsplash.com/photo-1618220179428-22790b46a0eb?auto=format&fit=crop&w=800&q=80' }}
                style={styles.bannerImage}
              />
              <View style={styles.bannerOverlay}>
                <View style={styles.bannerTag}>
                  <Text style={styles.bannerTagText}>ROYAL WOOD WORKSHOP</Text>
                </View>
                <Text style={styles.bannerTitle}>Solid Saagwood & Teak Wood Furniture</Text>
                <TouchableOpacity style={styles.shopBtn} onPress={() => router.push('/cart' as any)}>
                  <Text style={styles.shopBtnText}>Explore Furniture</Text>
                  <FontAwesome6 name="arrow-right" size={11} color="#FFFFFF" style={{marginLeft: 6}}/>
                </TouchableOpacity>
              </View>
            </View>

            {/* Categories */}
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Furniture Categories</Text>
            </View>
            
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 25 }} contentContainerStyle={{ paddingHorizontal: 15 }}>
              {displayCategories.map((category: any) => (
                <TouchableOpacity 
                  key={category.id} 
                  style={styles.categoryItem}
                  onPress={() => router.push(`/category/${category.id}` as any)}
                  activeOpacity={0.8}
                >
                  <View style={styles.categoryImageContainer}>
                    <Image source={{ uri: category.image }} style={styles.categoryImage} />
                    <View style={styles.categoryDarken} />
                    <Text style={styles.categoryTitleInside} numberOfLines={2}>{category.title}</Text>
                  </View>
                </TouchableOpacity>
              ))}
            </ScrollView>

            {/* Custom Furniture Banner */}
            <View style={styles.bespokeBanner}>
              <View style={styles.bespokeOverlay}>
                <View style={styles.bespokeBadge}>
                  <Text style={styles.bespokeBadgeText}>SINCE 1977 WORKSHOP</Text>
                </View>
                <Text style={styles.bespokeTitle}>Custom Wooden Furniture</Text>
                <Text style={styles.bespokeSubtitle}>Made according to your dimensions and design in Rajkot, Gujarat.</Text>
                <TouchableOpacity style={styles.bespokeBtn} onPress={() => router.push('/custom-quote' as any)}>
                  <Text style={styles.bespokeBtnText}>Get Custom Quote</Text>
                  <FontAwesome6 name="pen-ruler" size={13} color="#14161B" style={{marginLeft: 8}} />
                </TouchableOpacity>
              </View>
            </View>

            {/* Featured Products */}
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Popular Furniture</Text>
            </View>

            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.popularScroll} contentContainerStyle={{ paddingHorizontal: 15 }}>
              {displayProducts.slice(0, 5).map((product: any) => 
                renderProductCard(product, true)
              )}
            </ScrollView>

            {/* All Products Feed */}
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>All Furniture ({displayProducts.length}+ Pieces)</Text>
            </View>

            <View style={styles.feedContainer}>
              {displayProducts.map((product: any) => renderFeedCard(product))}
            </View>
          </>
        )}

      </ScrollView>

      {/* Floating Bottom Navigation */}
      <View style={styles.bottomNav}>
        <TouchableOpacity style={styles.navItem} onPress={() => router.push('/home' as any)}>
          <FontAwesome6 name="house" size={20} color="#14161B" />
          <View style={styles.navDot} />
        </TouchableOpacity>
        <TouchableOpacity style={styles.navItem} onPress={() => router.push('/cart' as any)}>
          <FontAwesome6 name="bag-shopping" size={20} color="#9B9890" />
          {cartCount > 0 && (
            <View style={[styles.badge, { top: 4, right: 8 }]}>
              <Text style={styles.badgeText}>{cartCount}</Text>
            </View>
          )}
        </TouchableOpacity>
        <TouchableOpacity style={styles.navItem} onPress={() => router.push('/custom-quote' as any)}>
          <View style={styles.navCenterBtn}>
            <FontAwesome6 name="gem" size={18} color="#B89C7D" />
          </View>
        </TouchableOpacity>
        <TouchableOpacity style={styles.navItem} onPress={() => router.push('/orders' as any)}>
          <FontAwesome6 name="receipt" size={20} color="#9B9890" />
        </TouchableOpacity>
        <TouchableOpacity style={styles.navItem} onPress={() => router.push('/orders' as any)}>
          <FontAwesome6 name="user" size={20} color="#9B9890" />
        </TouchableOpacity>
      </View>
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
    paddingTop: 16,
    paddingBottom: 14,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E6E1D8',
  },
  sinceBadge: {
    fontSize: 10,
    fontWeight: '700',
    color: '#B89C7D',
    letterSpacing: 0.8,
    textTransform: 'uppercase',
    marginTop: 2,
  },
  headerRight: {
    flexDirection: 'row',
  },
  iconBtn: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: '#F8F6F2',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E6E1D8',
  },
  badge: {
    position: 'absolute',
    top: -3,
    right: -4,
    minWidth: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: '#B89C7D',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 4,
  },
  badgeText: {
    color: '#fff',
    fontSize: 10,
    fontWeight: '800',
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: 15,
    marginVertical: 18,
  },
  searchBox: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    height: 50,
    borderRadius: 10,
    paddingHorizontal: 16,
    borderWidth: 1,
    borderColor: '#E6E1D8',
  },
  searchIcon: {
    marginRight: 10,
  },
  searchInput: {
    flex: 1,
    fontSize: 13,
    color: '#14161B',
  },
  filterBtn: {
    width: 50,
    height: 50,
    borderRadius: 10,
    backgroundColor: '#14161B',
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 12,
  },
  bannerContainer: {
    marginHorizontal: 15,
    height: 190,
    borderRadius: 12,
    overflow: 'hidden',
    marginBottom: 28,
  },
  bannerImage: {
    width: '100%',
    height: '100%',
  },
  bannerOverlay: {
    position: 'absolute',
    inset: 0,
    backgroundColor: 'rgba(18, 19, 22, 0.65)',
    padding: 24,
    justifyContent: 'center',
  },
  bannerTag: {
    backgroundColor: 'rgba(184, 156, 125, 0.25)',
    borderWidth: 1,
    borderColor: '#B89C7D',
    alignSelf: 'flex-start',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 4,
    marginBottom: 10,
  },
  bannerTagText: {
    color: '#F3ECE3',
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 1,
  },
  bannerTitle: {
    color: '#fff',
    fontSize: 22,
    fontWeight: '700',
    width: '85%',
    marginBottom: 14,
    lineHeight: 28,
  },
  shopBtn: {
    backgroundColor: '#811812',
    paddingHorizontal: 16,
    paddingVertical: 9,
    borderRadius: 6,
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    shadowColor: '#811812',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 3,
  },
  shopBtnText: {
    color: '#fff',
    fontWeight: '700',
    fontSize: 12,
    letterSpacing: 0.5,
    textTransform: 'uppercase',
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 18,
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#14161B',
    letterSpacing: 0.3,
  },
  categoryItem: {
    width: 96,
    marginHorizontal: 5,
  },
  categoryImageContainer: {
    width: 96,
    height: 115,
    borderRadius: 8,
    overflow: 'hidden',
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#E6E1D8',
  },
  categoryImage: {
    width: '100%',
    height: '100%',
  },
  categoryDarken: {
    position: 'absolute',
    inset: 0,
    backgroundColor: 'rgba(20, 22, 27, 0.45)',
  },
  categoryTitleInside: {
    position: 'absolute',
    bottom: 8,
    left: 6,
    right: 6,
    color: '#fff',
    fontSize: 11,
    fontWeight: '700',
    textAlign: 'center',
  },
  popularScroll: {
    marginBottom: 28,
  },
  productCard: {
    backgroundColor: '#fff',
    borderRadius: 8,
    padding: 12,
    borderWidth: 1,
    borderColor: '#E6E1D8',
    marginBottom: 20,
  },
  horizontalCard: {
    width: 220,
    marginHorizontal: 6,
  },
  gridCard: {
    width: (width - 45) / 2,
    marginHorizontal: 5,
  },
  imageWrapper: {
    position: 'relative',
    marginBottom: 10,
  },
  productImage: {
    width: '100%',
    height: 145,
    borderRadius: 6,
    backgroundColor: '#F8F6F2',
  },
  ratingBadge: {
    position: 'absolute',
    top: 8,
    left: 8,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.92)',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 4,
  },
  ratingText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#14161B',
    marginLeft: 4,
  },
  heartBtn: {
    position: 'absolute',
    top: 8,
    right: 8,
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: 'rgba(255,255,255,0.92)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  productInfo: {
    paddingHorizontal: 2,
  },
  productTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#14161B',
    marginBottom: 4,
  },
  productMaterial: {
    fontSize: 11,
    color: '#6B6861',
    marginBottom: 10,
  },
  productFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderTopWidth: 1,
    borderTopColor: '#E6E1D8',
    paddingTop: 8,
  },
  productPrice: {
    fontSize: 15,
    fontWeight: '700',
    color: '#811812',
  },
  addBtn: {
    width: 30,
    height: 30,
    borderRadius: 6,
    backgroundColor: '#811812',
    justifyContent: 'center',
    alignItems: 'center',
  },
  bespokeBanner: {
    marginHorizontal: 15,
    marginBottom: 25,
    borderRadius: 8,
    backgroundColor: '#14161B',
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#B89C7D',
  },
  bespokeOverlay: {
    padding: 22,
  },
  bespokeBadge: {
    backgroundColor: 'rgba(184, 156, 125, 0.2)',
    borderWidth: 1,
    borderColor: '#B89C7D',
    alignSelf: 'flex-start',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 4,
    marginBottom: 10,
  },
  bespokeBadgeText: {
    color: '#D4C7B2',
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 1,
  },
  bespokeTitle: {
    color: '#fff',
    fontSize: 19,
    fontWeight: '700',
    marginBottom: 6,
  },
  bespokeSubtitle: {
    color: '#D4CDC2',
    fontSize: 12,
    lineHeight: 18,
    marginBottom: 16,
  },
  bespokeBtn: {
    backgroundColor: '#FFFFFF',
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 4,
  },
  bespokeBtnText: {
    color: '#14161B',
    fontSize: 12,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  feedContainer: {
    paddingHorizontal: 15,
  },
  feedCard: {
    backgroundColor: '#fff',
    borderRadius: 8,
    padding: 16,
    borderWidth: 1,
    borderColor: '#E6E1D8',
    marginBottom: 22,
  },
  feedImageWrapper: {
    position: 'relative',
    marginBottom: 14,
  },
  feedProductImage: {
    width: '100%',
    height: 220,
    borderRadius: 6,
    backgroundColor: '#F8F6F2',
  },
  feedRatingBadge: {
    position: 'absolute',
    top: 10,
    left: 10,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.92)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
  },
  feedRatingText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#14161B',
    marginLeft: 4,
  },
  feedHeartBtn: {
    position: 'absolute',
    top: 10,
    right: 10,
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(255,255,255,0.92)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  feedProductInfo: {
    paddingHorizontal: 4,
  },
  feedTitleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  feedProductTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#14161B',
    flex: 1,
  },
  feedProductPrice: {
    fontSize: 16,
    fontWeight: '700',
    color: '#811812',
    marginLeft: 10,
  },
  feedProductDesc: {
    fontSize: 12,
    color: '#6B6861',
    lineHeight: 18,
    marginBottom: 14,
  },
  feedFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderTopWidth: 1,
    borderTopColor: '#E6E1D8',
    paddingTop: 12,
  },
  feedTags: {
    flexDirection: 'row',
  },
  feedTag: {
    backgroundColor: '#F8F6F2',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 4,
    marginRight: 8,
    borderWidth: 1,
    borderColor: '#E6E1D8',
  },
  feedTagText: {
    fontSize: 11,
    fontWeight: '600',
    color: '#6B6861',
  },
  feedAddBtn: {
    flexDirection: 'row',
    backgroundColor: '#811812',
    paddingHorizontal: 18,
    paddingVertical: 9,
    borderRadius: 6,
    alignItems: 'center',
  },
  feedAddBtnText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  bottomNav: {
    position: 'absolute',
    bottom: 25,
    left: 20,
    right: 20,
    height: 66,
    backgroundColor: '#FFFFFF',
    borderRadius: 33,
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E6E1D8',
    shadowColor: '#14161B',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.1,
    shadowRadius: 16,
    elevation: 8,
  },
  navItem: {
    alignItems: 'center',
    justifyContent: 'center',
    width: 48,
    height: 48,
  },
  navCenterBtn: {
    width: 46,
    height: 46,
    borderRadius: 23,
    backgroundColor: '#14161B',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#B89C7D',
  },
  navDot: {
    width: 4,
    height: 4,
    borderRadius: 2,
    backgroundColor: '#B89C7D',
    marginTop: 4,
  },
});
