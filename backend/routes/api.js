import express from 'express';
import { authenticateAdmin } from '../middleware/auth.js';
import upload from '../middleware/upload.js';

// Controller imports
import * as auth from '../controllers/authController.js';
import * as dashboard from '../controllers/dashboardController.js';
import * as orders from '../controllers/orderController.js';
import * as products from '../controllers/productController.js';
import * as inventory from '../controllers/inventoryController.js';
import * as categories from '../controllers/categoryController.js';
import * as customers from '../controllers/customerController.js';
import * as analytics from '../controllers/analyticsController.js';
import * as settings from '../controllers/settingsController.js';
import * as images from '../controllers/imageController.js';

const router = express.Router();

// ==========================================
// Authentication Routes
// ==========================================
router.post('/auth/login', auth.login);
router.post('/auth/logout', auth.logout);
router.get('/auth/me', authenticateAdmin, auth.getMe);
router.patch('/auth/change-password', authenticateAdmin, auth.changePassword);

// ==========================================
// Dashboard Routes
// ==========================================
router.get('/dashboard/summary', authenticateAdmin, dashboard.getSummary);
router.get('/dashboard/recent-orders', authenticateAdmin, dashboard.getRecentOrders);
router.get('/dashboard/low-stock', authenticateAdmin, dashboard.getLowStock);

// ==========================================
// Orders Routes
// ==========================================
router.get('/orders', authenticateAdmin, orders.getOrders);
router.get('/orders/:id', authenticateAdmin, orders.getOrderById);
router.patch('/orders/:id/status', authenticateAdmin, orders.updateOrderStatus);
router.post('/orders/:id/accept', authenticateAdmin, orders.acceptOrder);
router.post('/orders/:id/reject', authenticateAdmin, orders.rejectOrder);
router.post('/orders/:id/cancel', authenticateAdmin, orders.cancelOrder);

// ==========================================
// Products Routes
// ==========================================
router.get('/products', authenticateAdmin, products.getProducts);
router.get('/products/:id', authenticateAdmin, products.getProductById);
router.post('/products', authenticateAdmin, products.createProduct);
router.patch('/products/:id', authenticateAdmin, products.updateProduct);
router.delete('/products/:id', authenticateAdmin, products.deleteProduct);

// ==========================================
// Product Image Upload Routes
// ==========================================
router.post('/products/:productId/images', authenticateAdmin, upload.array('images'), images.uploadProductImages);
router.delete('/products/:productId/images/:imageId', authenticateAdmin, images.deleteProductImage);
router.patch('/products/:productId/images/reorder', authenticateAdmin, images.reorderProductImages);
router.patch('/products/:productId/images/:imageId/primary', authenticateAdmin, images.setPrimaryImage);

// ==========================================
// Inventory Routes
// ==========================================
router.get('/inventory', authenticateAdmin, inventory.getInventory);
router.patch('/inventory/:variantId', authenticateAdmin, inventory.updateVariantStock);
router.post('/inventory/:variantId/adjust', authenticateAdmin, inventory.adjustVariantStock);
router.get('/inventory/logs', authenticateAdmin, inventory.getInventoryLogs);

// ==========================================
// Categories Routes
// ==========================================
router.get('/categories', authenticateAdmin, categories.getCategories);
router.post('/categories', authenticateAdmin, categories.createCategory);
router.patch('/categories/:id', authenticateAdmin, categories.updateCategory);
router.delete('/categories/:id', authenticateAdmin, categories.deleteCategory);

router.post('/subcategories', authenticateAdmin, categories.createSubcategory);
router.patch('/subcategories/:id', authenticateAdmin, categories.updateSubcategory);
router.delete('/subcategories/:id', authenticateAdmin, categories.deleteSubcategory);

// ==========================================
// Customers Routes
// ==========================================
router.get('/customers', authenticateAdmin, customers.getCustomers);
router.get('/customers/:id', authenticateAdmin, customers.getCustomerById);

// ==========================================
// Analytics Routes
// ==========================================
router.get('/analytics/orders', authenticateAdmin, analytics.getOrderAnalytics);
router.get('/analytics/revenue', authenticateAdmin, analytics.getRevenueAnalytics);
router.get('/analytics/products', authenticateAdmin, analytics.getProductAnalytics);
router.get('/analytics/locations', authenticateAdmin, analytics.getLocationAnalytics);

// ==========================================
// Settings Routes
// ==========================================
router.get('/settings/store', authenticateAdmin, settings.getStoreSettings);
router.patch('/settings/store', authenticateAdmin, settings.updateStoreSettings);

export default router;
