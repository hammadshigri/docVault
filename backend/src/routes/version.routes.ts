import { Router } from 'express';
import { authenticate } from '../middleware/auth';
import { upload } from '../config/multer';
import {
  uploadNewVersion,
  getVersions,
  getVersionFile,
  restoreVersion,
} from '../controllers/version.controller';

const router = Router();

router.use(authenticate);

router.post('/:documentId/upload', upload.single('file'), uploadNewVersion);

router.get('/:documentId', getVersions);

router.get('/:documentId/:version', getVersionFile);

router.post('/:documentId/restore/:version', restoreVersion);

export default router;
