import React, { useState, useEffect, useMemo, useCallback } from 'react';
import {
  StyleSheet,
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Image,
  Dimensions,
  Linking,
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
import { normalizeImageUrl } from '@/services/api';
import { sweetAlert } from '@/components/ui/SweetAlert';
import { parsePrice } from '@/services/pricing';

const { width } = Dimensions.get('window');

// Memoized Horizontal Card for smooth 60 FPS horizontal scrolling
const ProductHorizontalCard = React.memo(
  ({
    product,
    isFav,
    onPress,
    onToggleFav,
    onAdd,
    onWhatsApp,
  }: {
    product: any;
    isFav: boolean;
    onPress: () => void;
    onToggleFav: () => void;
    onAdd: () => void;
    onWhatsApp: () => void;
  }) => {
    return (
      <TouchableOpacity
        style={[styles.productCard, styles.horizontalCard]}
        onPress={onPress}
        activeOpacity={0.9}
      >
        <View style={styles.imageWrapper}>
          <Image
            source={{ uri: product.image }}
            style={styles.productImage}
            resizeMode="contain"
          />
          <View style={styles.ratingBadge}>
            <FontAwesome name="star" size={11} color="#C49A57" />
            <Text style={styles.ratingText}>{product.rating}</Text>
          </View>
          <TouchableOpacity
            style={styles.heartBtn}
            onPress={onToggleFav}
          >
            <FontAwesome
              name={isFav ? 'heart' : 'heart-o'}
              size={16}
              color={isFav ? '#173F35' : '#74776F'}
            />
          </TouchableOpacity>
        </View>
        <View style={styles.productInfo}>
          <Text style={styles.productTitle} numberOfLines={1} ellipsizeMode="tail">
            {product.title}
          </Text>
          <Text style={styles.productMaterial} numberOfLines={1} ellipsizeMode="tail">
            {product.material || 'Solid Wood'}
          </Text>
          <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 6, gap: 4 }}>
            <FontAwesome6 name="store" size={10} color="#173F35" />
            <Text style={{ fontSize: 10, color: '#173F35', fontWeight: '700', flexShrink: 1 }} numberOfLines={1}>
              Store Pickup (Rajkot)
            </Text>
          </View>
          <View style={styles.productFooter}>
            <Text style={[styles.productPrice, { color: '#173F35', flexShrink: 0 }]}>
              {product.price}
            </Text>
            <View style={{ flexDirection: 'row', gap: 6, alignItems: 'center' }}>
              <TouchableOpacity
                style={styles.cardWaBtn}
                onPress={onWhatsApp}
                accessibilityRole="button"
                accessibilityLabel="Enquire on WhatsApp"
              >
                <FontAwesome name="whatsapp" size={15} color="#fff" />
              </TouchableOpacity>
              <PrimaryButton
                size="sm"
                iconName="plus"
                iconType="fa6"
                onPress={onAdd}
                style={styles.cardAddBtn}
              />
            </View>
          </View>
        </View>
      </TouchableOpacity>
    );
  }
);

// Memoized Feed Card for fast list rendering and zero lag
const ProductFeedCard = React.memo(
  ({
    product,
    isFav,
    onPress,
    onToggleFav,
    onAdd,
    onWhatsApp,
  }: {
    product: any;
    isFav: boolean;
    onPress: () => void;
    onToggleFav: () => void;
    onAdd: () => void;
    onWhatsApp: () => void;
  }) => {
    return (
      <TouchableOpacity
        style={styles.feedCard}
        onPress={onPress}
        activeOpacity={0.9}
      >
        <View style={styles.feedImageWrapper}>
          <Image
            source={{ uri: product.image }}
            style={styles.feedProductImage}
            resizeMode="contain"
          />
          <View style={styles.feedRatingBadge}>
            <FontAwesome name="star" size={12} color="#C49A57" />
            <Text style={styles.feedRatingText}>{product.rating}</Text>
          </View>
          <TouchableOpacity
            style={styles.feedHeartBtn}
            onPress={onToggleFav}
          >
            <FontAwesome
              name={isFav ? 'heart' : 'heart-o'}
              size={18}
              color={isFav ? '#173F35' : '#74776F'}
            />
          </TouchableOpacity>
        </View>
        <View style={styles.feedProductInfo}>
          <View style={styles.feedTitleRow}>
            <Text style={styles.feedProductTitle} numberOfLines={1} ellipsizeMode="tail">
              {product.title}
            </Text>
            <Text style={[styles.feedProductPrice, { color: '#173F35', flexShrink: 0 }]}>
              {product.price}
            </Text>
          </View>
          <Text style={styles.feedProductDesc} numberOfLines={2} ellipsizeMode="tail">
            {product.description}
          </Text>

          <View style={{ flexDirection: 'row', alignItems: 'center', marginVertical: 6, gap: 5 }}>
            <FontAwesome6 name="store" size={11} color="#173F35" />
            <Text style={{ fontSize: 11, color: '#173F35', fontWeight: '700', flexShrink: 1 }} numberOfLines={1}>
              Store Pickup Only • Rajkot Workshop (Gujarat)
            </Text>
          </View>

          <View style={styles.feedFooter}>
            <View style={styles.feedTags}>
              <View style={styles.feedTag}>
                <Text style={styles.feedTagText} numberOfLines={1}>
                  {product.material || 'Solid Wood'}
                </Text>
              </View>
            </View>
            <View style={{ flexDirection: 'row', gap: 8, alignItems: 'center' }}>
              <WhatsAppButton
                size="sm"
                onPress={onWhatsApp}
              />
              <PrimaryButton
                title="Add"
                size="sm"
                iconName="bag-shopping"
                iconType="fa6"
                onPress={onAdd}
              />
            </View>
          </View>
        </View>
      </TouchableOpacity>
    );
  }
);

// Robust effective price extractor for numeric sorting
export function getProductEffectivePrice(product: any): number {
  if (!product) return Number.MAX_SAFE_INTEGER;

  if (Array.isArray(product.variants) && product.variants.length > 0) {
    const validVariantPrices = product.variants
      .map((v: any) => {
        const vp = v.salePrice && v.salePrice > 0 ? v.salePrice : v.price;
        return typeof vp === 'number' ? vp : parsePrice(vp);
      })
      .filter((p: number) => !isNaN(p) && p > 0);

    if (validVariantPrices.length > 0) {
      return Math.min(...validVariantPrices);
    }
  }

  if (product.salePrice !== undefined && product.salePrice !== null) {
    const sp = typeof product.salePrice === 'number' ? product.salePrice : parsePrice(product.salePrice);
    if (!isNaN(sp) && sp > 0) return sp;
  }

  if (product.numericPrice !== undefined && product.numericPrice !== null) {
    const np = typeof product.numericPrice === 'number' ? product.numericPrice : parsePrice(product.numericPrice);
    if (!isNaN(np) && np > 0) return np;
  }

  if (product.basePrice !== undefined && product.basePrice !== null) {
    const bp = typeof product.basePrice === 'number' ? product.basePrice : parsePrice(product.basePrice);
    if (!isNaN(bp) && bp > 0) return bp;
  }

  if (product.price) {
    const parsed = parsePrice(product.price);
    if (!isNaN(parsed) && parsed > 0) return parsed;
  }

  return Number.MAX_SAFE_INTEGER;
}

export default function HomeScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [selectedCategory, setSelectedCategory] = useState<string>('ALL');
  const [feedLimit, setFeedLimit] = useState<number>(20);
  const [sortMode, setSortMode] = useState<'default' | 'price_asc' | 'price_desc' | 'name_asc'>('default');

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
      c.slug !== 'custom-furniture' &&
      !c.title?.toLowerCase().includes('solid work') &&
      !c.title?.toLowerCase().includes('artisan work') &&
      c.slug !== 'solid-work' &&
      c.slug !== 'artisan-work'
  );

  const selectedCatObj: any = displayCategories.find(
    (c: any) => c.id === selectedCategory || c.slug === selectedCategory
  );

  // Category filtering without search bar dependency
  const activeFilteredProducts = useMemo(() => {
    if (selectedCategory === 'ALL') return displayProducts;

    return displayProducts.filter((p: any) => {
      return (
        p.categoryId === selectedCategory ||
        p.category?.toLowerCase() === selectedCategory.toLowerCase() ||
        (selectedCatObj && p.category?.toLowerCase() === selectedCatObj.title?.toLowerCase()) ||
        (selectedCatObj?.slug && p.category?.toLowerCase() === selectedCatObj.slug?.toLowerCase())
      );
    });
  }, [selectedCategory, displayProducts, selectedCatObj]);

  // Stable numeric sorting for price ascending, price descending, and alphabetical
  const sortedFilteredProducts = useMemo(() => {
    const list = [...activeFilteredProducts];
    if (sortMode === 'price_asc') {
      return list.sort((a, b) => {
        const pA = getProductEffectivePrice(a);
        const pB = getProductEffectivePrice(b);
        if (pA !== pB) return pA - pB;
        return (a.title || '').localeCompare(b.title || '');
      });
    }
    if (sortMode === 'price_desc') {
      return list.sort((a, b) => {
        const pA = getProductEffectivePrice(a);
        const pB = getProductEffectivePrice(b);
        if (pA === Number.MAX_SAFE_INTEGER && pB !== Number.MAX_SAFE_INTEGER) return 1;
        if (pB === Number.MAX_SAFE_INTEGER && pA !== Number.MAX_SAFE_INTEGER) return -1;
        if (pA !== pB) return pB - pA;
        return (a.title || '').localeCompare(b.title || '');
      });
    }
    if (sortMode === 'name_asc') {
      return list.sort((a, b) => (a.title || '').localeCompare(b.title || ''));
    }
    return list;
  }, [activeFilteredProducts, sortMode]);

  const visibleFilteredProducts = useMemo(() => {
    return sortedFilteredProducts.slice(0, feedLimit);
  }, [sortedFilteredProducts, feedLimit]);

  const visibleAllProducts = useMemo(() => {
    return sortedFilteredProducts.slice(0, feedLimit);
  }, [sortedFilteredProducts, feedLimit]);

  const isFilterActive = selectedCategory !== 'ALL';

  // Reset feed pagination on category change
  useEffect(() => {
    setFeedLimit(20);
  }, [selectedCategory]);

  const handleClearCategoryFilter = useCallback(() => {
    setSelectedCategory('ALL');
  }, []);

  const handleAddToCart = useCallback((product: any) => {
    addToCart(product);
    sweetAlert.success('Added to Bag', `${product.title} has been added to your shopping bag.`);
  }, [addToCart]);

  const handleWhatsAppEnquiry = useCallback((product: any) => {
    const text = `Namaste Home Decor Furniture (Rajkot), I am inquiring about:\n\n*Product:* ${product.title}\n*Price:* ${product.price}\n*Material:* ${product.material}\n\nPlease confirm availability for store pickup at your Rajkot workshop.`;
    Linking.openURL(`https://wa.me/917600320003?text=${encodeURIComponent(text)}`);
  }, []);

  const handleToggleFav = useCallback((productId: string) => {
    toggleFavorite(productId);
  }, [toggleFavorite]);

  const handleProductPress = useCallback((productId: string) => {
    router.push(`/product/${productId}` as any);
  }, [router]);

  // Android Hardware Back Button to clear category filter before exiting
  useEffect(() => {
    const onBackPress = () => {
      if (isFilterActive) {
        handleClearCategoryFilter();
        return true;
      }
      return false;
    };
    const sub = BackHandler.addEventListener('hardwareBackPress', onBackPress);
    return () => sub.remove();
  }, [isFilterActive, handleClearCategoryFilter]);

  return (
    <View style={styles.container}>
      <StatusBar style="dark" />
      
      {/* App Header with Official Home Decor Furniture Logo */}
      <View style={[styles.header, { paddingTop: Math.max(insets.top, 12) }]}>
        <View style={styles.logoContainer}>
          <Image
            source={require('../../assets/home-decor-logo.png')}
            style={styles.logoImage}
            resizeMode="contain"
          />
          <View style={styles.logoTextWrapper}>
            <Text style={styles.logoTitle}>HOME DECOR</Text>
            <Text style={styles.logoSubtitle}>FURNITURE</Text>
          </View>
        </View>
        <View style={styles.headerRight}>
          <TouchableOpacity
            style={styles.iconBtn}
            onPress={() => router.push('/account' as any)}
            accessibilityRole="button"
            accessibilityLabel="Account"
          >
            <FontAwesome6 name="user" size={16} color="#252923" />
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.iconBtn, { marginLeft: 10 }]}
            onPress={() => router.push('/cart' as any)}
            accessibilityRole="button"
            accessibilityLabel="Shopping Bag"
          >
            <FontAwesome6 name="bag-shopping" size={16} color="#252923" />
            {cartCount > 0 && (
              <View style={styles.badge}>
                <Text style={styles.badgeText}>{cartCount}</Text>
              </View>
            )}
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 120 }}>
        
        {/* Working Categories Navigation Bar (Directly beneath header) */}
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
                color={selectedCategory === 'ALL' ? '#FFFFFF' : '#173F35'}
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

        {/* Sorting Controls Bar */}
        <View style={styles.sortBarWrapper}>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.sortScrollContent}
          >
            <View style={styles.sortLabelWrap}>
              <FontAwesome6 name="arrow-down-wide-short" size={11} color="#173F35" style={{ marginRight: 5 }} />
              <Text style={styles.sortLabelText}>Sort:</Text>
            </View>
            <TouchableOpacity
              onPress={() => setSortMode('default')}
              style={[styles.sortPill, sortMode === 'default' && styles.sortPillActive]}
              activeOpacity={0.8}
            >
              <Text style={[styles.sortPillText, sortMode === 'default' && styles.sortPillTextActive]}>
                Featured
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() => setSortMode('price_asc')}
              style={[styles.sortPill, sortMode === 'price_asc' && styles.sortPillActive]}
              activeOpacity={0.8}
            >
              <FontAwesome6
                name="arrow-up"
                size={10}
                color={sortMode === 'price_asc' ? '#FFFFFF' : '#173F35'}
                style={{ marginRight: 4 }}
              />
              <Text style={[styles.sortPillText, sortMode === 'price_asc' && styles.sortPillTextActive]}>
                Price: Low to High
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() => setSortMode('price_desc')}
              style={[styles.sortPill, sortMode === 'price_desc' && styles.sortPillActive]}
              activeOpacity={0.8}
            >
              <FontAwesome6
                name="arrow-down"
                size={10}
                color={sortMode === 'price_desc' ? '#FFFFFF' : '#173F35'}
                style={{ marginRight: 4 }}
              />
              <Text style={[styles.sortPillText, sortMode === 'price_desc' && styles.sortPillTextActive]}>
                Price: High to Low
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() => setSortMode('name_asc')}
              style={[styles.sortPill, sortMode === 'name_asc' && styles.sortPillActive]}
              activeOpacity={0.8}
            >
              <Text style={[styles.sortPillText, sortMode === 'name_asc' && styles.sortPillTextActive]}>
                Name: A-Z
              </Text>
            </TouchableOpacity>
          </ScrollView>
        </View>

        {/* Conditional View: Filtered Category Results vs Main Home Feed */}
        {isFilterActive ? (
          <View style={{ marginBottom: 20 }}>
            {/* Category Results Status Header */}
            <View style={[styles.filterHeader, { marginHorizontal: 15 }]}>
              <View style={{ flex: 1, marginRight: 8 }}>
                <Text style={styles.filterHeading}>
                  Showing {sortedFilteredProducts.length} {selectedCatObj?.title || 'Pieces'}
                  {sortMode === 'price_asc' ? ' (Price: Low to High)' : sortMode === 'price_desc' ? ' (Price: High to Low)' : ''}
                </Text>
                <Text style={{ fontSize: 11, color: '#74776F', marginTop: 2 }}>
                  Direct Store Workshop Pickup • Verified inventory
                </Text>
              </View>
              <TouchableOpacity onPress={handleClearCategoryFilter} style={styles.clearFilterBtn}>
                <FontAwesome6 name="arrow-rotate-left" size={11} color="#173F35" style={{ marginRight: 4 }} />
                <Text style={styles.clearFilterText}>Reset</Text>
              </TouchableOpacity>
            </View>

            {activeFilteredProducts.length === 0 ? (
              /* No Results State */
              <View style={styles.noResultsBox}>
                <FontAwesome6 name="couch" size={32} color="#C49A57" style={{ marginBottom: 12 }} />
                <Text style={styles.noResultsTitle}>
                  No pieces currently in this category
                </Text>
                <Text style={styles.noResultsSubtitle}>
                  Please choose another collection or view all handcrafted pieces.
                </Text>
                <View style={{ flexDirection: 'row', gap: 10, marginTop: 16 }}>
                  <TouchableOpacity
                    onPress={handleClearCategoryFilter}
                    style={styles.showAllBtn}
                  >
                    <Text style={styles.showAllBtnText}>Show All Pieces</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    onPress={() => Linking.openURL(`https://wa.me/917600320003?text=${encodeURIComponent('Namaste Home Decor Furniture, I have an inquiry about available pieces.')}`)}
                    style={styles.conciergeBtn}
                  >
                    <FontAwesome name="whatsapp" size={14} color="#fff" style={{ marginRight: 6 }} />
                    <Text style={{ color: '#FFFFFF', fontWeight: '700', fontSize: 12 }}>Ask Concierge</Text>
                  </TouchableOpacity>
                </View>
              </View>
            ) : (
              /* Product List for Filter */
              <>
                <View style={styles.feedContainer}>
                  {visibleFilteredProducts.map((product: any) => (
                    <ProductFeedCard
                      key={`filter-${product.id}`}
                      product={product}
                      isFav={isFavorite(product.id)}
                      onPress={() => handleProductPress(product.id)}
                      onToggleFav={() => handleToggleFav(product.id)}
                      onAdd={() => handleAddToCart(product)}
                      onWhatsApp={() => handleWhatsAppEnquiry(product)}
                    />
                  ))}
                </View>
                {activeFilteredProducts.length > feedLimit && (
                  <TouchableOpacity
                    style={styles.loadMoreBtn}
                    onPress={() => setFeedLimit((prev) => prev + 24)}
                    activeOpacity={0.8}
                  >
                    <FontAwesome6 name="arrow-down" size={12} color="#173F35" style={{ marginRight: 6 }} />
                    <Text style={styles.loadMoreBtnText}>
                      Load More Pieces ({activeFilteredProducts.length - feedLimit} remaining)
                    </Text>
                  </TouchableOpacity>
                )}
              </>
            )}
          </View>
        ) : (
          /* Normal Full Home Feed */
          <>
            {/* Dynamic CMS Banner Carousel */}
            <BannerCarousel banners={banners} categories={rawCategories} />

            {/* Categories / Collections without Overlays */}
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Explore Collections</Text>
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
                  </View>
                  <Text style={styles.categoryTitleOutside} numberOfLines={2}>{category.title}</Text>
                </TouchableOpacity>
              ))}
            </ScrollView>

            {/* Custom Furniture Banner */}
            <View style={styles.bespokeBanner}>
              <View style={styles.bespokeOverlay}>
                <View style={styles.bespokeBadge}>
                  <Text style={styles.bespokeBadgeText}>HOME DECOR ATELIER</Text>
                </View>
                <Text style={styles.bespokeTitle}>Custom Bespoke Furniture</Text>
                <Text style={styles.bespokeSubtitle} numberOfLines={2} ellipsizeMode="tail">
                  Custom handcrafted furniture engineered to your exact room blueprints, timber choices, and finishes.
                </Text>
                <View style={{ marginTop: 12, alignItems: 'flex-start' }}>
                  <SecondaryButton
                    title="Request Custom Quote"
                    size="md"
                    iconName="pen-ruler"
                    iconType="fa6"
                    iconPosition="right"
                    onPress={() => router.push('/custom-quote' as any)}
                  />
                </View>
              </View>
            </View>

            {/* Featured Popular Products */}
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Featured Pieces</Text>
            </View>

            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.popularScroll} contentContainerStyle={{ paddingHorizontal: 16 }}>
              {displayProducts.slice(0, 8).map((product: any) => (
                <ProductHorizontalCard
                  key={`featured-${product.id}`}
                  product={product}
                  isFav={isFavorite(product.id)}
                  onPress={() => handleProductPress(product.id)}
                  onToggleFav={() => handleToggleFav(product.id)}
                  onAdd={() => handleAddToCart(product)}
                  onWhatsApp={() => handleWhatsAppEnquiry(product)}
                />
              ))}
            </ScrollView>

            {/* All Products Feed */}
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>All Furniture ({displayProducts.length}+ Pieces)</Text>
            </View>

            <View style={styles.feedContainer}>
              {visibleAllProducts.map((product: any) => (
                <ProductFeedCard
                  key={`all-${product.id}`}
                  product={product}
                  isFav={isFavorite(product.id)}
                  onPress={() => handleProductPress(product.id)}
                  onToggleFav={() => handleToggleFav(product.id)}
                  onAdd={() => handleAddToCart(product)}
                  onWhatsApp={() => handleWhatsAppEnquiry(product)}
                />
              ))}
            </View>
            {displayProducts.length > feedLimit && (
              <TouchableOpacity
                style={styles.loadMoreBtn}
                onPress={() => setFeedLimit((prev) => prev + 24)}
                activeOpacity={0.8}
              >
                <FontAwesome6 name="arrow-down" size={12} color="#173F35" style={{ marginRight: 6 }} />
                <Text style={styles.loadMoreBtnText}>
                  Load More Pieces ({displayProducts.length - feedLimit} remaining)
                </Text>
              </TouchableOpacity>
            )}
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
    backgroundColor: '#F8F5EF',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingBottom: 12,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E7E0D5',
  },
  logoContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  logoImage: {
    width: 38,
    height: 41,
  },
  logoTextWrapper: {
    marginLeft: 8,
    justifyContent: 'center',
  },
  logoTitle: {
    fontSize: 13,
    fontWeight: '800',
    color: '#173F35',
    letterSpacing: 1.2,
    includeFontPadding: false,
  },
  logoSubtitle: {
    fontSize: 8.5,
    fontWeight: '700',
    color: '#C49A57',
    letterSpacing: 2,
    marginTop: 1,
    includeFontPadding: false,
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  iconBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: '#F8F5EF',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E7E0D5',
  },
  badge: {
    position: 'absolute',
    top: -3,
    right: -4,
    minWidth: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: '#C49A57',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 4,
  },
  badgeText: {
    color: '#fff',
    fontSize: 9.5,
    fontWeight: '800',
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 18,
    marginBottom: 14,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#252923',
    letterSpacing: 0.3,
  },
  categoryItem: {
    width: 105,
    marginHorizontal: 6,
    alignItems: 'center',
  },
  categoryImageContainer: {
    width: 105,
    height: 95,
    borderRadius: 10,
    overflow: 'hidden',
    backgroundColor: '#FFFFFF',
    borderWidth: 1.2,
    borderColor: '#E7E0D5',
    padding: 6,
    justifyContent: 'center',
    alignItems: 'center',
  },
  categoryImage: {
    width: '100%',
    height: '100%',
  },
  categoryTitleOutside: {
    marginTop: 6,
    color: '#252923',
    fontSize: 11.5,
    fontWeight: '700',
    textAlign: 'center',
    lineHeight: 15,
  },
  popularScroll: {
    marginBottom: 28,
  },
  productCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 8,
    padding: 12,
    borderWidth: 1,
    borderColor: '#E7E0D5',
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
    backgroundColor: '#F8F5EF',
  },
  ratingBadge: {
    position: 'absolute',
    top: 8,
    left: 8,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.94)',
    paddingHorizontal: 7,
    paddingVertical: 3,
    borderRadius: 4,
  },
  ratingText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#252923',
    marginLeft: 4,
  },
  heartBtn: {
    position: 'absolute',
    top: 8,
    right: 8,
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: 'rgba(255,255,255,0.94)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  productInfo: {
    paddingHorizontal: 2,
  },
  productTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#252923',
    marginBottom: 4,
  },
  productMaterial: {
    fontSize: 11,
    color: '#74776F',
    marginBottom: 8,
  },
  productFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderTopWidth: 1,
    borderTopColor: '#E7E0D5',
    paddingTop: 8,
  },
  productPrice: {
    fontSize: 15,
    fontWeight: '700',
    color: '#173F35',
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
    borderRadius: 10,
    backgroundColor: '#173F35',
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#C49A57',
  },
  bespokeOverlay: {
    padding: 22,
  },
  bespokeBadge: {
    backgroundColor: 'rgba(196, 154, 87, 0.25)',
    borderWidth: 1,
    borderColor: '#C49A57',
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
    color: '#FFFFFF',
    fontSize: 19,
    fontWeight: '700',
    marginBottom: 6,
  },
  bespokeSubtitle: {
    color: '#F8F5EF',
    fontSize: 12,
    lineHeight: 18,
    marginBottom: 16,
  },
  feedContainer: {
    paddingHorizontal: 15,
  },
  feedCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 8,
    padding: 16,
    borderWidth: 1,
    borderColor: '#E7E0D5',
    marginBottom: 20,
  },
  feedImageWrapper: {
    position: 'relative',
    marginBottom: 14,
  },
  feedProductImage: {
    width: '100%',
    height: 220,
    borderRadius: 6,
    backgroundColor: '#F8F5EF',
  },
  feedRatingBadge: {
    position: 'absolute',
    top: 10,
    left: 10,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.94)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
  },
  feedRatingText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#252923',
    marginLeft: 4,
  },
  feedHeartBtn: {
    position: 'absolute',
    top: 10,
    right: 10,
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(255,255,255,0.94)',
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
    color: '#252923',
    flex: 1,
  },
  feedProductPrice: {
    fontSize: 16,
    fontWeight: '700',
    color: '#173F35',
    marginLeft: 10,
  },
  feedProductDesc: {
    fontSize: 12,
    color: '#74776F',
    lineHeight: 18,
    marginBottom: 14,
  },
  feedFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderTopWidth: 1,
    borderTopColor: '#E7E0D5',
    paddingTop: 12,
  },
  feedTags: {
    flexDirection: 'row',
  },
  feedTag: {
    backgroundColor: '#F8F5EF',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 4,
    marginRight: 8,
    borderWidth: 1,
    borderColor: '#E7E0D5',
  },
  feedTagText: {
    fontSize: 11,
    fontWeight: '600',
    color: '#74776F',
  },
  // Working Categories directly below Header
  categoriesBarWrapper: {
    marginTop: 12,
    marginBottom: 14,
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
    borderColor: '#E7E0D5',
    borderRadius: 20,
    paddingHorizontal: 14,
    paddingVertical: 7,
  },
  categoryChipActive: {
    backgroundColor: '#173F35',
    borderColor: '#173F35',
  },
  categoryChipText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#252923',
  },
  categoryChipTextActive: {
    color: '#FFFFFF',
    fontWeight: '700',
  },
  // Sort Bar Styles
  sortBarWrapper: {
    marginBottom: 14,
    paddingHorizontal: 16,
  },
  sortScrollContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  sortLabelWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: 2,
  },
  sortLabelText: {
    fontSize: 12,
    fontWeight: '800',
    color: '#173F35',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  sortPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E7E0D5',
    borderRadius: 16,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  sortPillActive: {
    backgroundColor: '#173F35',
    borderColor: '#173F35',
  },
  sortPillText: {
    fontSize: 11.5,
    fontWeight: '600',
    color: '#252923',
  },
  sortPillTextActive: {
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
    borderColor: '#E7E0D5',
    padding: 12,
    marginBottom: 14,
  },
  filterHeading: {
    fontSize: 14,
    fontWeight: '800',
    color: '#252923',
  },
  clearFilterBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(23, 63, 53, 0.08)',
    borderWidth: 1,
    borderColor: '#173F35',
    borderRadius: 6,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  clearFilterText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#173F35',
  },
  noResultsBox: {
    marginHorizontal: 15,
    padding: 36,
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E7E0D5',
  },
  noResultsTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#252923',
    textAlign: 'center',
  },
  noResultsSubtitle: {
    fontSize: 12,
    color: '#74776F',
    marginTop: 6,
    textAlign: 'center',
    lineHeight: 18,
  },
  showAllBtn: {
    backgroundColor: '#173F35',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 8,
  },
  showAllBtnText: {
    color: '#FFFFFF',
    fontWeight: '700',
    fontSize: 12,
  },
  conciergeBtn: {
    backgroundColor: '#25D366',
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 8,
    flexDirection: 'row',
    alignItems: 'center',
  },
  loadMoreBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFFFFF',
    borderWidth: 1.5,
    borderColor: '#173F35',
    borderRadius: 8,
    paddingVertical: 12,
    marginHorizontal: 16,
    marginTop: 14,
    marginBottom: 10,
  },
  loadMoreBtnText: {
    color: '#173F35',
    fontWeight: '800',
    fontSize: 13,
  },
});
