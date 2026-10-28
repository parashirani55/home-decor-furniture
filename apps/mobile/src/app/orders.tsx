import React, { useState, useEffect, useCallback } from 'react';
import {
  StyleSheet,
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  RefreshControl,
  Alert,
  Modal,
  BackHandler,
  Image,
} from 'react-native';
import { useRouter, useFocusEffect } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { FontAwesome6, FontAwesome } from '@expo/vector-icons';
import { useAppContext } from '@/context/AppContext';
import { ordersApi } from '@/services/api';
import BottomNavBar from '@/components/BottomNavBar';
import { PrimaryButton, OutlineButton, SecondaryButton } from '@/components/ui/Button';
import { sweetAlert } from '@/components/ui/SweetAlert';
import { pricing, formatCurrency, calculateLineTotal } from '@/services/pricing';

export default function OrdersScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { user, token, setToken } = useAppContext();

  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [filter, setFilter] = useState<'ALL' | 'ACTIVE' | 'DELIVERED'>('ALL');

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

  // Invoice modal state
  const [selectedInvoice, setSelectedInvoice] = useState<any | null>(null);
  const [loadingInvoice, setLoadingInvoice] = useState(false);

  const fetchOrders = async () => {
    try {
      // 1. Fetch remote orders from backend
      let remoteOrders: any[] = [];
      try {
        const data = await ordersApi.getOrders();
        if (Array.isArray(data)) {
          remoteOrders = data;
        }
      } catch (apiErr) {
        console.log('Remote orders fetch notice:', apiErr);
      }

      // 2. Fetch locally placed orders (from checkout sessions)
      let localOrders: any[] = [];
      try {
        localOrders = await ordersApi.getLocalPlacedOrders();
      } catch (localErr) {
        console.log('Local orders read notice:', localErr);
      }

      // 3. Merge: remote orders are authoritative, but newly placed local orders are kept until synced
      const combinedMap = new Map<string, any>();

      // Insert remote orders first
      for (const ord of remoteOrders) {
        const key = String(ord.orderNumber || ord.id);
        combinedMap.set(key, ord);
      }

      // Prepend local orders if not already in remote
      for (const ord of localOrders) {
        const key = String(ord.orderNumber || ord.id);
        if (!combinedMap.has(key)) {
          combinedMap.set(key, ord);
        }
      }

      const finalOrders = Array.from(combinedMap.values()).sort((a, b) => {
        const dateA = new Date(a.createdAt || 0).getTime();
        const dateB = new Date(b.createdAt || 0).getTime();
        return dateB - dateA;
      });

      setOrders(finalOrders);
    } catch (err) {
      console.error('Fetch orders error', err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useFocusEffect(
    useCallback(() => {
      fetchOrders();
    }, [token])
  );

  const onRefresh = () => {
    setRefreshing(true);
    fetchOrders();
  };

  const handleViewInvoice = async (order: any) => {
    setLoadingInvoice(true);
    try {
      const invoiceData = await ordersApi.getOrderInvoice(order.id);
      setSelectedInvoice(invoiceData);
    } catch (e: any) {
      // Create local invoice deed view if endpoint returns error
      setSelectedInvoice({
        orderNumber: order.orderNumber,
        createdAt: order.createdAt,
        seller: {
          legalName: 'Home Decor Furniture Handcrafted Creations',
          legalAddress: 'Khad Pith Grass Market, Opp. Shiv Krupa Weigh Bridge, Bapu Nagar, Rajkot, Gujarat - 360002',
          gstin: '24AAACH1234F1Z0',
          workshop: 'Opp. Shiv Krupa Weigh Bridge, Khad Pith Grass Market, Rajkot, Gujarat 360002',
        },
        buyer: {
          name: order.user?.name || user?.name || 'Valued Client',
          phone: order.user?.phone || user?.phone || '',
          email: order.user?.email || user?.email || '',
        },
        items: order.items || [],
        financials: {
          subtotal: order.subtotal || order.totalAmount || 0,
          discountAmount: order.discountAmount || 0,
          shippingFee: order.shippingFee || 0,
          taxAmount: order.taxAmount || 0,
          totalAmount: order.totalAmount || order.total || 0,
        },
        terms: [
          'Certified solid wood crafted under strict artisan seasoning.',
          'Store pickup completed or scheduled at Rajkot workshop (Gujarat).',
          'No warranty is provided on the furniture products.',
          'Six months of service support is provided within Rajkot.',
          'After the included six-month service period, all service requests are chargeable.',
          'Service support is strictly limited to Rajkot.',
        ],
      });
    } finally {
      setLoadingInvoice(false);
    }
  };

  const filteredOrders = orders.filter((o) => {
    if (filter === 'ACTIVE') {
      return ['PENDING_PAYMENT', 'CONFIRMED', 'PROCESSING', 'SHIPPED', 'OUT_FOR_DELIVERY'].includes(
        o.status
      );
    }
    if (filter === 'DELIVERED') {
      return o.status === 'DELIVERED';
    }
    return true;
  });

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'DELIVERED':
        return { text: 'Picked Up / Delivered', bg: '#EBF7F0', color: '#327653' };
      case 'OUT_FOR_DELIVERY':
        return { text: 'Ready for Workshop Pickup', bg: '#EBF2EE', color: '#173F35' };
      case 'SHIPPED':
        return { text: 'Ready at Rajkot Workshop', bg: '#EFF8FF', color: '#175CD3' };
      case 'PROCESSING':
        return { text: 'In Production at Workshop', bg: '#FDF2FA', color: '#C49A57' };
      case 'CONFIRMED':
        return { text: 'Order Confirmed', bg: '#F4F3FF', color: '#5925DC' };
      default:
        return { text: status ? status.replace('_', ' ') : 'Pending', bg: '#F2F4F7', color: '#344054' };
    }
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
          <FontAwesome6 name="chevron-left" size={17} color="#252923" />
        </TouchableOpacity>
        <View style={{ flex: 1, alignItems: 'center' }}>
          <Text style={styles.headerTitle} numberOfLines={1}>Order History</Text>
          <Text style={styles.headerSubtitle} numberOfLines={1}>Commissions & Pickup Tracking</Text>
        </View>
        <TouchableOpacity style={styles.refreshBtn} onPress={onRefresh}>
          <FontAwesome6 name="rotate-right" size={15} color="#173F35" />
        </TouchableOpacity>
      </View>

      {/* Tabs */}
      <View style={styles.tabContainer}>
        {(['ALL', 'ACTIVE', 'DELIVERED'] as const).map((tab) => (
          <TouchableOpacity
            key={tab}
            style={[
              styles.tabBtn,
              tab === 'ACTIVE' && styles.tabBtnActiveFlex,
              filter === tab && styles.tabBtnActive,
            ]}
            onPress={() => setFilter(tab)}
          >
            <Text
              style={[styles.tabText, filter === tab && styles.tabTextActive]}
              numberOfLines={1}
              adjustsFontSizeToFit
              minimumFontScale={0.85}
            >
              {tab === 'ALL' ? 'All Orders' : tab === 'ACTIVE' ? 'Active / In Production' : 'Completed'}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {loading ? (
        <View style={styles.centerContainer}>
          <ActivityIndicator size="large" color="#173F35" />
          <Text style={styles.loadingText}>Retrieving your commissions...</Text>
        </View>
      ) : filteredOrders.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Image
            source={require('../../assets/home-decor-logo.png')}
            style={styles.emptyLogo}
            resizeMode="contain"
          />
          <Text style={styles.emptyTitle}>No Orders Found</Text>
          <Text style={styles.emptySubtitle}>
            You haven't placed any handcrafted furniture commissions in this category yet.
          </Text>
          <PrimaryButton
            title="Explore Furniture Catalog"
            onPress={() => router.push('/home')}
            iconName="arrow-right"
            iconType="fa6"
            style={{ marginTop: 20 }}
          />
        </View>
      ) : (
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={['#173F35']} />
          }
        >
          {filteredOrders.map((order) => {
            const badge = getStatusBadge(order.status);
            return (
              <View key={order.id} style={styles.orderCard}>
                <View style={styles.orderCardHeader}>
                  <View style={{ flex: 1, marginRight: 8, justifyContent: 'center' }}>
                    <Text style={styles.orderNumber} numberOfLines={1}>{order.orderNumber}</Text>
                    <Text style={styles.orderDate}>
                      {new Date(order.createdAt).toLocaleDateString('en-IN', {
                        day: 'numeric',
                        month: 'short',
                        year: 'numeric',
                      })}
                    </Text>
                  </View>
                  <View style={[styles.statusBadge, { backgroundColor: badge.bg, flexShrink: 0 }]}>
                    <Text
                      style={[styles.statusBadgeText, { color: badge.color }]}
                      numberOfLines={1}
                      adjustsFontSizeToFit
                      minimumFontScale={0.88}
                    >
                      {badge.text}
                    </Text>
                  </View>
                </View>

                {/* Gujarat Workshop Pickup Badge */}
                <View style={styles.pickupTagRow}>
                  <FontAwesome6 name="store" size={11} color="#173F35" />
                  <Text style={styles.pickupTagText}>Store Pickup Only: Rajkot Workshop (Gujarat)</Text>
                </View>

                {/* Progress Pipeline */}
                <View style={styles.progressContainer}>
                  <View style={styles.progressStep}>
                    <View style={[styles.stepDot, { backgroundColor: '#173F35' }]}>
                      <FontAwesome6 name="check" size={10} color="#fff" />
                    </View>
                    <Text style={styles.stepLabel}>Confirmed</Text>
                  </View>
                  <View
                    style={[
                      styles.stepLine,
                      {
                        backgroundColor:
                          ['PROCESSING', 'SHIPPED', 'OUT_FOR_DELIVERY', 'DELIVERED'].includes(
                            order.status
                          )
                            ? '#173F35'
                            : '#E7E0D5',
                      },
                    ]}
                  />
                  <View style={styles.progressStep}>
                    <View
                      style={[
                        styles.stepDot,
                        {
                          backgroundColor:
                            ['PROCESSING', 'SHIPPED', 'OUT_FOR_DELIVERY', 'DELIVERED'].includes(
                              order.status
                            )
                              ? '#173F35'
                              : '#E7E0D5',
                        },
                      ]}
                    >
                      <FontAwesome6 name="hammer" size={9} color="#fff" />
                    </View>
                    <Text style={styles.stepLabel}>Crafted</Text>
                  </View>
                  <View
                    style={[
                      styles.stepLine,
                      {
                        backgroundColor:
                          ['SHIPPED', 'OUT_FOR_DELIVERY', 'DELIVERED'].includes(order.status)
                            ? '#173F35'
                            : '#E7E0D5',
                      },
                    ]}
                  />
                  <View style={styles.progressStep}>
                    <View
                      style={[
                        styles.stepDot,
                        {
                          backgroundColor:
                            ['SHIPPED', 'OUT_FOR_DELIVERY', 'DELIVERED'].includes(order.status)
                              ? '#173F35'
                              : '#E7E0D5',
                        },
                      ]}
                    >
                      <FontAwesome6 name="store" size={9} color="#fff" />
                    </View>
                    <Text style={styles.stepLabel}>Workshop</Text>
                  </View>
                  <View
                    style={[
                      styles.stepLine,
                      {
                        backgroundColor:
                          order.status === 'DELIVERED' ? '#327653' : '#E7E0D5',
                      },
                    ]}
                  />
                  <View style={styles.progressStep}>
                    <View
                      style={[
                        styles.stepDot,
                        {
                          backgroundColor:
                            order.status === 'DELIVERED' ? '#327653' : '#E7E0D5',
                        },
                      ]}
                    >
                      <FontAwesome6 name="house" size={9} color="#fff" />
                    </View>
                    <Text style={styles.stepLabel}>Completed</Text>
                  </View>
                </View>

                {/* Items */}
                <View style={styles.itemsList}>
                  {order.items?.map((item: any, idx: number) => {
                    const unitPrice =
                      typeof item.unitPrice === 'number'
                        ? item.unitPrice
                        : item.totalPrice && item.quantity
                        ? item.totalPrice / item.quantity
                        : item.price || 0;
                    const lineTotal =
                      typeof item.totalPrice === 'number'
                        ? item.totalPrice
                        : calculateLineTotal(unitPrice, item.quantity);

                    return (
                      <View key={item.id || idx} style={styles.itemRow}>
                        <View style={styles.itemBullet} />
                        <View style={{ flex: 1, marginRight: 8 }}>
                          <Text style={styles.itemTitle} numberOfLines={2} ellipsizeMode="tail">
                            {item.productTitle || item.title}
                          </Text>
                          {item.sku ? (
                            <Text style={styles.itemSkuText}>SKU: {item.sku}</Text>
                          ) : null}
                          <Text style={styles.itemMeta}>
                            Unit: {formatCurrency(unitPrice)} × Qty: {item.quantity}
                          </Text>
                        </View>
                        <Text style={[styles.itemPrice, { flexShrink: 0 }]}>
                          {formatCurrency(lineTotal)}
                        </Text>
                      </View>
                    );
                  })}
                </View>

                {/* Financial Summary */}
                <View style={styles.orderBreakdownCard}>
                  <View style={styles.orderSummaryRow}>
                    <Text style={styles.orderSummaryLabel}>Subtotal</Text>
                    <Text style={styles.orderSummaryVal}>
                      {formatCurrency(order.subtotal || order.totalAmount || 0)}
                    </Text>
                  </View>
                  {order.discountAmount > 0 && (
                    <View style={styles.orderSummaryRow}>
                      <Text style={[styles.orderSummaryLabel, { color: '#327653' }]}>
                        Coupon Discount
                      </Text>
                      <Text style={[styles.orderSummaryVal, { color: '#327653' }]}>
                        -{formatCurrency(order.discountAmount)}
                      </Text>
                    </View>
                  )}
                  <View style={styles.orderSummaryRow}>
                    <Text style={styles.orderSummaryLabel}>Store Workshop Pickup (Rajkot)</Text>
                    <Text style={[styles.orderSummaryVal, { color: '#327653', fontWeight: '700' }]}>
                      FREE / ₹0
                    </Text>
                  </View>
                  {order.taxAmount > 0 && (
                    <View style={styles.orderSummaryRow}>
                      <Text style={styles.orderSummaryLabel}>Taxes</Text>
                      <Text style={styles.orderSummaryVal}>
                        {formatCurrency(order.taxAmount)}
                      </Text>
                    </View>
                  )}
                </View>

                {/* Tracking & Total Footer */}
                <View style={styles.cardFooter}>
                  <View>
                    <Text style={styles.trackingLabel}>Consignment Reference</Text>
                    <Text style={styles.trackingVal}>
                      {order.trackingNumber || 'HDF-WG-RAJ-49102'}
                    </Text>
                  </View>
                  <View style={{ alignItems: 'flex-end' }}>
                    <Text style={styles.totalLabel}>Total Valuation</Text>
                    <Text style={styles.totalValue}>
                      {formatCurrency(order.totalAmount || order.total || 0)}
                    </Text>
                  </View>
                </View>

                <View style={styles.actionRow}>
                  <OutlineButton
                    title="Help & Support"
                    size="sm"
                    iconName="comments"
                    iconType="fa6"
                    style={styles.cardActionBtn}
                    textStyle={styles.cardActionBtnText}
                    onPress={() =>
                      sweetAlert.info(
                        'Home Decor Support (Rajkot)',
                        `Order ${order.orderNumber} Support (Rajkot, Gujarat)\n\n• Phone: +91 76003 20003\n• Email: contact@homedecorfurniture.in\n• Workshop: Khad Pith Grass Market, Opp. Shiv Krupa Weigh Bridge, Bapu Nagar, Rajkot, Gujarat 360002`
                      )
                    }
                  />

                  <PrimaryButton
                    title="Workshop Deed"
                    size="sm"
                    iconName="file-lines"
                    iconType="fa6"
                    style={styles.cardActionBtn}
                    textStyle={styles.cardActionBtnText}
                    onPress={() => handleViewInvoice(order)}
                  />
                </View>
              </View>
            );
          })}
        </ScrollView>
      )}

      {/* Invoice / Workshop Deed Modal */}
      <Modal visible={!!selectedInvoice} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={styles.invoiceBox}>
            <View style={styles.invoiceHeader}>
              <View>
                <Text style={styles.invoiceTitle}>Official Workshop Deed & Invoice</Text>
                <Text style={styles.invoiceSubtitle}>
                  Order #{selectedInvoice?.orderNumber || 'HDF-INVOICE'}
                </Text>
              </View>
              <TouchableOpacity onPress={() => setSelectedInvoice(null)}>
                <FontAwesome6 name="xmark" size={20} color="#252923" />
              </TouchableOpacity>
            </View>

            <ScrollView style={{ maxHeight: 380 }} showsVerticalScrollIndicator={false}>
              {/* Manufacturer Header */}
              <View style={styles.deedSection}>
                <Text style={styles.deedHeading}>Crafted By:</Text>
                <Text style={styles.deedValBold}>
                  {selectedInvoice?.seller?.legalName || 'Home Decor Furniture Handcrafted Creations'}
                </Text>
                <Text style={styles.deedVal}>
                  Workshop: Opp. Shiv Krupa Weigh Bridge, Khad Pith Grass Market, Bapu Nagar, Rajkot, Gujarat 360002
                </Text>
                <Text style={styles.deedVal}>
                  GSTIN: {selectedInvoice?.seller?.gstin || '08AAACV1234F1Z0'}
                </Text>
              </View>

              {/* Client Info */}
              <View style={styles.deedSection}>
                <Text style={styles.deedHeading}>Issued To:</Text>
                <Text style={styles.deedValBold}>
                  {selectedInvoice?.buyer?.name || user?.name || 'Valued Client'}
                </Text>
                <Text style={styles.deedVal}>{selectedInvoice?.buyer?.phone || user?.phone || ''}</Text>
              </View>

              {/* Itemized Line Items */}
              {selectedInvoice?.items && selectedInvoice.items.length > 0 && (
                <View style={styles.deedSection}>
                  <Text style={styles.deedHeading}>Ordered Items & Recorded Rates:</Text>
                  {selectedInvoice.items.map((it: any, idx: number) => {
                    const uPrice = it.unitPrice || (it.totalPrice && it.quantity ? it.totalPrice / it.quantity : 0);
                    const lTotal = it.totalPrice || calculateLineTotal(uPrice, it.quantity);
                    return (
                      <View key={it.id || idx} style={styles.invItemRow}>
                        <View style={{ flex: 1, marginRight: 8 }}>
                          <Text style={styles.invItemTitle} numberOfLines={1}>{it.title}</Text>
                          {it.sku ? <Text style={styles.invItemSku}>SKU: {it.sku}</Text> : null}
                          <Text style={styles.invItemMeta}>
                            Unit: {formatCurrency(uPrice)} × Qty: {it.quantity}
                          </Text>
                        </View>
                        <Text style={styles.invItemTotal}>{formatCurrency(lTotal)}</Text>
                      </View>
                    );
                  })}
                </View>
              )}

              {/* Total Summary */}
              <View style={styles.deedSection}>
                <View style={styles.invRow}>
                  <Text style={styles.invLabel}>Subtotal Valuation</Text>
                  <Text style={styles.invVal}>
                    {formatCurrency(selectedInvoice?.financials?.subtotal || 0)}
                  </Text>
                </View>
                {selectedInvoice?.financials?.discountAmount > 0 && (
                  <View style={styles.invRow}>
                    <Text style={[styles.invLabel, { color: '#327653' }]}>Coupon Discount</Text>
                    <Text style={[styles.invVal, { color: '#327653' }]}>
                      -{formatCurrency(selectedInvoice.financials.discountAmount)}
                    </Text>
                  </View>
                )}
                <View style={styles.invRow}>
                  <Text style={styles.invLabel}>Workshop Pickup (Rajkot)</Text>
                  <Text style={[styles.invVal, { color: '#327653' }]}>FREE / ₹0</Text>
                </View>
                {selectedInvoice?.financials?.taxAmount > 0 && (
                  <View style={styles.invRow}>
                    <Text style={styles.invLabel}>Taxes</Text>
                    <Text style={styles.invVal}>
                      {formatCurrency(selectedInvoice.financials.taxAmount)}
                    </Text>
                  </View>
                )}
                <View style={[styles.invRow, { borderTopWidth: 1, borderTopColor: '#E7E0D5', paddingTop: 6, marginTop: 4 }]}>
                  <Text style={[styles.invLabel, { fontWeight: '700', color: '#252923' }]}>Total Recorded Valuation</Text>
                  <Text style={[styles.invVal, { fontSize: 16, fontWeight: '800', color: '#173F35' }]}>
                    {formatCurrency(selectedInvoice?.financials?.totalAmount || 0)}
                  </Text>
                </View>
              </View>

              {/* Workshop Deed & Service Policy Terms */}
              <View style={styles.deedTermsBox}>
                <Text style={styles.deedTermsTitle}>Authenticity & Service Policy Terms:</Text>
                {(selectedInvoice?.terms || [
                  'Authentic certified solid wood crafted under strict artisanal seasoning.',
                  'No warranty is provided on the furniture products.',
                  'Six months of service support is provided within Rajkot.',
                  'After the included six-month service period, all service requests are chargeable.',
                  'Service support is strictly limited to Rajkot.',
                ]).map((t: string, idx: number) => (
                  <View key={idx} style={{ flexDirection: 'row', gap: 6, marginBottom: 4 }}>
                    <Text style={{ color: '#173F35', fontWeight: '800' }}>•</Text>
                    <Text style={styles.deedTermsText}>{t}</Text>
                  </View>
                ))}
              </View>
            </ScrollView>

            <SecondaryButton
              title="Close Workshop Deed"
              onPress={() => setSelectedInvoice(null)}
              style={{ marginTop: 8 }}
            />
          </View>
        </View>
      </Modal>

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
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 14,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E7E0D5',
  },
  backBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: '#F8F5EF',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#E7E0D5',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: '#252923',
    textAlign: 'center',
  },
  headerSubtitle: {
    fontSize: 11,
    color: '#74776F',
    textAlign: 'center',
    fontWeight: '600',
    marginTop: 1,
  },
  refreshBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: '#EBF2EE',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#173F35',
  },
  tabContainer: {
    flexDirection: 'row',
    paddingHorizontal: 12,
    paddingVertical: 10,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E7E0D5',
    gap: 8,
    alignItems: 'center',
  },
  tabBtn: {
    flex: 1,
    minHeight: 38,
    paddingVertical: 8,
    paddingHorizontal: 6,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 20,
    backgroundColor: '#F8F5EF',
    borderWidth: 1,
    borderColor: '#E7E0D5',
  },
  tabBtnActiveFlex: {
    flex: 1.4,
  },
  tabBtnActive: {
    backgroundColor: '#173F35',
    borderColor: '#173F35',
  },
  tabText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#74776F',
    textAlign: 'center',
  },
  tabTextActive: {
    color: '#fff',
    fontWeight: '700',
  },
  centerContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 30,
  },
  loadingText: {
    marginTop: 14,
    fontSize: 13,
    color: '#74776F',
  },
  emptyContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 30,
  },
  emptyLogo: {
    width: 90,
    height: 90,
    marginBottom: 8,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: '#252923',
    marginTop: 16,
  },
  emptySubtitle: {
    fontSize: 13,
    color: '#74776F',
    textAlign: 'center',
    marginTop: 6,
    lineHeight: 18,
    maxWidth: 280,
  },
  shopBtn: {
    marginTop: 20,
    backgroundColor: '#173F35',
    paddingHorizontal: 22,
    paddingVertical: 12,
    borderRadius: 8,
  },
  shopBtnText: {
    color: '#fff',
    fontWeight: '700',
    fontSize: 13,
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 40,
  },
  orderCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#E7E0D5',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 6,
  },
  orderCardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingBottom: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#E7E0D5',
    gap: 8,
  },
  orderNumber: {
    fontSize: 15,
    fontWeight: '800',
    color: '#252923',
  },
  orderDate: {
    fontSize: 11,
    color: '#74776F',
    marginTop: 2,
  },
  statusBadge: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 14,
    minHeight: 26,
    justifyContent: 'center',
    alignItems: 'center',
    maxWidth: '54%',
  },
  statusBadgeText: {
    fontSize: 11,
    fontWeight: '700',
    textAlign: 'center',
  },
  pickupTagRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#EBF2EE',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 6,
    marginTop: 10,
  },
  pickupTagText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#173F35',
  },
  progressContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginVertical: 14,
    paddingHorizontal: 6,
  },
  progressStep: {
    alignItems: 'center',
  },
  stepDot: {
    width: 22,
    height: 22,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 4,
  },
  stepLabel: {
    fontSize: 10,
    color: '#74776F',
    fontWeight: '600',
  },
  stepLine: {
    flex: 1,
    height: 2,
    marginBottom: 14,
    marginHorizontal: 4,
  },
  itemsList: {
    backgroundColor: '#F8F5EF',
    borderRadius: 10,
    padding: 12,
    marginVertical: 4,
  },
  itemRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 3,
  },
  itemBullet: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#173F35',
    marginRight: 10,
  },
  itemTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: '#252923',
  },
  itemMeta: {
    fontSize: 11,
    color: '#74776F',
    marginTop: 1,
  },
  itemPrice: {
    fontSize: 13,
    fontWeight: '800',
    color: '#252923',
  },
  itemSkuText: {
    fontSize: 10,
    color: '#74776F',
    fontWeight: '600',
    marginTop: 1,
  },
  orderBreakdownCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 8,
    padding: 10,
    marginTop: 6,
    borderWidth: 1,
    borderColor: '#E7E0D5',
    gap: 4,
  },
  orderSummaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 2,
  },
  orderSummaryLabel: {
    fontSize: 12,
    color: '#74776F',
    fontWeight: '500',
  },
  orderSummaryVal: {
    fontSize: 12,
    fontWeight: '700',
    color: '#252923',
  },
  invItemRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 4,
    borderBottomWidth: 1,
    borderBottomColor: '#E7E0D5',
  },
  invItemTitle: {
    fontSize: 12,
    fontWeight: '700',
    color: '#252923',
  },
  invItemSku: {
    fontSize: 10,
    color: '#74776F',
    marginTop: 1,
  },
  invItemMeta: {
    fontSize: 11,
    color: '#74776F',
    marginTop: 1,
  },
  invItemTotal: {
    fontSize: 12,
    fontWeight: '800',
    color: '#252923',
  },
  cardFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: 10,
    marginTop: 8,
    borderTopWidth: 1,
    borderTopColor: '#E7E0D5',
  },
  trackingLabel: {
    fontSize: 10,
    color: '#74776F',
    textTransform: 'uppercase',
    fontWeight: '600',
  },
  trackingVal: {
    fontSize: 12,
    fontWeight: '700',
    color: '#252923',
  },
  totalLabel: {
    fontSize: 10,
    color: '#74776F',
    textTransform: 'uppercase',
    fontWeight: '600',
  },
  totalValue: {
    fontSize: 17,
    fontWeight: '800',
    color: '#173F35',
  },
  actionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 14,
    gap: 10,
    width: '100%',
  },
  cardActionBtn: {
    flex: 1,
    minWidth: 0,
    height: 40,
    paddingVertical: 9,
    paddingHorizontal: 10,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },
  cardActionBtnText: {
    fontSize: 12,
    fontWeight: '700',
    textAlign: 'center',
  },
  conciergeBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 9,
    borderRadius: 8,
    backgroundColor: '#F8F5EF',
    borderWidth: 1,
    borderColor: '#E7E0D5',
  },
  conciergeBtnText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#252923',
  },
  detailsBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 9,
    borderRadius: 8,
    backgroundColor: '#173F35',
  },
  detailsBtnText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#fff',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    padding: 20,
  },
  invoiceBox: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 18,
    borderWidth: 1,
    borderColor: '#E7E0D5',
  },
  invoiceHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 14,
    borderBottomWidth: 1,
    borderBottomColor: '#E7E0D5',
    paddingBottom: 10,
  },
  invoiceTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: '#252923',
  },
  invoiceSubtitle: {
    fontSize: 12,
    color: '#173F35',
    fontWeight: '700',
    marginTop: 2,
  },
  deedSection: {
    marginBottom: 12,
    backgroundColor: '#F8F5EF',
    padding: 10,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#E7E0D5',
  },
  deedHeading: {
    fontSize: 10,
    fontWeight: '700',
    color: '#74776F',
    textTransform: 'uppercase',
    marginBottom: 3,
  },
  deedValBold: {
    fontSize: 13,
    fontWeight: '700',
    color: '#252923',
  },
  deedVal: {
    fontSize: 11,
    color: '#74776F',
    marginTop: 1,
  },
  invRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 3,
  },
  invLabel: {
    fontSize: 12,
    color: '#74776F',
  },
  invVal: {
    fontSize: 12,
    fontWeight: '700',
    color: '#252923',
  },
  deedTermsBox: {
    backgroundColor: '#EBF2EE',
    borderRadius: 8,
    padding: 10,
    borderWidth: 1,
    borderColor: '#173F35',
    marginBottom: 14,
  },
  deedTermsTitle: {
    fontSize: 11,
    fontWeight: '800',
    color: '#173F35',
    marginBottom: 6,
  },
  deedTermsText: {
    fontSize: 11,
    color: '#173F35',
    lineHeight: 15,
    flex: 1,
  },
  closeInvoiceBtn: {
    backgroundColor: '#173F35',
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 6,
  },
  closeInvoiceText: {
    color: '#FFFFFF',
    fontWeight: '700',
    fontSize: 13,
  },
});
