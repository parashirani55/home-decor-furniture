import { Router } from 'express';
import {
  authenticateToken,
  optionalAuth,
  requireRole,
  requirePermission,
} from '../middleware/auth.js';

import * as authCtrl from '../controllers/auth.controller.js';
import * as membersCtrl from '../controllers/members.controller.js';
import * as rolesCtrl from '../controllers/roles.controller.js';
import * as productsCtrl from '../controllers/products.controller.js';
import * as categoriesCtrl from '../controllers/categories.controller.js';
import * as cartCtrl from '../controllers/cart.controller.js';
import * as checkoutCtrl from '../controllers/checkout.controller.js';
import * as ordersCtrl from '../controllers/orders.controller.js';
import * as quotationsCtrl from '../controllers/quotations.controller.js';
import * as inventoryCtrl from '../controllers/inventory.controller.js';
import * as deliveryCtrl from '../controllers/delivery.controller.js';
import * as warrantyCtrl from '../controllers/warranty.controller.js';
import * as reviewsCtrl from '../controllers/reviews.controller.js';
import * as couponsCtrl from '../controllers/coupons.controller.js';
import * as cmsCtrl from '../controllers/cms.controller.js';
import * as reportsCtrl from '../controllers/reports.controller.js';
import * as settingsCtrl from '../controllers/settings.controller.js';
import * as uploadCtrl from '../controllers/upload.controller.js';

export const apiRouter = Router();

// --- MEDIA / FILE UPLOAD ---
apiRouter.post('/upload', authenticateToken, uploadCtrl.uploadImage);

// --- AUTH & PROFILE ---
apiRouter.post('/auth/register', authCtrl.register);
apiRouter.post('/auth/login', authCtrl.login);
apiRouter.post('/auth/forgot-password', authCtrl.forgotPassword);
apiRouter.post('/auth/reset-password', authCtrl.resetPassword);
apiRouter.put('/auth/change-password', authenticateToken, authCtrl.changePassword);
apiRouter.get('/auth/me', authenticateToken, authCtrl.me);
apiRouter.put('/auth/profile', authenticateToken, authCtrl.updateProfile);
apiRouter.post('/auth/avatar', authenticateToken, authCtrl.uploadAvatar);
apiRouter.post('/auth/address', authenticateToken, authCtrl.addAddress);

// --- MEMBERS (Internal Staff Management) & CUSTOMERS ---
apiRouter.get('/members', authenticateToken, requirePermission('members:view'), membersCtrl.listMembers);
apiRouter.post('/members', authenticateToken, requireRole('SUPER_ADMIN'), membersCtrl.createMember);
apiRouter.put('/members/:id', authenticateToken, requireRole('SUPER_ADMIN'), membersCtrl.updateMember);
apiRouter.delete('/members/:id', authenticateToken, requireRole('SUPER_ADMIN'), membersCtrl.deleteMember);
apiRouter.patch('/members/:id/status', authenticateToken, requireRole('SUPER_ADMIN'), membersCtrl.toggleMemberStatus);
apiRouter.get('/users/customers', authenticateToken, membersCtrl.listCustomers);
apiRouter.post('/users/customers', authenticateToken, membersCtrl.createCustomer);
apiRouter.put('/users/customers/:id', authenticateToken, membersCtrl.updateCustomer);
apiRouter.delete('/users/customers/:id', authenticateToken, membersCtrl.deleteCustomer);

// --- ROLES & PERMISSIONS ---
apiRouter.get('/roles', authenticateToken, rolesCtrl.listRoles);
apiRouter.get('/permissions', authenticateToken, rolesCtrl.listPermissions);
apiRouter.put('/roles/:id/permissions', authenticateToken, requireRole('SUPER_ADMIN'), rolesCtrl.updateRolePermissions);

// --- PRODUCTS ---
apiRouter.get('/products', productsCtrl.listProducts);
apiRouter.get('/products/:identifier', productsCtrl.getProductByIdOrSlug);
apiRouter.post('/products', authenticateToken, requirePermission('products:create'), productsCtrl.createProduct);
apiRouter.put('/products/:id', authenticateToken, requirePermission('products:edit'), productsCtrl.updateProduct);
apiRouter.delete('/products/:id', authenticateToken, requirePermission('products:delete'), productsCtrl.deleteProduct);

// --- CATEGORIES ---
apiRouter.get('/categories', categoriesCtrl.listCategories);
apiRouter.post('/categories', authenticateToken, requirePermission('categories:manage'), categoriesCtrl.createCategory);
apiRouter.put('/categories/:id', authenticateToken, requirePermission('categories:manage'), categoriesCtrl.updateCategory);
apiRouter.delete('/categories/:id', authenticateToken, requirePermission('categories:manage'), categoriesCtrl.deleteCategory);

// --- SHOPPING CART ---
apiRouter.get('/cart', optionalAuth, cartCtrl.getCart);
apiRouter.post('/cart', optionalAuth, cartCtrl.addToCart);
apiRouter.put('/cart/:itemId', optionalAuth, cartCtrl.updateCartItem);
apiRouter.delete('/cart/:itemId', optionalAuth, cartCtrl.removeCartItem);

// --- CHECKOUT & PAYMENTS ---
apiRouter.get('/checkout/payment-config', checkoutCtrl.getPaymentConfig);
apiRouter.post('/checkout/calculate', optionalAuth, checkoutCtrl.calculateCheckout);
apiRouter.post('/checkout/place-order', optionalAuth, checkoutCtrl.placeOrder);
apiRouter.post('/checkout/create-razorpay-order', optionalAuth, checkoutCtrl.createRazorpayOrder);
apiRouter.post('/checkout/verify-payment', optionalAuth, checkoutCtrl.verifyPaymentAndPlaceOrder);
apiRouter.post('/checkout/webhook', checkoutCtrl.handleRazorpayWebhook);

// --- ORDERS ---
apiRouter.get('/orders', authenticateToken, ordersCtrl.listOrders);
apiRouter.get('/orders/:id/invoice', authenticateToken, ordersCtrl.getOrderInvoice);
apiRouter.get('/orders/:id', authenticateToken, ordersCtrl.getOrderById);
apiRouter.patch('/orders/:id/status', authenticateToken, requirePermission('orders:edit'), ordersCtrl.updateOrderStatus);
apiRouter.patch('/orders/:id/tracking', authenticateToken, requirePermission('orders:edit'), ordersCtrl.updateOrderTracking);
apiRouter.delete('/orders/:id', authenticateToken, requirePermission('orders:edit'), ordersCtrl.deleteOrder);

// --- CUSTOM FURNITURE QUOTATIONS ---
apiRouter.post('/quotations', optionalAuth, quotationsCtrl.submitQuotation);
apiRouter.get('/quotations', authenticateToken, quotationsCtrl.listQuotations);
apiRouter.get('/quotations/:id', authenticateToken, quotationsCtrl.getQuotationById);
apiRouter.put('/quotations/:id', authenticateToken, requirePermission('quotations:manage'), quotationsCtrl.updateQuotation);
apiRouter.post('/quotations/:id/respond', optionalAuth, quotationsCtrl.customerRespond);
apiRouter.post('/quotations/:id/convert-to-order', authenticateToken, requirePermission('quotations:manage'), quotationsCtrl.convertToOrder);
apiRouter.delete('/quotations/:id', authenticateToken, requirePermission('quotations:manage'), quotationsCtrl.deleteQuotation);

// --- INVENTORY & WAREHOUSES ---
apiRouter.get('/inventory', authenticateToken, requirePermission('inventory:view'), inventoryCtrl.listInventory);
apiRouter.post('/inventory/adjust', authenticateToken, requirePermission('inventory:adjust'), inventoryCtrl.adjustStock);
apiRouter.get('/inventory/movements', authenticateToken, requirePermission('inventory:view'), inventoryCtrl.listStockMovements);
apiRouter.get('/inventory/warehouses', authenticateToken, inventoryCtrl.listWarehouses);

// --- DELIVERY LOGISTICS ---
apiRouter.get('/delivery', authenticateToken, requirePermission('delivery:manage'), deliveryCtrl.listDeliveries);
apiRouter.put('/delivery/:id', authenticateToken, requirePermission('delivery:manage'), deliveryCtrl.updateDelivery);

// --- WARRANTY & SERVICE ---
apiRouter.post('/warranty', authenticateToken, warrantyCtrl.submitWarrantyTicket);
apiRouter.get('/warranty', authenticateToken, warrantyCtrl.listWarrantyTickets);
apiRouter.put('/warranty/:id', authenticateToken, requirePermission('warranty:manage'), warrantyCtrl.updateWarrantyTicket);

// --- REVIEWS ---
apiRouter.get('/reviews', reviewsCtrl.listReviews);
apiRouter.post('/reviews', authenticateToken, reviewsCtrl.submitReview);

// --- COUPONS ---
apiRouter.post('/coupons/validate', couponsCtrl.validateCoupon);
apiRouter.get('/coupons', authenticateToken, requirePermission('coupons:manage'), couponsCtrl.listCoupons);
apiRouter.post('/coupons', authenticateToken, requirePermission('coupons:manage'), couponsCtrl.createCoupon);

// --- CMS & BANNERS ---
apiRouter.get('/cms/banners', cmsCtrl.listBanners);
apiRouter.post('/cms/banners', authenticateToken, requirePermission('cms:manage'), cmsCtrl.createBanner);

// --- REPORTS & ANALYTICS ---
apiRouter.get('/reports/dashboard', authenticateToken, requirePermission('reports:view'), reportsCtrl.getDashboardStats);

// --- STORE SETTINGS ---
apiRouter.get('/settings', settingsCtrl.listSettings);
apiRouter.put('/settings', authenticateToken, requirePermission('settings:manage'), settingsCtrl.updateSettings);
