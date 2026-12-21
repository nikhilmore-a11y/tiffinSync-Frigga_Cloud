import { Router } from 'express';
import healthRoutes from './health.routes.js';
import authRoutes from './auth.routes.js';
import messRoutes from './messes.routes.js';
import subscriptionRoutes from './subscriptions.routes.js';
import vendorRoutes from './vendor.routes.js';
import mealRoutes from './meals.routes.js';
import consumptionRoutes from './consumption.routes.js';
import billingRoutes from './billing.routes.js';

const router = Router();
router.use('/health', healthRoutes);
router.use('/auth', authRoutes);
router.use('/messes', messRoutes);
router.use('/subscriptions', subscriptionRoutes);
router.use('/vendor', vendorRoutes);
router.use('/meals', mealRoutes);
router.use('/consumption', consumptionRoutes);
router.use('/billing', billingRoutes);

export default router;
