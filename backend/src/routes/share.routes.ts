import { Router } from 'express';
import { authenticate } from '../middleware/auth';
import {
  createShareLink,
  getShareLinks,
  accessSharedDocument,
  deleteShareLink,
} from '../controllers/share.controller';

const router = Router();

router.get('/access/:token', accessSharedDocument);

router.use(authenticate);

router.post('/', createShareLink);

router.get('/document/:documentId', getShareLinks);

router.delete('/:linkId', deleteShareLink);

export default router;
