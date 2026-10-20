import React, { useState, useEffect, useRef, useMemo } from 'react';
import {
  StyleSheet,
  View,
  Text,
  ScrollView,
  TextInput,
  TouchableOpacity,
  Image,
  Dimensions,
  Alert,
  Linking,
  ActivityIndicator,
  BackHandler,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { FontAwesome6, FontAwesome } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { CATEGORIES, PRODUCTS } from '@/constants/data';
import { useAppContext } from '@/context/AppContext';
import BottomNavBar from '@/components/BottomNavBar';
import BannerCarousel from '@/components/BannerCarousel';
import { PrimaryButton, SecondaryButton, WhatsAppButton } from '@/components/ui/Button';
import { productsApi, normalizeImageUrl } from '@/services/api';
import { sweetAlert } from '@/components/ui/SweetAlert';

const { width } = Dimensions.get('window');

export default function HomeScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [searchQuery, setSearchQuery] = useState('');
  const [debouncedQuery, setDebouncedQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('ALL');
  const [isSearching, setIsSearching] = useState(false);
  const [searchError, setSearchError] = useState<string | null>(null);
  const [apiSearchResults, setApiSearchResults] = useState<any[] | null>(null);
  const requestIdRef = useRef(0);

  const {
    cartCount,
    toggleFavorite,
    isFavorite,
    addToCart,
    products: contextProducts,
    categories: contextCategories,
    banners,
  } = useAppContext();

  const displayProducts = contextProducts && contextProducts.length > 0 ? contextProducts : PRODUCTS;
  const rawCategories = contextCategories && contextCategories.length > 0 ? contextCategories : CATEGORIES;
  const displayCategories = rawCategories.filter(
    (c: any) =>
      c.productCount !== 0 &&
      c.title !== 'Custom Furniture' &&
      c.id !== 'custom-furniture' &&
      c.slug !== 'custom-furniture'
  );

  // Debounce search query by 300 ms
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedQuery(searchQuery.trim());
    }, 300);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  // Connect to backend products search API with stale request protection
  useEffect(() => {
    const trimmed = debouncedQuery.trim();
    const isFiltered = trimmed.length > 0 || selectedCategory !== 'ALL';

    if (!isFiltered) {
      setApiSearchResults(null);
      setIsSearching(false);
      setSearchError(null);
      return;
    }

    const currentReqId = ++requestIdRef.current;
    setIsSearching(true);
    setSearchError(null);

    const catParam = selectedCategory !== 'ALL' ? selectedCategory : undefined;

    productsApi
      .getProducts({
        search: trimmed || undefined,
        category: catParam,
      })
      .then((res) => {
        if (currentReqId === requestIdRef.current) {
          setApiSearchResults(res || []);
          setIsSearching(false);
        }
      })
      .catch((err) => {
        if (currentReqId === requestIdRef.current) {
          console.warn('Backend search API notice:', err.message);
          setIsSearching(false);
          // Fall back to client filtering over loaded context products
          setApiSearchResults(null);
        }
      });
  }, [debouncedQuery, selectedCategory]);

  const selectedCatObj: any = displayCategories.find(
    (c: any) => c.id === selectedCategory || c.slug === selectedCategory
  );

  // Compute active products combining search, category, and backend results
  const activeFilteredProducts = useMemo(() => {
    const trimmed = debouncedQuery.toLowerCase().trim();

    // If backend returned results for this query/category combination
    if (apiSearchResults !== null && !isSearching) {
      return apiSearchResults.map((p: any) => ({
        id: p.id,
        title: p.title,
        price:
          typeof p.salePrice === 'number' && p.salePrice > 0
            ? `₹${p.salePrice.toLocaleString('en-IN')}`
            : typeof p.basePrice === 'number'
            ? `₹${p.basePrice.toLocaleString('en-IN')}`
            : p.price || '₹24,999',
        image: normalizeImageUrl(p.images?.[0]?.url || p.image),
        rating: p.rating || 4.9,
        reviewsCount: p.reviewsCount || 14,
        category: p.category?.title || p.category || 'Saagwood Furniture',
        categoryId: p.categoryId,
        material: p.material || 'Solid Saagwood',
        description: p.description || '',
        sku: p.sku || '',
      }));
    }

    // Otherwise filter from the active client dataset
    return displayProducts.filter((p: any) => {
      // Category filter
      const matchesCat =
        selectedCategory === 'ALL' ||
        p.categoryId === selectedCategory ||
        p.category?.toLowerCase() === selectedCategory.toLowerCase() ||
        (selectedCatObj && p.category?.toLowerCase() === selectedCatObj.title?.toLowerCase()) ||
        (selectedCatObj?.slug && p.category?.toLowerCase() === selectedCatObj.slug?.toLowerCase());

      if (!matchesCat) return false;

      // Search query filter (matches name, category, material, description, SKU)
      if (!trimmed) return true;

      return (
        p.title?.toLowerCase().includes(trimmed) ||
        p.category?.toLowerCase().includes(trimmed) ||
        p.material?.toLowerCase().includes(trimmed) ||
        p.description?.toLowerCase().includes(trimmed) ||
        p.sku?.toLowerCase().includes(trimmed)
      );
    });
  }, [apiSearchResults, isSearching, debouncedQuery, selectedCategory, displayProducts, selectedCatObj]);

  const isFilterActive =
    debouncedQuery.length > 0 || searchQuery.trim().length > 0 || selectedCategory !== 'ALL';

  const handleClearAllFilters = () => {
    setSearchQuery('');
    setDebouncedQuery('');
    setSelectedCategory('ALL');
    setApiSearchResults(null);
  };

  const handleAddToCart = (product: any) => {
    addToCart(product);
    sweetAlert.success('Added to Bag', `${product.title} has been added to your shopping bag.`);
  };

  const handleWhatsAppEnquiry = (product: any) => {
    const text = `Namaste Varina Furniture (Rajkot), I am inquiring about:\n\n*Product:* ${product.title}\n*Price:* ${product.price}\n*Material:* ${product.material}\n\nPlease confirm availability for store pickup at your Rajkot workshop.`;
    Linking.openURL(`https://wa.me/917600320003?text=${encodeURIComponent(text)}`);
  };

  // Android Hardware Back Button to clear search/category filter before exiting
  useEffect(() => {
    const onBackPress = () => {
      if (isFilterActive) {
        handleClearAllFilters();
        return true;
      }
      return false;
    };
    const sub = BackHandler.addEventListener('hardwareBackPress', onBackPress);
    return () => sub.remove();
  }, [isFilterActive]);

  const galleryProduct = displayProducts.find(
    (p: any) => p.id === '627eaf78-0294-4270-948f-ebffa0fc2665'
  );
  const galleryProductImage =
    galleryProduct?.image || normalizeImageUrl('/uploads/catalog/hdf_ss_p26_img01.png');
  const galleryProductPrice = galleryProduct?.price || '₹23,000';

  const renderProductCard = (product: any, isHorizontal = false) => (
    <TouchableOpacity 
      key={product.id} 
      style={[styles.productCard, isHorizontal ? styles.horizontalCard : styles.gridCard]}
      onPress={() => router.push(`/product/${product.id}` as any)}
      activeOpacity={0.9}
    >
      <View style={styles.imageWrapper}>
        <Image
          source={{ uri: product.image }}
          style={styles.productImage}
          resizeMode="contain"
        />
        <View style={styles.ratingBadge}>
          <FontAwesome name="star" size={11} color="#811812" />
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
        <Text style={styles.productTitle} numberOfLines={1} ellipsizeMode="tail">{product.title}</Text>
        <Text style={styles.productMaterial} numberOfLines={1} ellipsizeMode="tail">{product.material || 'Solid Saagwood'}</Text>
        <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 6, gap: 4 }}>
          <FontAwesome6 name="store" size={10} color="#811812" />
          <Text style={{ fontSize: 10, color: '#811812', fontWeight: '700', flexShrink: 1 }} numberOfLines={1}>Store Pickup (Rajkot)</Text>
        </View>
        <View style={styles.productFooter}>
          <Text style={[styles.productPrice, { color: '#811812', flexShrink: 0 }]}>{product.price}</Text>
          <View style={{ flexDirection: 'row', gap: 6, alignItems: 'center' }}>
            <TouchableOpacity 
              style={styles.cardWaBtn} 
              onPress={() => handleWhatsAppEnquiry(product)}
              accessibilityRole="button"
              accessibilityLabel="Enquire on WhatsApp"
            >
              <FontAwesome name="whatsapp" size={15} color="#fff" />
            </TouchableOpacity>
            <PrimaryButton
              size="sm"
              iconName="plus"
              iconType="fa6"
              onPress={() => handleAddToCart(product)}
              style={styles.cardAddBtn}
            />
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
        <Image
          source={{ uri: product.image }}
          style={styles.feedProductImage}
          resizeMode="contain"
        />
        <View style={styles.feedRatingBadge}>
          <FontAwesome name="star" size={12} color="#811812" />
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
          <Text style={styles.feedProductTitle} numberOfLines={1} ellipsizeMode="tail">{product.title}</Text>
          <Text style={[styles.feedProductPrice, { color: '#811812', flexShrink: 0 }]}>{product.price}</Text>
        </View>
        <Text style={styles.feedProductDesc} numberOfLines={2} ellipsizeMode="tail">{product.description}</Text>
        
        <View style={{ flexDirection: 'row', alignItems: 'center', marginVertical: 6, gap: 5 }}>
          <FontAwesome6 name="store" size={11} color="#811812" />
          <Text style={{ fontSize: 11, color: '#811812', fontWeight: '700', flexShrink: 1 }} numberOfLines={1}>Store Pickup Only • Rajkot Workshop (Gujarat)</Text>
        </View>

        <View style={styles.feedFooter}>
          <View style={styles.feedTags}>
            <View style={styles.feedTag}>
              <Text style={styles.feedTagText} numberOfLines={1}>{product.material || 'Solid Saagwood'}</Text>
            </View>
          </View>
          <View style={{ flexDirection: 'row', gap: 8, alignItems: 'center' }}>
            <WhatsAppButton
              size="sm"
              onPress={() => handleWhatsAppEnquiry(product)}
            />
            <PrimaryButton
              title="Add"
              size="sm"
              iconName="bag-shopping"
              iconType="fa6"
              onPress={() => handleAddToCart(product)}
            />
          </View>
        </View>
      </View>
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      <StatusBar style="dark" />
      
      {/* Header section with Top-Left Logo Aligned with Content */}
      <View style={[styles.header, { paddingTop: Math.max(insets.top, 12) }]}>
        <View style={styles.logoContainer}>
          <Image
            source={require('../../assets/varina-logo-dark.png')}
            style={styles.logoImage}
            resizeMode="contain"
          />
        </View>
        <View style={styles.headerRight}>
          <TouchableOpacity style={styles.iconBtn} onPress={() => router.push('/account' as any)}>
            <FontAwesome6 name="user" size={17} color="#14161B" />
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
        
        {/* 1. Search Bar with Live Debounce and Smaller Text */}
        <View style={styles.searchContainer}>
          <View style={styles.searchBox}>
            <FontAwesome6 name="magnifying-glass" size={14} color="#811812" style={styles.searchIcon} />
            <TextInput 
              style={styles.searchInput}
              placeholder="Search dining, beds, swings, tables... (Live)"
              value={searchQuery}
              onChangeText={setSearchQuery}
              placeholderTextColor="#9B9890"
              returnKeyType="search"
              autoCapitalize="none"
              autoCorrect={false}
            />
            {isSearching && (
              <ActivityIndicator size="small" color="#811812" style={{ marginRight: 6 }} />
            )}
            {searchQuery.length > 0 && (
              <TouchableOpacity onPress={() => setSearchQuery('')} style={{ padding: 6 }}>
                <FontAwesome6 name="xmark" size={14} color="#8E95A2" />
              </TouchableOpacity>
            )}
          </View>
          <TouchableOpacity 
            style={[styles.filterBtn, { backgroundColor: '#25D366' }]} 
            onPress={() => Linking.openURL('https://wa.me/917600320003?text=Namaste%20Varina%20Furniture%2C%20I%20have%20an%20enquiry%20regarding%20store%20pickup%20at%20Rajkot%20workshop.')}
            accessibilityLabel="Enquire on WhatsApp"
          >
            <FontAwesome name="whatsapp" size={20} color="#fff" />
          </TouchableOpacity>
        </View>

        {/* 2. Working Categories Section Immediately Below Search Bar */}
        <View style={styles.categoriesBarWrapper}>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.categoriesScrollContent}
            keyboardShouldPersistTaps="handled"
          >
            {/* All Pieces Option */}
            <TouchableOpacity
              onPress={() => setSelectedCategory('ALL')}
              style={[
                styles.categoryChip,
                selectedCategory === 'ALL' && styles.categoryChipActive,
              ]}
              activeOpacity={0.8}
            >
              <FontAwesome6
                name="layer-group"
                size={11}
                color={selectedCategory === 'ALL' ? '#FFFFFF' : '#811812'}
                style={{ marginRight: 6 }}
              />
              <Text
                style={[
                  styles.categoryChipText,
                  selectedCategory === 'ALL' && styles.categoryChipTextActive,
                ]}
              >
                All Pieces ({displayProducts.length})
              </Text>
            </TouchableOpacity>

            {/* Backend Categories */}
            {displayCategories.map((cat: any) => {
              const isSelected = selectedCategory === cat.id || selectedCategory === cat.slug;
              const count =
                cat.productCount !== undefined
                  ? cat.productCount
                  : displayProducts.filter(
                      (p: any) =>
                        p.categoryId === cat.id ||
                        p.category?.toLowerCase() === cat.title?.toLowerCase() ||
                        p.category?.toLowerCase() === cat.slug?.toLowerCase()
                    ).length;

              return (
                <TouchableOpacity
                  key={cat.id || cat.slug}
                  onPress={() => setSelectedCategory(isSelected ? 'ALL' : (cat.id || cat.slug))}
                  style={[
                    styles.categoryChip,
                    isSelected && styles.categoryChipActive,
                  ]}
                  activeOpacity={0.8}
                >
                  <Text
                    style={[
                      styles.categoryChipText,
                      isSelected && styles.categoryChipTextActive,
                    ]}
                  >
                    {cat.title} {count > 0 ? `(${count})` : ''}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </ScrollView>
        </View>

        {/* Conditional View: Filtered Results vs Main Home Feed */}
        {isFilterActive ? (
          <View style={{ marginBottom: 20 }}>
            {/* Filter Results Status Header */}
            <View style={[styles.filterHeader, { marginHorizontal: 15 }]}>
              <View style={{ flex: 1, marginRight: 8 }}>
                <Text style={styles.filterHeading}>
                  {searchQuery.trim().length > 0 && selectedCategory !== 'ALL'
                    ? `Found ${activeFilteredProducts.length} results in ${selectedCatObj?.title || 'Category'} for "${searchQuery.trim()}"`
                    : searchQuery.trim().length > 0
                    ? `Found ${activeFilteredProducts.length} results for "${searchQuery.trim()}"`
                    : `Showing ${activeFilteredProducts.length} ${selectedCatObj?.title || 'Pieces'}`}
                </Text>
                <Text style={{ fontSize: 11, color: '#8E95A2', marginTop: 1 }}>
                  Gujarat Store Pickup • Real backend inventory
                </Text>
              </View>
              <TouchableOpacity onPress={handleClearAllFilters} style={styles.clearFilterBtn}>
                <FontAwesome6 name="arrow-rotate-left" size={11} color="#811812" style={{ marginRight: 4 }} />
                <Text style={styles.clearFilterText}>Reset</Text>
              </TouchableOpacity>
            </View>

            {/* Loading Indicator */}
            {isSearching ? (
              <View style={{ marginHorizontal: 15, padding: 40, alignItems: 'center', backgroundColor: '#FFFFFF', borderRadius: 12, borderWidth: 1, borderColor: '#E6E1D8' }}>
                <ActivityIndicator size="large" color="#811812" />
                <Text style={{ fontSize: 14, fontWeight: '700', color: '#14161B', marginTop: 12 }}>
                  Searching Handcrafted Catalog...
                </Text>
                <Text style={{ fontSize: 12, color: '#8E95A2', marginTop: 4 }}>
                  Fetching authentic Saagwood pieces from Rajkot workshop
                </Text>
              </View>
            ) : activeFilteredProducts.length === 0 ? (
              /* No Results State */
              <View style={{ marginHorizontal: 15, padding: 36, alignItems: 'center', backgroundColor: '#FFFFFF', borderRadius: 12, borderWidth: 1, borderColor: '#E6E1D8' }}>
                <FontAwesome6 name="magnifying-glass" size={32} color="#811812" style={{ marginBottom: 12 }} />
                <Text style={{ fontSize: 16, fontWeight: '700', color: '#14161B', textAlign: 'center' }}>
                  No pieces matched your criteria
                </Text>
                <Text style={{ fontSize: 12, color: '#717680', marginTop: 6, textAlign: 'center', lineHeight: 18 }}>
                  {searchQuery.trim()
                    ? `We could not find items matching "${searchQuery.trim()}". Try selecting "All Pieces" or clearing your search.`
                    : `No pieces are currently listed in this category.`}
                </Text>
                <View style={{ flexDirection: 'row', gap: 10, marginTop: 16 }}>
                  <TouchableOpacity
                    onPress={handleClearAllFilters}
                    style={{ backgroundColor: '#14161B', paddingHorizontal: 16, paddingVertical: 10, borderRadius: 8 }}
                  >
                    <Text style={{ color: '#FFFFFF', fontWeight: '700', fontSize: 12 }}>Show All Pieces</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    onPress={() => Linking.openURL(`https://wa.me/917600320003?text=${encodeURIComponent(`Namaste Varina Furniture, I am searching for: ${searchQuery}. Please advise.`)}`)}
                    style={{ backgroundColor: '#25D366', paddingHorizontal: 14, paddingVertical: 10, borderRadius: 8, flexDirection: 'row', alignItems: 'center' }}
                  >
                    <FontAwesome name="whatsapp" size={14} color="#fff" style={{ marginRight: 6 }} />
                    <Text style={{ color: '#FFFFFF', fontWeight: '700', fontSize: 12 }}>Ask Concierge</Text>
                  </TouchableOpacity>
                </View>
              </View>
            ) : (
              /* Product List for Filter - identical layout rules and margins as normal feed */
              <View style={styles.feedContainer}>
                {activeFilteredProducts.map((product: any) => renderFeedCard(product))}
              </View>
            )}
          </View>
        ) : (
          /* Normal Full Home Feed */
          <>
            {/* Dynamic CMS Banner Carousel */}
            <BannerCarousel banners={banners} categories={rawCategories} />

            {/* 7. Featured Multi-Image Gallery Piece Spotlight */}
            <View style={styles.galleryShowcaseCard}>
              <View style={styles.galleryShowcaseHeader}>
                <View style={styles.galleryBadge}>
                  <FontAwesome6 name="images" size={11} color="#FFFFFF" style={{ marginRight: 5 }} />
                  <Text style={styles.galleryBadgeText}>6 GALLERY VIEWS AVAILABLE</Text>
                </View>
                <Text style={styles.galleryShowcaseTag}>SAAGWOOD ARTISAN WORK</Text>
              </View>
              <TouchableOpacity
                activeOpacity={0.9}
                onPress={() => router.push('/product/627eaf78-0294-4270-948f-ebffa0fc2665' as any)}
              >
                <Image
                  source={{ uri: galleryProductImage }}
                  style={styles.galleryShowcaseImage}
                  resizeMode="contain"
                />
                <View style={styles.galleryShowcaseBody}>
                  <Text style={styles.galleryProductTitle} numberOfLines={2}>
                    Varina Damri Ornate Scrollwork Sofa Cum Bed with Bolsters
                  </Text>
                  <Text style={styles.galleryProductDesc} numberOfLines={2}>
                    Solid Saagwood sofa cum bed featuring 6 high-resolution workshop gallery views, hand-carved floral scrolls, and bolsters.
                  </Text>
                  <View style={styles.galleryFooterRow}>
                    <View>
                      <Text style={{ fontSize: 10, color: '#8E95A2', textTransform: 'uppercase', fontWeight: '700' }}>Workshop Price</Text>
                      <Text style={{ fontSize: 17, fontWeight: '800', color: '#811812' }}>{galleryProductPrice}</Text>
                    </View>
                    <PrimaryButton
                      title="View Gallery (6 Images)"
                      size="sm"
                      iconName="images"
                      iconType="fa6"
                      onPress={() => router.push('/product/627eaf78-0294-4270-948f-ebffa0fc2665' as any)}
                    />
                  </View>
                </View>
              </TouchableOpacity>
            </View>

            {/* Categories */}
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Explore Categories</Text>
            </View>
            
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 25 }} contentContainerStyle={{ paddingHorizontal: 16 }}>
              {displayCategories.map((category: any) => (
                <TouchableOpacity 
                  key={category.id} 
                  style={styles.categoryItem}
                  onPress={() => setSelectedCategory(category.id || category.slug)}
                  activeOpacity={0.8}
                >
                  <View style={styles.categoryImageContainer}>
                    <Image source={{ uri: category.image }} style={styles.categoryImage} resizeMode="contain" />
                    <View style={styles.categoryDarken} />
                    <Text style={styles.categoryTitleInside} numberOfLines={2}>{category.title}</Text>
                  </View>
                </TouchableOpacity>
              ))}
            </ScrollView>

            {/* 3. Custom Furniture Banner - RED BUTTON ONLY */}
            <View style={styles.bespokeBanner}>
              <View style={styles.bespokeOverlay}>
                <View style={styles.bespokeBadge}>
                  <Text style={styles.bespokeBadgeText}>SINCE 1977 WORKSHOP</Text>
                </View>
                <Text style={styles.bespokeTitle}>Custom Wooden Furniture</Text>
                <Text style={styles.bespokeSubtitle} numberOfLines={2} ellipsizeMode="tail">
                  Made according to your dimensions and design in Rajkot, Gujarat.
                </Text>
                <View style={{ marginTop: 12, alignItems: 'flex-start' }}>
                  <PrimaryButton
                    title="Get Custom Quote"
                    size="md"
                    iconName="pen-ruler"
                    iconType="fa6"
                    iconPosition="right"
                    onPress={() => router.push('/custom-quote' as any)}
                  />
                </View>
              </View>
            </View>

            {/* Featured Products */}
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Popular Furniture</Text>
            </View>

            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.popularScroll} contentContainerStyle={{ paddingHorizontal: 16 }}>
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
    paddingHorizontal: 16,
    paddingBottom: 12,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E6E1D8',
  },
  logoContainer: {
    justifyContent: 'center',
    alignItems: 'flex-start',
  },
  logoImage: {
    width: 86,
    height: 38,
    resizeMode: 'contain',
  },
  headerRight: {
    flexDirection: 'row',
  },
  iconBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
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
    backgroundColor: '#811812',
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
    marginHorizontal: 16,
    marginTop: 10,
    marginBottom: 12,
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
    paddingVertical: 0,
    height: '100%',
    includeFontPadding: false,
    textAlignVertical: 'center',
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
    backgroundColor: 'rgba(129, 24, 18, 0.25)',
    borderWidth: 1,
    borderColor: '#811812',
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
  cardWaBtn: {
    width: 32,
    height: 32,
    borderRadius: 6,
    backgroundColor: '#25D366',
    justifyContent: 'center',
    alignItems: 'center',
  },
  cardAddBtn: {
    minHeight: 32,
    width: 32,
    paddingHorizontal: 0,
    paddingVertical: 0,
    borderRadius: 6,
  },
  bespokeBanner: {
    marginHorizontal: 16,
    marginBottom: 25,
    borderRadius: 8,
    backgroundColor: '#14161B',
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#811812',
  },
  bespokeOverlay: {
    padding: 22,
  },
  bespokeBadge: {
    backgroundColor: 'rgba(129, 24, 18, 0.2)',
    borderWidth: 1,
    borderColor: '#811812',
    alignSelf: 'flex-start',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 4,
    marginBottom: 10,
  },
  bespokeBadgeText: {
    color: '#FFFFFF',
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
  // Working Categories Below Search Bar
  categoriesBarWrapper: {
    marginBottom: 12,
  },
  categoriesScrollContent: {
    paddingHorizontal: 16,
    gap: 8,
  },
  categoryChip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E6E1D8',
    borderRadius: 20,
    paddingHorizontal: 14,
    paddingVertical: 7,
  },
  categoryChipActive: {
    backgroundColor: '#811812',
    borderColor: '#811812',
  },
  categoryChipText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#14161B',
  },
  categoryChipTextActive: {
    color: '#FFFFFF',
    fontWeight: '700',
  },
  // Filter Header
  filterHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#E6E1D8',
    padding: 12,
    marginBottom: 14,
  },
  filterHeading: {
    fontSize: 14,
    fontWeight: '800',
    color: '#14161B',
  },
  clearFilterBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FDF2F1',
    borderWidth: 1,
    borderColor: '#811812',
    borderRadius: 6,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  clearFilterText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#811812',
  },
  // Gallery Piece Spotlight
  galleryShowcaseCard: {
    marginHorizontal: 16,
    marginBottom: 24,
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: '#811812',
    overflow: 'hidden',
    shadowColor: '#811812',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.12,
    shadowRadius: 8,
    elevation: 3,
  },
  galleryShowcaseHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#811812',
    paddingHorizontal: 14,
    paddingVertical: 8,
  },
  galleryBadge: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  galleryBadgeText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 0.5,
  },
  galleryShowcaseTag: {
    color: '#F8F6F2',
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  galleryShowcaseImage: {
    width: '100%',
    height: 185,
    backgroundColor: '#F8F6F2',
  },
  galleryShowcaseBody: {
    padding: 14,
  },
  galleryProductTitle: {
    fontSize: 15,
    fontWeight: '800',
    color: '#14161B',
    marginBottom: 4,
    lineHeight: 20,
  },
  galleryProductDesc: {
    fontSize: 12,
    color: '#6B6861',
    lineHeight: 17,
    marginBottom: 12,
  },
  galleryFooterRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderTopWidth: 1,
    borderTopColor: '#E6E1D8',
    paddingTop: 10,
  },
});
