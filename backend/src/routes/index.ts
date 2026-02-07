import { Router } from 'express';
import authRoutes from './auth.routes';
import documentRoutes from './document.routes';
import categoryRoutes from './category.routes';
import notificationRoutes from './notification.routes';
import shareRoutes from './share.routes';
import versionRoutes from './version.routes';

const router = Router();

router.get('/health', (_req, res) => {
  res.json({
    success: true,
    data: {
      status: 'healthy',
      timestamp: new Date().toISOString(),
    },
  });
});

router.use('/auth', authRoutes);

router.use('/documents', documentRoutes);

router.use('/categories', categoryRoutes);

router.use('/notifications', notificationRoutes);

router.use('/share', shareRoutes);

router.use('/versions', versionRoutes);

export default router;
