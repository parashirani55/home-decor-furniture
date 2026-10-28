import React, { useState, useRef } from 'react';
import {
  StyleSheet,
  View,
  Text,
  Image,
  FlatList,
  useWindowDimensions,
  NativeSyntheticEvent,
  NativeScrollEvent,
} from 'react-native';
import { useRouter } from 'expo-router';
import { FontAwesome6 } from '@expo/vector-icons';
import { BannerItem } from '@/services/api';
import { PrimaryButton } from '@/components/ui/Button';

interface BannerCarouselProps {
  banners: BannerItem[];
  categories?: any[];
}

export default function BannerCarousel({ banners, categories = [] }: BannerCarouselProps) {
  const router = useRouter();
  const { width: windowWidth } = useWindowDimensions();
  const [activeIndex, setActiveIndex] = useState(0);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});
  const listRef = useRef<FlatList>(null);

  // Responsive dimensions
  const containerMargin = 16;
  const bannerWidth = Math.min(windowWidth - containerMargin * 2, 640);
  const bannerHeight = Math.max(165, Math.min(Math.round(bannerWidth * 0.52), 220));

  const activeBanners = banners.filter((b) => b.isActive !== false);
  const displayBanners = activeBanners.length > 0 ? activeBanners : [
    {
      id: 'fallback-1',
      title: 'Solid Saagwood & Teak Wood Furniture',
      subtitle: 'Hand-carved dining, beds, swings & living suites crafted in Rajkot, Gujarat.',
      ctaText: 'Explore Furniture',
      ctaLink: '/explore',
      imageUrl: 'https://images.unsplash.com/photo-1533090481720-856c6e3c1fdc?auto=format&fit=crop&w=1600&q=85',
      isActive: true,
    },
  ];

  const handleScroll = (event: NativeSyntheticEvent<NativeScrollEvent>) => {
    const offsetX = event.nativeEvent.contentOffset.x;
    const index = Math.round(offsetX / (bannerWidth + 12));
    if (index >= 0 && index < displayBanners.length && index !== activeIndex) {
      setActiveIndex(index);
    }
  };

  const handleBannerCta = (ctaLink?: string | null) => {
    if (!ctaLink) {
      router.push('/explore' as any);
      return;
    }

    if (ctaLink.includes('custom-quote')) {
      router.push('/custom-quote' as any);
      return;
    }

    if (ctaLink.includes('category=')) {
      const match = ctaLink.match(/category=([^&]+)/);
      const catSlug = match ? match[1] : '';
      const matched = categories.find(
        (c: any) =>
          c.slug === catSlug ||
          c.id === catSlug ||
          c.title?.toLowerCase().includes(catSlug.replace('-', ' ').toLowerCase())
      );
      if (matched) {
        router.push(`/category/${matched.id || matched.slug}` as any);
        return;
      }
    }

    if (ctaLink.includes('cart')) {
      router.push('/cart' as any);
      return;
    }

    router.push('/explore' as any);
  };

  const renderBannerItem = ({ item }: { item: BannerItem }) => {
    const isImageFailed = failedImages[item.id];
    const imageUri = isImageFailed
      ? 'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?auto=format&fit=crop&w=1200&q=80'
      : item.imageUrl;

    return (
      <View
        style={[
          styles.bannerCard,
          {
            width: bannerWidth,
            height: bannerHeight,
          },
        ]}
      >
        <Image
          source={{ uri: imageUri }}
          style={StyleSheet.absoluteFill}
          resizeMode="cover"
          onError={() => setFailedImages((prev) => ({ ...prev, [item.id]: true }))}
        />

        {/* High contrast dark overlay */}
        <View style={styles.bannerOverlay}>
          <View style={styles.tagRow}>
            <View style={styles.bannerBadge}>
              <FontAwesome6 name="crown" size={10} color="#FFFFFF" style={{ marginRight: 5 }} />
              <Text style={styles.bannerBadgeText}>ROYAL WOOD WORKSHOP</Text>
            </View>
          </View>

          <View style={styles.contentSection}>
            <Text style={styles.bannerTitle} numberOfLines={2} ellipsizeMode="tail">
              {item.title}
            </Text>
            {item.subtitle ? (
              <Text style={styles.bannerSubtitle} numberOfLines={2} ellipsizeMode="tail">
                {item.subtitle}
              </Text>
            ) : null}
          </View>

          <View style={styles.ctaRow}>
            <PrimaryButton
              title={item.ctaText || 'Explore Collection'}
              size="sm"
              iconName="arrow-right"
              iconType="fa6"
              iconPosition="right"
              onPress={() => handleBannerCta(item.ctaLink)}
              style={styles.ctaButton}
            />
          </View>
        </View>
      </View>
    );
  };

  return (
    <View style={styles.container}>
      <FlatList
        ref={listRef}
        data={displayBanners}
        keyExtractor={(item) => item.id}
        renderItem={renderBannerItem}
        horizontal
        pagingEnabled
        snapToInterval={bannerWidth + 12}
        decelerationRate="fast"
        showsHorizontalScrollIndicator={false}
        onScroll={handleScroll}
        scrollEventThrottle={16}
        contentContainerStyle={styles.listContent}
      />

      {/* Pagination dots if multiple banners */}
      {displayBanners.length > 1 && (
        <View style={styles.paginationRow}>
          {displayBanners.map((_, idx) => (
            <View
              key={`dot-${idx}`}
              style={[
                styles.dot,
                idx === activeIndex ? styles.activeDot : styles.inactiveDot,
              ]}
            />
          ))}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginBottom: 20,
  },
  listContent: {
    paddingHorizontal: 16,
    gap: 12,
  },
  bannerCard: {
    borderRadius: 14,
    overflow: 'hidden',
    backgroundColor: '#14161B',
    position: 'relative',
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.25,
    shadowRadius: 8,
  },
  bannerOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(20, 22, 27, 0.62)',
    paddingHorizontal: 16,
    paddingVertical: 14,
    justifyContent: 'space-between',
  },
  tagRow: {
    flexDirection: 'row',
  },
  bannerBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#173F35',
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 6,
  },
  bannerBadgeText: {
    color: '#FFFFFF',
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 0.8,
    textTransform: 'uppercase',
  },
  contentSection: {
    marginVertical: 4,
  },
  bannerTitle: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '800',
    lineHeight: 21,
    textShadowColor: 'rgba(0,0,0,0.6)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 4,
  },
  bannerSubtitle: {
    color: '#F8F5EF',
    fontSize: 11,
    fontWeight: '500',
    lineHeight: 15,
    marginTop: 4,
    textShadowColor: 'rgba(0,0,0,0.5)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 3,
  },
  ctaRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  ctaButton: {
    alignSelf: 'flex-start',
    paddingHorizontal: 14,
  },
  paginationRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 8,
    gap: 6,
  },
  dot: {
    height: 5,
    borderRadius: 2.5,
  },
  activeDot: {
    width: 20,
    backgroundColor: '#173F35',
  },
  inactiveDot: {
    width: 6,
    backgroundColor: '#E7E0D5',
  },
});
