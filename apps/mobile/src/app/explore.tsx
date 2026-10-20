import React, { useState, useEffect } from 'react';
import {
  StyleSheet,
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Image,
  TextInput,
  BackHandler,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { FontAwesome6 } from '@expo/vector-icons';
import { useAppContext } from '@/context/AppContext';
import { normalizeImageUrl } from '@/services/api';
import BottomNavBar from '@/components/BottomNavBar';
import { OutlineButton } from '@/components/ui/Button';

/**
 * Deterministic, verified mapping between category titles/slugs and authentic catalog assets.
 * Ensures that Sofas shows sofas, Dining Tables shows dining tables, etc.,
 * regardless of array order or category additions.
 */
export function getCategoryFeatureImage(category: any): string {
  const title = (category?.title || category?.name || '').toLowerCase();
  const slug = (category?.slug || '').toLowerCase();

  if (slug === 'sofas' || title.includes('sofa') || title.includes('sectional')) {
    return normalizeImageUrl('/images/catalog/cat_sofas.jpg');
  }
  if (slug === 'dining-tables' || title.includes('dining table')) {
    return normalizeImageUrl('/images/catalog/cat_dining-tables.jpg');
  }
  if (slug === 'dining-chairs' || title.includes('dining chair') || title.includes('dinning chair')) {
    return normalizeImageUrl('/images/catalog/cat_dining-chairs.jpg');
  }
  if (slug === 'dining-sets' || title.includes('dining set') || title.includes('dinning set')) {
    return normalizeImageUrl('/images/catalog/cat_dining-sets.jpg');
  }
  if (slug === 'jhullas' || title.includes('jhulla') || title.includes('swing')) {
    return normalizeImageUrl('/images/catalog/cat_jhullas.jpg');
  }
  if (slug === 'center-tables' || title.includes('center') || title.includes('coffee')) {
    return normalizeImageUrl('/images/catalog/cat_center-tables.jpg');
  }
  if (slug === 'benches' || title.includes('bench')) {
    return normalizeImageUrl('/images/catalog/cat_benches.jpg');
  }
  if (slug === 'beds' || title.includes('bed')) {
    return normalizeImageUrl('/images/catalog/cat_beds.jpg');
  }
  if (slug === 'wardrobes' || title.includes('wardrobe') || title.includes('storage')) {
    return normalizeImageUrl('/images/catalog/cat_wardrobes.jpg');
  }
  if (slug === 'custom-furniture' || title.includes('custom')) {
    return normalizeImageUrl('/images/catalog/cat_custom-furniture.jpg');
  }

  if (category?.imageUrl && String(category.imageUrl).trim().length > 0) {
    return normalizeImageUrl(category.imageUrl);
  }
  if (category?.image && String(category.image).trim().length > 0) {
    return normalizeImageUrl(category.image);
  }

  return normalizeImageUrl('/images/catalog/cat_dining-tables.jpg');
}

export default function ExploreScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { categories, products } = useAppContext();
  const [search, setSearch] = useState('');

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

  const displayCategories = categories.filter(
    (c: any) =>
      c.title !== 'Custom Furniture' &&
      c.id !== 'custom-furniture' &&
      c.slug !== 'custom-furniture' &&
      c.slug !== 'seating' &&
      c.slug !== 'living-room' &&
      (c.title.toLowerCase().includes(search.toLowerCase()) ||
        c.slug?.toLowerCase().includes(search.toLowerCase()))
  );

  return (
    <View style={styles.container}>
      {/* Top Header */}
      <View style={[styles.header, { paddingTop: Math.max(insets.top, 12) }]}>
        <TouchableOpacity
          style={styles.backBtn}
          onPress={handleBack}
          accessibilityRole="button"
          accessibilityLabel="Back to Home"
        >
          <FontAwesome6 name="chevron-left" size={17} color="#14161B" />
        </TouchableOpacity>
        <View style={{ flex: 1, marginHorizontal: 10 }}>
          <Text style={styles.headerTitle} numberOfLines={1}>Explore Categories</Text>
          <Text style={styles.headerSubtitle} numberOfLines={1}>Artisanal Solid Saagwood Collections</Text>
        </View>
        <OutlineButton
          title="Custom Enquiry"
          size="sm"
          iconName="wand-magic-sparkles"
          iconType="fa6"
          onPress={() => router.push('/custom-quote' as any)}
        />
      </View>

      {/* Search Input */}
      <View style={styles.searchWrap}>
        <FontAwesome6 name="magnifying-glass" size={14} color="#8E95A2" style={{ marginRight: 8 }} />
        <TextInput
          style={styles.searchInput}
          placeholder="Filter furniture categories..."
          placeholderTextColor="#A0A6B2"
          value={search}
          onChangeText={setSearch}
        />
        {search ? (
          <TouchableOpacity onPress={() => setSearch('')}>
            <FontAwesome6 name="xmark" size={14} color="#8E95A2" />
          </TouchableOpacity>
        ) : null}
      </View>

      <ScrollView contentContainerStyle={[styles.scrollContent, { paddingBottom: Math.max(insets.bottom + 80, 100) }]} showsVerticalScrollIndicator={false}>
        {/* Gujarat Store Workshop Notice */}
        <View style={styles.noticeBox}>
          <FontAwesome6 name="store" size={14} color="#811812" />
          <Text style={styles.noticeText}>
            Direct Store Workshop Pickup available from Rajkot, Gujarat (Opp. Shiv Krupa Weigh Bridge).
          </Text>
        </View>

        {/* Categories Grid */}
        <View style={styles.grid}>
          {displayCategories.map((cat: any) => {
            const count =
              cat.productCount ||
              products.filter(
                (p: any) =>
                  p.categoryId === cat.id ||
                  p.category?.toLowerCase() === cat.title?.toLowerCase()
              ).length ||
              12;

            const categoryImageUrl = getCategoryFeatureImage(cat);

            return (
              <TouchableOpacity
                key={cat.id || cat.slug}
                style={styles.categoryCard}
                onPress={() => router.push(`/category/${cat.id || cat.slug}` as any)}
                activeOpacity={0.88}
              >
                {/* Contain Image Container */}
                <View style={styles.imageWrapper}>
                  <Image
                    source={{ uri: categoryImageUrl }}
                    style={styles.categoryImg}
                    resizeMode="contain"
                  />
                  <View style={styles.artisanBadge}>
                    <Text style={styles.artisanBadgeText}>SAAGWOOD</Text>
                  </View>
                </View>

                {/* Footer Bar */}
                <View style={styles.cardFooter}>
                  <View style={{ flex: 1, marginRight: 8 }}>
                    <Text style={styles.catTitle} numberOfLines={1} ellipsizeMode="tail">{cat.title}</Text>
                    <Text style={styles.catCount}>{count}+ Handcrafted Pieces</Text>
                  </View>
                  <View style={styles.arrowCircle}>
                    <FontAwesome6 name="arrow-right" size={12} color="#FFFFFF" />
                  </View>
                </View>
              </TouchableOpacity>
            );
          })}
        </View>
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
    alignItems: 'center',
    paddingHorizontal: 16,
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
    fontSize: 17,
    fontWeight: '800',
    color: '#14161B',
  },
  headerSubtitle: {
    fontSize: 11,
    color: '#8E95A2',
    marginTop: 2,
  },
  searchWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    marginHorizontal: 16,
    marginTop: 12,
    paddingHorizontal: 14,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#E6E1D8',
    height: 42,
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
  scrollContent: {
    padding: 16,
    paddingBottom: 40,
  },
  noticeBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#FDF2F1',
    borderWidth: 1,
    borderColor: '#811812',
    borderRadius: 8,
    padding: 10,
    marginBottom: 16,
  },
  noticeText: {
    flex: 1,
    fontSize: 11,
    color: '#811812',
    fontWeight: '600',
    lineHeight: 15,
  },
  grid: {
    gap: 16,
  },
  categoryCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E6E1D8',
    overflow: 'hidden',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 6,
  },
  imageWrapper: {
    width: '100%',
    height: 155,
    backgroundColor: '#F8F6F2',
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
    padding: 8,
  },
  categoryImg: {
    width: '100%',
    height: '100%',
  },
  artisanBadge: {
    position: 'absolute',
    top: 10,
    left: 10,
    backgroundColor: 'rgba(20, 22, 27, 0.75)',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 4,
  },
  artisanBadgeText: {
    color: '#FFFFFF',
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 0.8,
  },
  cardFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#FFFFFF',
    borderTopWidth: 1,
    borderTopColor: '#F0ECE4',
  },
  catTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: '#14161B',
  },
  catCount: {
    fontSize: 11,
    color: '#8E95A2',
    marginTop: 2,
    fontWeight: '600',
  },
  arrowCircle: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#811812',
    justifyContent: 'center',
    alignItems: 'center',
  },
});
