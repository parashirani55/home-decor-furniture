import React, { useState, useEffect } from 'react';
import {
  StyleSheet,
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Image,
  Dimensions,
  Alert,
  Modal,
  TextInput,
  ActivityIndicator,
  BackHandler,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { FontAwesome6, FontAwesome } from '@expo/vector-icons';
import { StatusBar } from 'expo-status-bar';
import { PRODUCTS } from '@/constants/data';
import { useAppContext } from '@/context/AppContext';
import { reviewsApi, productsApi, normalizeImageUrl } from '@/services/api';
import { PrimaryButton, OutlineButton, WhatsAppButton } from '@/components/ui/Button';
import { sweetAlert } from '@/components/ui/SweetAlert';
import { formatCurrency, parsePrice } from '@/services/pricing';
import { enquireOnWhatsApp } from '@/services/whatsappShare';

const { width } = Dimensions.get('window');

export default function ProductScreen() {
  const { id } = useLocalSearchParams();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { addToCart, isFavorite, toggleFavorite, products: contextProducts, isAuthenticated } =
    useAppContext();

  const [quantity, setQuantity] = useState(1);
  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [liveProduct, setLiveProduct] = useState<any>(null);
  const [selectedVariant, setSelectedVariant] = useState<any>(null);
  const [isEnquiring, setIsEnquiring] = useState(false);

  // Zoom States
  const [inlineZoom, setInlineZoom] = useState<number>(1.0);
  const [fullscreenZoomModal, setFullscreenZoomModal] = useState<boolean>(false);
  const [modalZoomScale, setModalZoomScale] = useState<number>(1.0);

  const handleZoomIn = () => {
    setInlineZoom((prev) => Math.min(Number((prev + 0.25).toFixed(2)), 2.5));
  };

  const handleZoomOut = () => {
    setInlineZoom((prev) => Math.max(Number((prev - 0.25).toFixed(2)), 1.0));
  };

  const handleZoomReset = () => {
    setInlineZoom(1.0);
  };

  const handleModalZoomIn = () => {
    setModalZoomScale((prev) => Math.min(Number((prev + 0.5).toFixed(2)), 4.0));
  };

  const handleModalZoomOut = () => {
    setModalZoomScale((prev) => Math.max(Number((prev - 0.5).toFixed(2)), 1.0));
  };

  const handleModalZoomReset = () => {
    setModalZoomScale(1.0);
  };

  // Reviews State
  const [reviews, setReviews] = useState<any[]>([]);
  const [loadingReviews, setLoadingReviews] = useState(false);
  const [reviewModalVisible, setReviewModalVisible] = useState(false);
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState('');
  const [submittingReview, setSubmittingReview] = useState(false);

  // Safe Back Navigation with hardware button support
  const handleBack = () => {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace('/home');
    }
  };

  useEffect(() => {
    const onBackPress = () => {
      handleBack();
      return true;
    };
    const sub = BackHandler.addEventListener('hardwareBackPress', onBackPress);
    return () => sub.remove();
  }, []);

  // Fetch full live product from backend to guarantee complete gallery images
  useEffect(() => {
    if (id) {
      productsApi
        .getProduct(String(id))
        .then((data) => {
          if (data) setLiveProduct(data);
        })
        .catch((e) => {
          console.log('Product fetch fallback to context data:', e?.message);
        });
    }
  }, [id]);

  const allProducts: any[] = contextProducts && contextProducts.length > 0 ? contextProducts : PRODUCTS;
  const contextProduct: any = allProducts.find((p: any) => p.id === id);
  const product: any = liveProduct || contextProduct;

  // Extract, normalize, and deduplicate all gallery images (including variant-specific photography)
  const variantImages = Array.isArray(product?.variants)
    ? product.variants.map((v: any) => v.imageUrl).filter((url: any) => typeof url === 'string' && url.trim().length > 0)
    : [];

  const rawImages = [
    ...(liveProduct?.images && Array.isArray(liveProduct.images) ? liveProduct.images : []),
    ...(contextProduct?.images && Array.isArray(contextProduct.images) ? contextProduct.images : []),
    ...(product?.image ? [product.image] : []),
    ...variantImages,
  ];

  const galleryImages: string[] = Array.from(
    new Set(
      rawImages.map((im: any) => normalizeImageUrl(typeof im === 'string' ? im : im?.url))
    )
  ).filter((url) => typeof url === 'string' && url.trim().length > 0) as string[];

  if (galleryImages.length === 0 && product?.image) {
    galleryImages.push(normalizeImageUrl(product.image));
  }

  useEffect(() => {
    if (product?.id) {
      fetchReviews(product.id);
    }
  }, [product?.id]);

  const fetchReviews = async (productId: string) => {
    setLoadingReviews(true);
    try {
      const data = await reviewsApi.getReviews(productId);
      if (Array.isArray(data)) {
        setReviews(data);
      }
    } catch {
      // Fallback
    } finally {
      setLoadingReviews(false);
    }
  };

  if (!product) {
    return (
      <View style={styles.center}>
        <Text style={{ color: '#14161B', fontSize: 16, fontWeight: '700' }}>Product not found</Text>
        <TouchableOpacity style={styles.backHomeBtn} onPress={() => router.replace('/home')}>
          <Text style={styles.backHomeText}>Back to Catalog</Text>
        </TouchableOpacity>
      </View>
    );
  }

  // Auto-select first variant if available
  useEffect(() => {
    if (product?.variants && product.variants.length > 0) {
      setSelectedVariant((prev: any) => {
        if (prev && product.variants.some((v: any) => v.id === prev.id)) return prev;
        return product.variants[0];
      });
    }
  }, [product?.id, product?.variants]);

  // Determine active sale & pricing strictly adhering to backend product values
  const hasProductSale = Boolean(product?.salePrice && product.salePrice < product.basePrice);
  const baseVariant = product?.variants?.[0];
  const isSelectedBase = !selectedVariant || selectedVariant.id === baseVariant?.id;

  let currentNumericPrice: number = 0;
  let originalNumericPrice: number | null = null;

  if (selectedVariant) {
    if (isSelectedBase) {
      if (hasProductSale) {
        currentNumericPrice = product.salePrice;
        originalNumericPrice = product.basePrice;
      } else {
        currentNumericPrice = selectedVariant.price || product.basePrice || parsePrice(product.price);
        originalNumericPrice = selectedVariant.salePrice && selectedVariant.salePrice < selectedVariant.price ? selectedVariant.price : null;
      }
    } else {
      const variantUpgrade = Math.max(0, (selectedVariant.price || 0) - (baseVariant?.price || product.basePrice || 0));
      if (hasProductSale) {
        currentNumericPrice = (product.salePrice || 0) + variantUpgrade;
        originalNumericPrice = (product.basePrice || 0) + variantUpgrade;
      } else if (selectedVariant.salePrice && selectedVariant.salePrice < selectedVariant.price) {
        currentNumericPrice = selectedVariant.salePrice;
        originalNumericPrice = selectedVariant.price;
      } else {
        currentNumericPrice = selectedVariant.price;
        originalNumericPrice = null;
      }
    }
  } else if (product) {
    currentNumericPrice = product.salePrice || product.basePrice || parsePrice(product.price);
    originalNumericPrice = hasProductSale ? product.basePrice : null;
  }

  const handleAddToCart = () => {
    addToCart(product, quantity, selectedVariant || undefined);
    sweetAlert.success(
      'Added to Bag',
      `${quantity} x ${product.title}${selectedVariant?.title ? ` (${selectedVariant.title})` : ''} has been added to your shopping bag.`
    );
  };

  const handleSelectVariant = (v: any) => {
    setSelectedVariant(v);
    if (v.imageUrl) {
      const normalizedVImg = normalizeImageUrl(v.imageUrl);
      const imgIdx = galleryImages.findIndex((img) => img === normalizedVImg);
      if (imgIdx !== -1) {
        setActiveImageIndex(imgIdx);
      }
    }
  };

  const handleWhatsAppEnquiry = async () => {
    if (isEnquiring) return;
    setIsEnquiring(true);
    try {
      await enquireOnWhatsApp({
        product,
        selectedVariant,
        numericPrice: currentNumericPrice,
        activeImageIndex,
        galleryImages,
      });
    } catch (err) {
      console.error('[Product Detail] WhatsApp enquiry failed:', err);
    } finally {
      setIsEnquiring(false);
    }
  };

  const handleOpenReviewModal = async () => {
    if (!isAuthenticated) {
      await sweetAlert.warning(
        'Sign In Required',
        'Please sign in to share your experience with this piece.'
      );
      router.push('/auth/login' as any);
      return;
    }
    setReviewModalVisible(true);
  };

  const handleSubmitReview = async () => {
    if (!reviewComment.trim()) {
      await sweetAlert.warning('Required', 'Please write a brief comment about the furniture.');
      return;
    }

    setSubmittingReview(true);
    try {
      await reviewsApi.submitReview({
        productId: product.id,
        rating: reviewRating,
        comment: reviewComment.trim(),
      });
      setReviewModalVisible(false);
      setReviewComment('');
      await sweetAlert.success('Thank You', 'Your review has been recorded.');
      fetchReviews(product.id);
    } catch (err: any) {
      await sweetAlert.error('Submission Error', err.message || 'Failed to submit review.');
    } finally {
      setSubmittingReview(false);
    }
  };

  const handleIncrease = () => setQuantity((q) => q + 1);
  const handleDecrease = () => setQuantity((q) => (q > 1 ? q - 1 : 1));

  const currentImage =
    galleryImages[activeImageIndex] || galleryImages[0] || normalizeImageUrl(product?.image);

  return (
    <View style={styles.container}>
      <StatusBar style="dark" />

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 120 }}>
        {/* Main Product Image (Enlarged display section with zoom controls) */}
        <View style={styles.imageContainer}>
          <TouchableOpacity
            activeOpacity={0.96}
            onPress={() => {
              setModalZoomScale(Math.max(inlineZoom, 1.0));
              setFullscreenZoomModal(true);
            }}
            style={styles.imageTouchable}
          >
            <View style={[styles.imageTransformWrapper, { transform: [{ scale: inlineZoom }] }]}>
              <Image
                source={{ uri: currentImage }}
                style={styles.image}
                resizeMode="contain"
              />
            </View>
          </TouchableOpacity>

          {/* Floating Zoom Controls Bar */}
          <View style={styles.zoomControlsBar}>
            <TouchableOpacity
              style={styles.zoomBtn}
              onPress={handleZoomOut}
              disabled={inlineZoom <= 1.0}
              accessibilityLabel="Zoom Out"
            >
              <FontAwesome6
                name="minus"
                size={12}
                color={inlineZoom <= 1.0 ? '#A0A6B2' : '#173F35'}
              />
            </TouchableOpacity>

            <View style={styles.zoomLevelBadge}>
              <Text style={styles.zoomLevelText}>{Math.round(inlineZoom * 100)}%</Text>
            </View>

            <TouchableOpacity
              style={styles.zoomBtn}
              onPress={handleZoomIn}
              disabled={inlineZoom >= 2.5}
              accessibilityLabel="Zoom In"
            >
              <FontAwesome6
                name="plus"
                size={12}
                color={inlineZoom >= 2.5 ? '#A0A6B2' : '#173F35'}
              />
            </TouchableOpacity>

            {inlineZoom > 1.0 && (
              <TouchableOpacity
                style={styles.zoomBtn}
                onPress={handleZoomReset}
                accessibilityLabel="Reset Zoom"
              >
                <FontAwesome6 name="arrow-rotate-left" size={11} color="#C49A57" />
              </TouchableOpacity>
            )}

            <TouchableOpacity
              style={[styles.zoomBtn, styles.fullscreenExpandBtn]}
              onPress={() => {
                setModalZoomScale(Math.max(inlineZoom, 1.0));
                setFullscreenZoomModal(true);
              }}
              accessibilityLabel="Open Fullscreen Zoom"
            >
              <FontAwesome6 name="expand" size={12} color="#173F35" />
            </TouchableOpacity>
          </View>

          {/* Navigation and Favorite buttons */}
          <View style={[styles.headerButtons, { top: Math.max(insets.top + 8, 16) }]}>
            <TouchableOpacity style={styles.iconBtn} onPress={handleBack} accessibilityLabel="Back">
              <FontAwesome6 name="chevron-left" size={17} color="#252923" />
            </TouchableOpacity>
            <TouchableOpacity style={styles.iconBtn} onPress={() => toggleFavorite(product.id)}>
              <FontAwesome
                name={isFavorite(product.id) ? 'heart' : 'heart-o'}
                size={19}
                color={isFavorite(product.id) ? '#173F35' : '#252923'}
              />
            </TouchableOpacity>
          </View>
        </View>

        {/* Image Gallery Thumbnails Carousel with spacing below */}
        {galleryImages.length > 1 && (
          <View style={styles.galleryThumbnailsSection}>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.thumbnailContainer}
            >
              {galleryImages.map((imgUri, idx) => {
                const isSelected = idx === activeImageIndex;
                return (
                  <TouchableOpacity
                    key={`thumb-${idx}`}
                    style={[styles.thumbnailWrap, isSelected && styles.thumbnailWrapActive]}
                    onPress={() => {
                      setActiveImageIndex(idx);
                      setInlineZoom(1.0);
                    }}
                    activeOpacity={0.8}
                  >
                    <Image
                      source={{ uri: imgUri }}
                      style={styles.thumbnailImg}
                      resizeMode="contain"
                    />
                  </TouchableOpacity>
                );
              })}
            </ScrollView>
          </View>
        )}

        {/* Product Info Section */}
        <View style={styles.infoContainer}>
          <View style={styles.titleRow}>
            <Text style={[styles.title, { flex: 1, marginRight: 12 }]} numberOfLines={2} ellipsizeMode="tail">
              {product.title}
            </Text>
            <View style={{ alignItems: 'flex-end', flexShrink: 0 }}>
              <Text style={[styles.price, { color: '#173F35' }]}>
                {formatCurrency(currentNumericPrice)}
              </Text>
              {originalNumericPrice && originalNumericPrice > currentNumericPrice ? (
                <Text style={styles.originalPriceText}>
                  {formatCurrency(originalNumericPrice)}
                </Text>
              ) : null}
            </View>
          </View>

          {/* Redesigned Luxury Product Variation Section */}
          {product.variants && product.variants.length > 0 && (
            <View style={styles.variantsSection}>
              <View style={styles.variantsHeaderRow}>
                <View style={styles.variantsHeaderLeft}>
                  <View style={styles.variantsIconWrap}>
                    <FontAwesome6 name="sliders" size={12} color="#C49A57" />
                  </View>
                  <Text style={styles.variantsSectionTitle}>Select Variation & Size</Text>
                </View>
                {selectedVariant && (
                  <View style={styles.variantSelectedPill}>
                    <Text style={styles.variantSelectedPillText} numberOfLines={1}>
                      {selectedVariant.title}
                    </Text>
                  </View>
                )}
              </View>

              <View style={styles.variantsList}>
                {product.variants.map((v: any) => {
                  const isSelected = selectedVariant?.id === v.id;
                  const vPrice = v.salePrice || v.price;
                  const isOutOfStock = v.stockQuantity !== undefined && v.stockQuantity !== null && v.stockQuantity <= 0;
                  const basePrice = baseVariant ? (baseVariant.salePrice || baseVariant.price || product.basePrice) : product.basePrice;
                  const priceDiff = vPrice && basePrice ? vPrice - basePrice : 0;

                  return (
                    <TouchableOpacity
                      key={v.id}
                      style={[
                        styles.variantCard,
                        isSelected && styles.variantCardActive,
                        isOutOfStock && styles.variantCardDisabled,
                      ]}
                      onPress={() => !isOutOfStock && handleSelectVariant(v)}
                      activeOpacity={isOutOfStock ? 1 : 0.85}
                      disabled={isOutOfStock}
                    >
                      {/* Left: Custom Luxury Radio Indicator */}
                      <View style={[styles.variantRadioCircle, isSelected && styles.variantRadioCircleActive]}>
                        {isSelected && <FontAwesome6 name="check" size={10} color="#FFFFFF" />}
                      </View>

                      {/* Middle: Title, Specification Badges, Stock Indicator */}
                      <View style={styles.variantDetailsCol}>
                        <View style={{ flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap', gap: 6 }}>
                          <Text style={[styles.variantCardTitle, isSelected && styles.variantCardTitleActive]}>
                            {v.title}
                          </Text>
                          {isSelected && (
                            <View style={styles.variantActiveBadge}>
                              <Text style={styles.variantActiveBadgeText}>Selected</Text>
                            </View>
                          )}
                        </View>

                        {/* Attribute Badges (Size, Finish, Color, Stock) */}
                        <View style={styles.variantTagsRow}>
                          {v.size ? (
                            <View style={styles.variantSpecTag}>
                              <FontAwesome6 name="ruler-combined" size={9} color="#173F35" />
                              <Text style={styles.variantSpecTagText}>{v.size}</Text>
                            </View>
                          ) : null}
                          {v.finish ? (
                            <View style={styles.variantSpecTag}>
                              <FontAwesome6 name="paint-roller" size={9} color="#173F35" />
                              <Text style={styles.variantSpecTagText}>{v.finish}</Text>
                            </View>
                          ) : null}
                          {v.color ? (
                            <View style={styles.variantSpecTag}>
                              <FontAwesome6 name="palette" size={9} color="#173F35" />
                              <Text style={styles.variantSpecTagText}>{v.color}</Text>
                            </View>
                          ) : null}

                          {/* Availability status */}
                          {isOutOfStock ? (
                            <View style={[styles.variantSpecTag, styles.variantTagOutOfStock]}>
                              <Text style={styles.variantTagOutOfStockText}>Out of Stock</Text>
                            </View>
                          ) : (
                            <View style={[styles.variantSpecTag, styles.variantTagInStock]}>
                              <FontAwesome6 name="circle-check" size={9} color="#173F35" />
                              <Text style={styles.variantTagInStockText}>In Stock (Workshop)</Text>
                            </View>
                          )}
                        </View>
                      </View>

                      {/* Right: Price & Upgrade Difference */}
                      <View style={styles.variantPriceCol}>
                        {vPrice ? (
                          <Text style={[styles.variantPriceText, isSelected && styles.variantPriceTextActive]}>
                            {formatCurrency(vPrice)}
                          </Text>
                        ) : null}
                        {priceDiff > 0 ? (
                          <Text style={styles.variantDiffBadge}>+{formatCurrency(priceDiff)}</Text>
                        ) : null}
                      </View>
                    </TouchableOpacity>
                  );
                })}
              </View>
            </View>
          )}

          <View style={styles.metaRow}>
            <View style={styles.metaBadge}>
              <FontAwesome6 name="seedling" size={12} color="#173F35" style={{ marginRight: 6 }} />
              <Text style={styles.metaText}>{product.material}</Text>
            </View>
            <View style={styles.metaBadge}>
              <FontAwesome6 name="wrench" size={12} color="#173F35" style={{ marginRight: 6 }} />
              <Text style={styles.metaText}>6-Mo. Service Support (Rajkot)</Text>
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
                Zero delivery fee. Inspect joinery and polish directly at our Rajkot workshop (Opp. Shiv Krupa Weigh Bridge, Bapu Nagar).
              </Text>
            </View>
          </View>

          {/* WhatsApp Direct Enquiry Row */}
          <WhatsAppButton
            title={isEnquiring ? "Preparing Enquiry..." : "Enquire on WhatsApp (+91 76003 20003)"}
            size="md"
            onPress={handleWhatsAppEnquiry}
            disabled={isEnquiring}
            fullWidth
            style={{ marginVertical: 8 }}
          />

          {/* Dimensions */}
          {product.dimensions && (
            <View style={styles.sectionWrap}>
              <Text style={styles.sectionTitle}>Specifications & Dimensions</Text>
              <View style={styles.specBox}>
                <Text style={styles.specText}>{product.dimensions}</Text>
              </View>
            </View>
          )}

          {/* Description */}
          <View style={styles.sectionWrap}>
            <Text style={styles.sectionTitle}>Product Details & Woodwork</Text>
            <Text style={styles.descriptionText}>{product.description}</Text>
            <Text style={[styles.descriptionText, { color: '#74776F', fontSize: 12, marginTop: 6 }]}>
              Crafted by Home Decor Furniture • Workshop: Rajkot, Gujarat (Since 2020)
            </Text>
          </View>

          {/* Warranty & Service Policy */}
          <View style={styles.sectionWrap}>
            <Text style={styles.sectionTitle}>Warranty & Service Policy</Text>
            <View style={{ backgroundColor: '#F8F5EF', borderWidth: 1, borderColor: '#E7E0D5', borderRadius: 10, padding: 14, gap: 10 }}>
              <View style={{ flexDirection: 'row', alignItems: 'flex-start', gap: 8 }}>
                <FontAwesome6 name="circle-xmark" size={14} color="#B84040" style={{ marginTop: 2 }} />
                <Text style={{ fontSize: 13, color: '#74776F', flex: 1, lineHeight: 18 }}>
                  <Text style={{ fontWeight: '700', color: '#252923' }}>No Warranty: </Text>
                  No warranty is provided on the furniture products.
                </Text>
              </View>
              <View style={{ flexDirection: 'row', alignItems: 'flex-start', gap: 8 }}>
                <FontAwesome6 name="clock" size={14} color="#252923" style={{ marginTop: 2 }} />
                <Text style={{ fontSize: 13, color: '#74776F', flex: 1, lineHeight: 18 }}>
                  <Text style={{ fontWeight: '700', color: '#252923' }}>6 Months Service Support: </Text>
                  Six months of service support is provided within Rajkot.
                </Text>
              </View>
              <View style={{ flexDirection: 'row', alignItems: 'flex-start', gap: 8 }}>
                <FontAwesome6 name="location-dot" size={14} color="#173F35" style={{ marginTop: 2 }} />
                <Text style={{ fontSize: 13, color: '#74776F', flex: 1, lineHeight: 18 }}>
                  <Text style={{ fontWeight: '700', color: '#252923' }}>Chargeable After 6 Months: </Text>
                  After the included six-month service period, all service requests are chargeable. Service support is strictly limited to Rajkot.
                </Text>
              </View>
            </View>
          </View>

          {/* Reviews Section */}
          <View style={styles.sectionWrap}>
            <View style={styles.reviewsHeaderRow}>
              <View style={{ flex: 1, marginRight: 10 }}>
                <Text style={styles.sectionTitle}>Customer Reviews</Text>
                <Text style={styles.reviewsSub}>
                  {reviews.length} {reviews.length === 1 ? 'review' : 'reviews'} from verified clients
                </Text>
              </View>
              <OutlineButton
                title="Write Review"
                size="sm"
                iconName="pen"
                iconType="fa6"
                onPress={handleOpenReviewModal}
              />
            </View>

            {loadingReviews ? (
              <ActivityIndicator color="#173F35" style={{ marginVertical: 10 }} />
            ) : reviews.length === 0 ? (
              <View style={styles.noReviewsBox}>
                <Text style={styles.noReviewsText}>
                  No reviews yet for this masterpiece. Be the first to review!
                </Text>
              </View>
            ) : (
              <View style={styles.reviewsList}>
                {reviews.map((r) => (
                  <View key={r.id} style={styles.reviewCard}>
                    <View style={styles.reviewHeader}>
                      <Text style={styles.reviewerName}>{r.user?.name || 'Verified Client'}</Text>
                      <View style={styles.starsRow}>
                        {[1, 2, 3, 4, 5].map((s) => (
                          <FontAwesome
                            key={s}
                            name={s <= r.rating ? 'star' : 'star-o'}
                            size={11}
                            color="#C49A57"
                          />
                        ))}
                      </View>
                    </View>
                    {r.title ? <Text style={styles.reviewTitle}>{r.title}</Text> : null}
                    <Text style={styles.reviewComment}>{r.comment}</Text>
                  </View>
                ))}
              </View>
            )}
          </View>
        </View>
      </ScrollView>

      {/* Bottom Action Bar */}
      <View style={[styles.bottomBar, { paddingBottom: Math.max(insets.bottom, 12) }]}>
        <View style={styles.quantityContainer}>
          <TouchableOpacity style={styles.quantityBtn} onPress={handleDecrease}>
            <FontAwesome6 name="minus" size={13} color="#252923" />
          </TouchableOpacity>
          <Text style={styles.quantityText}>{quantity}</Text>
          <TouchableOpacity style={styles.quantityBtn} onPress={handleIncrease}>
            <FontAwesome6 name="plus" size={13} color="#252923" />
          </TouchableOpacity>
        </View>

        <TouchableOpacity 
          style={[styles.whatsappFab, isEnquiring && { opacity: 0.7 }]} 
          onPress={handleWhatsAppEnquiry}
          disabled={isEnquiring}
          accessibilityRole="button"
          accessibilityLabel="Enquire on WhatsApp"
        >
          {isEnquiring ? (
            <ActivityIndicator size="small" color="#FFFFFF" />
          ) : (
            <FontAwesome name="whatsapp" size={20} color="#FFFFFF" />
          )}
        </TouchableOpacity>

        <PrimaryButton
          title={`Add to Bag • ${formatCurrency(currentNumericPrice * quantity)}`}
          size="lg"
          iconName="bag-shopping"
          iconType="fa6"
          onPress={handleAddToCart}
          style={{ flex: 1 }}
        />
      </View>

      {/* Review Modal */}
      <Modal visible={reviewModalVisible} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={styles.modalBox}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Write a Review</Text>
              <TouchableOpacity onPress={() => setReviewModalVisible(false)}>
                <FontAwesome6 name="xmark" size={18} color="#252923" />
              </TouchableOpacity>
            </View>

            <Text style={styles.ratingPrompt}>Rate this piece:</Text>
            <View style={styles.starSelectRow}>
              {[1, 2, 3, 4, 5].map((s) => (
                <TouchableOpacity key={s} onPress={() => setReviewRating(s)} style={{ padding: 6 }}>
                  <FontAwesome
                    name={s <= reviewRating ? 'star' : 'star-o'}
                    size={26}
                    color="#C49A57"
                  />
                </TouchableOpacity>
              ))}
            </View>

            <Text style={styles.modalLabel}>Your Feedback & Experience</Text>
            <TextInput
              style={styles.modalTextArea}
              multiline
              numberOfLines={4}
              placeholder="Describe the wood finish, joinery, and aesthetics..."
              placeholderTextColor="#74776F"
              value={reviewComment}
              onChangeText={setReviewComment}
            />

            <PrimaryButton
              title="Submit Review"
              size="lg"
              loading={submittingReview}
              onPress={handleSubmitReview}
              fullWidth
              style={{ marginTop: 12 }}
            />
          </View>
        </View>
      </Modal>

      {/* Fullscreen Interactive Zoom Modal with Pinch & Pan Gestures */}
      <Modal
        visible={fullscreenZoomModal}
        transparent
        animationType="fade"
        onRequestClose={() => setFullscreenZoomModal(false)}
      >
        <View style={styles.modalZoomOverlay}>
          <StatusBar style="light" />

          {/* Top Bar with Title, Gallery Index, and Close Button */}
          <View style={[styles.modalZoomHeader, { paddingTop: Math.max(insets.top, 14) }]}>
            <View style={{ flex: 1, marginRight: 12 }}>
              <Text style={styles.modalZoomProductTitle} numberOfLines={1}>
                {product.title}
              </Text>
              <Text style={styles.modalZoomSubtitle}>
                Inspection View {activeImageIndex + 1} of {galleryImages.length || 1} • {Math.round(modalZoomScale * 100)}% Scale
              </Text>
            </View>
            <TouchableOpacity
              style={styles.modalZoomCloseBtn}
              onPress={() => setFullscreenZoomModal(false)}
              accessibilityLabel="Close Zoom View"
            >
              <FontAwesome6 name="xmark" size={18} color="#FFFFFF" />
            </TouchableOpacity>
          </View>

          {/* Pinch-to-zoom Native ScrollView Container */}
          <ScrollView
            style={styles.modalZoomScrollView}
            contentContainerStyle={styles.modalZoomScrollContent}
            maximumZoomScale={4.0}
            minimumZoomScale={1.0}
            zoomScale={modalZoomScale}
            showsHorizontalScrollIndicator={false}
            showsVerticalScrollIndicator={false}
            centerContent
          >
            <Image
              source={{ uri: currentImage }}
              style={styles.modalZoomImage}
              resizeMode="contain"
            />
          </ScrollView>

          {/* Bottom Zoom Controls & Gallery Thumbnail Strip */}
          <View style={[styles.modalZoomBottomBar, { paddingBottom: Math.max(insets.bottom, 16) }]}>
            {galleryImages.length > 1 && (
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.modalThumbsRow}
                style={{ maxHeight: 60, marginBottom: 12 }}
              >
                {galleryImages.map((uri, idx) => (
                  <TouchableOpacity
                    key={`modal-thumb-${idx}`}
                    onPress={() => {
                      setActiveImageIndex(idx);
                      setInlineZoom(1.0);
                    }}
                    style={[
                      styles.modalThumbItem,
                      idx === activeImageIndex && styles.modalThumbItemActive,
                    ]}
                  >
                    <Image source={{ uri }} style={styles.modalThumbImg} resizeMode="contain" />
                  </TouchableOpacity>
                ))}
              </ScrollView>
            )}

            <View style={styles.modalControlsRow}>
              <TouchableOpacity
                style={styles.modalActionBtn}
                onPress={handleModalZoomOut}
                disabled={modalZoomScale <= 1.0}
                accessibilityLabel="Zoom Out"
              >
                <FontAwesome6
                  name="minus"
                  size={14}
                  color={modalZoomScale <= 1.0 ? '#555555' : '#FFFFFF'}
                />
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.modalResetBtn}
                onPress={handleModalZoomReset}
                accessibilityLabel="Reset Zoom Fit"
              >
                <FontAwesome6 name="arrow-rotate-left" size={13} color="#C49A57" style={{ marginRight: 6 }} />
                <Text style={styles.modalResetText}>Reset Fit ({Math.round(modalZoomScale * 100)}%)</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.modalActionBtn}
                onPress={handleModalZoomIn}
                disabled={modalZoomScale >= 4.0}
                accessibilityLabel="Zoom In"
              >
                <FontAwesome6
                  name="plus"
                  size={14}
                  color={modalZoomScale >= 4.0 ? '#555555' : '#FFFFFF'}
                />
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8F5EF',
  },
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  backHomeBtn: {
    marginTop: 14,
    backgroundColor: '#173F35',
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: 8,
  },
  backHomeText: {
    color: '#FFFFFF',
    fontWeight: '700',
  },
  imageContainer: {
    width: width,
    height: Math.min(Math.round(width * 1.18), 470),
    position: 'relative',
    backgroundColor: '#FFFFFF',
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
  },
  imageTouchable: {
    width: '100%',
    height: '100%',
    alignItems: 'center',
    justifyContent: 'center',
  },
  imageTransformWrapper: {
    width: '100%',
    height: '100%',
    alignItems: 'center',
    justifyContent: 'center',
  },
  image: {
    width: '92%',
    height: '92%',
  },
  zoomControlsBar: {
    position: 'absolute',
    bottom: 14,
    right: 14,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.94)',
    borderRadius: 20,
    paddingHorizontal: 6,
    paddingVertical: 4,
    borderWidth: 1,
    borderColor: '#E7E0D5',
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.12,
    shadowRadius: 5,
    gap: 4,
    zIndex: 5,
  },
  zoomBtn: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: '#F8F5EF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  zoomLevelBadge: {
    paddingHorizontal: 6,
    minWidth: 40,
    alignItems: 'center',
  },
  zoomLevelText: {
    fontSize: 11,
    fontWeight: '800',
    color: '#173F35',
  },
  fullscreenExpandBtn: {
    backgroundColor: '#EBF2EE',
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
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.92)',
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 3,
    borderWidth: 1,
    borderColor: '#E7E0D5',
  },
  galleryThumbnailsSection: {
    backgroundColor: '#FFFFFF',
    paddingTop: 10,
    paddingBottom: 22,
    borderBottomWidth: 1,
    borderBottomColor: '#E7E0D5',
  },
  thumbnailContainer: {
    paddingHorizontal: 16,
    gap: 12,
    alignItems: 'center',
  },
  thumbnailWrap: {
    width: 62,
    height: 62,
    borderRadius: 8,
    borderWidth: 2,
    borderColor: '#E7E0D5',
    backgroundColor: '#F8F5EF',
    overflow: 'hidden',
    justifyContent: 'center',
    alignItems: 'center',
  },
  thumbnailWrapActive: {
    borderColor: '#173F35',
    backgroundColor: '#FFFFFF',
  },
  thumbnailImg: {
    width: '100%',
    height: '100%',
    backgroundColor: '#F8F5EF',
  },
  infoContainer: {
    padding: 20,
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
  },
  titleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  title: {
    fontSize: 20,
    fontWeight: '800',
    color: '#252923',
    flex: 1,
    marginRight: 10,
    lineHeight: 26,
  },
  price: {
    fontSize: 20,
    fontWeight: '800',
    color: '#173F35',
  },
  metaRow: {
    flexDirection: 'row',
    marginBottom: 16,
    flexWrap: 'wrap',
    gap: 8,
  },
  metaBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#EBF2EE',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 6,
  },
  metaText: {
    color: '#173F35',
    fontWeight: '700',
    fontSize: 11,
  },
  pickupBox: {
    flexDirection: 'row',
    backgroundColor: '#EBF2EE',
    borderWidth: 1.5,
    borderColor: '#173F35',
    borderRadius: 10,
    padding: 12,
    marginBottom: 14,
    gap: 10,
  },
  pickupIconWrap: {
    width: 32,
    height: 32,
    borderRadius: 6,
    backgroundColor: '#173F35',
    justifyContent: 'center',
    alignItems: 'center',
  },
  pickupTitle: {
    fontSize: 13,
    fontWeight: '800',
    color: '#173F35',
  },
  pickupSubtitle: {
    fontSize: 11,
    color: '#74776F',
    marginTop: 2,
    lineHeight: 16,
  },
  whatsappRowBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#25D366',
    borderRadius: 8,
    paddingVertical: 11,
    marginBottom: 18,
  },
  whatsappRowText: {
    color: '#FFFFFF',
    fontWeight: '700',
    fontSize: 13,
  },
  sectionWrap: {
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 15,
    fontWeight: '800',
    color: '#252923',
    marginBottom: 8,
  },
  specBox: {
    backgroundColor: '#F8F5EF',
    borderWidth: 1,
    borderColor: '#E7E0D5',
    borderRadius: 8,
    padding: 12,
  },
  specText: {
    fontSize: 13,
    color: '#252923',
    fontWeight: '600',
  },
  descriptionText: {
    fontSize: 13,
    color: '#74776F',
    lineHeight: 20,
  },
  reviewsHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  reviewsSub: {
    fontSize: 11,
    color: '#74776F',
    marginTop: 1,
  },
  writeReviewBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 6,
    backgroundColor: '#EBF2EE',
    borderWidth: 1,
    borderColor: '#173F35',
  },
  writeReviewText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#173F35',
  },
  noReviewsBox: {
    backgroundColor: '#F8F5EF',
    padding: 14,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#E7E0D5',
    alignItems: 'center',
  },
  noReviewsText: {
    fontSize: 12,
    color: '#74776F',
  },
  reviewsList: {
    gap: 10,
  },
  reviewCard: {
    backgroundColor: '#F8F5EF',
    borderRadius: 8,
    padding: 12,
    borderWidth: 1,
    borderColor: '#E7E0D5',
  },
  reviewHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  reviewerName: {
    fontSize: 12,
    fontWeight: '700',
    color: '#252923',
  },
  starsRow: {
    flexDirection: 'row',
    gap: 2,
  },
  reviewTitle: {
    fontSize: 12,
    fontWeight: '700',
    color: '#252923',
    marginBottom: 2,
  },
  reviewComment: {
    fontSize: 12,
    color: '#74776F',
    lineHeight: 17,
  },
  bottomBar: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: '#FFFFFF',
    borderTopWidth: 1,
    borderTopColor: '#E7E0D5',
    paddingHorizontal: 16,
    paddingVertical: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  quantityContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E7E0D5',
    borderRadius: 8,
    backgroundColor: '#F8F5EF',
  },
  quantityBtn: {
    width: 32,
    height: 38,
    justifyContent: 'center',
    alignItems: 'center',
  },
  quantityText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#252923',
    paddingHorizontal: 8,
  },
  whatsappFab: {
    width: 44,
    height: 44,
    borderRadius: 8,
    backgroundColor: '#25D366',
    justifyContent: 'center',
    alignItems: 'center',
  },
  addToCartBtn: {
    flex: 1,
    flexDirection: 'row',
    backgroundColor: '#173F35',
    height: 44,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  addToCartText: {
    color: '#FFFFFF',
    fontWeight: '800',
    fontSize: 14,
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
    borderWidth: 1,
    borderColor: '#E7E0D5',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 14,
  },
  modalTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: '#252923',
  },
  ratingPrompt: {
    fontSize: 12,
    color: '#74776F',
    marginBottom: 6,
  },
  starSelectRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 6,
    marginBottom: 14,
  },
  modalLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: '#252923',
    marginBottom: 6,
    textTransform: 'uppercase',
  },
  modalTextArea: {
    borderWidth: 1,
    borderColor: '#E7E0D5',
    borderRadius: 8,
    backgroundColor: '#FFFFFF',
    padding: 10,
    fontSize: 13,
    color: '#252923',
    textAlignVertical: 'top',
    height: 90,
    marginBottom: 14,
  },
  submitReviewBtn: {
    backgroundColor: '#173F35',
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  submitReviewText: {
    color: '#FFFFFF',
    fontWeight: '800',
    fontSize: 13,
  },
  originalPriceText: {
    fontSize: 12,
    color: '#74776F',
    textDecorationLine: 'line-through',
    marginTop: 1,
  },
  variantsSection: {
    marginBottom: 20,
    marginTop: 4,
  },
  variantsHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  variantsHeaderLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  variantsIconWrap: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: '#F8F5EF',
    borderWidth: 1,
    borderColor: '#E7E0D5',
    alignItems: 'center',
    justifyContent: 'center',
  },
  variantsSectionTitle: {
    fontSize: 14,
    fontWeight: '800',
    color: '#252923',
  },
  variantSelectedPill: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 14,
    backgroundColor: '#EBF2EE',
    borderWidth: 1,
    borderColor: '#173F35',
    maxWidth: 160,
  },
  variantSelectedPillText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#173F35',
  },
  variantsList: {
    gap: 10,
  },
  variantCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
    borderRadius: 12,
    backgroundColor: '#FFFFFF',
    borderWidth: 1.5,
    borderColor: '#E7E0D5',
    elevation: 1,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04,
    shadowRadius: 3,
  },
  variantCardActive: {
    backgroundColor: '#F8F5EF',
    borderColor: '#173F35',
    borderWidth: 2,
    shadowColor: '#173F35',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 6,
    elevation: 2,
  },
  variantCardDisabled: {
    opacity: 0.55,
    backgroundColor: '#F3EFEA',
  },
  variantRadioCircle: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 1.5,
    borderColor: '#B8AFA2',
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  variantRadioCircleActive: {
    borderColor: '#173F35',
    backgroundColor: '#173F35',
  },
  variantDetailsCol: {
    flex: 1,
    marginRight: 10,
  },
  variantCardTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: '#252923',
  },
  variantCardTitleActive: {
    color: '#173F35',
    fontWeight: '800',
  },
  variantActiveBadge: {
    backgroundColor: '#C49A57',
    paddingHorizontal: 6,
    paddingVertical: 1,
    borderRadius: 4,
  },
  variantActiveBadgeText: {
    color: '#FFFFFF',
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 0.4,
  },
  variantTagsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginTop: 6,
  },
  variantSpecTag: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#EBF2EE',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  variantSpecTagText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#173F35',
  },
  variantTagOutOfStock: {
    backgroundColor: '#FCEBEA',
  },
  variantTagOutOfStockText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#C53030',
  },
  variantTagInStock: {
    backgroundColor: '#EBF2EE',
  },
  variantTagInStockText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#173F35',
  },
  variantPriceCol: {
    alignItems: 'flex-end',
    justifyContent: 'center',
  },
  variantPriceText: {
    fontSize: 14,
    fontWeight: '800',
    color: '#252923',
  },
  variantPriceTextActive: {
    color: '#173F35',
    fontWeight: '900',
  },
  variantDiffBadge: {
    fontSize: 10,
    fontWeight: '700',
    color: '#C49A57',
    marginTop: 2,
  },
  modalZoomOverlay: {
    flex: 1,
    backgroundColor: 'rgba(15, 17, 21, 0.98)',
  },
  modalZoomHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 255, 255, 0.1)',
  },
  modalZoomProductTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  modalZoomSubtitle: {
    fontSize: 12,
    color: '#C49A57',
    marginTop: 2,
    fontWeight: '600',
  },
  modalZoomCloseBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(255, 255, 255, 0.15)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalZoomScrollView: {
    flex: 1,
  },
  modalZoomScrollContent: {
    flexGrow: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 10,
  },
  modalZoomImage: {
    width: width,
    height: width * 1.25,
  },
  modalZoomBottomBar: {
    paddingHorizontal: 16,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255, 255, 255, 0.1)',
    backgroundColor: 'rgba(15, 17, 21, 0.95)',
  },
  modalThumbsRow: {
    gap: 10,
    alignItems: 'center',
  },
  modalThumbItem: {
    width: 52,
    height: 52,
    borderRadius: 8,
    borderWidth: 1.5,
    borderColor: 'rgba(255, 255, 255, 0.25)',
    backgroundColor: '#FFFFFF',
    padding: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalThumbItemActive: {
    borderColor: '#C49A57',
    borderWidth: 2,
  },
  modalThumbImg: {
    width: '100%',
    height: '100%',
  },
  modalControlsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 16,
  },
  modalActionBtn: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: 'rgba(255, 255, 255, 0.18)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalResetBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(196, 154, 87, 0.2)',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#C49A57',
  },
  modalResetText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#FFFFFF',
  },
});
