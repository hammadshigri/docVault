import { Router } from 'express';
import {
  uploadDocument,
  getDocuments,
  getDocument,
  updateDocument,
  deleteDocument,
} from '../controllers/document.controller';
import { authenticate } from '../middleware/auth';
import { upload } from '../config/multer';

const router = Router();

router.use(authenticate);

router.post('/upload', upload.single('file'), uploadDocument);

router.get('/', getDocuments);

router.get('/:id', getDocument);

router.put('/:id', updateDocument);

router.delete('/:id', deleteDocument);

export default router;
