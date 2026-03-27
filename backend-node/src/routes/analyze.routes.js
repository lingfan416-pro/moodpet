import { Router } from 'express';
import { asyncHandler } from '../utils/async-handler.js';
import { upload } from '../middlewares/upload.middleware.js';
import { analyzeVideo } from '../controllers/analyze.controller.js';

const router = Router();

router.post('/analyze', upload.single('video'), asyncHandler(analyzeVideo));

export default router;
