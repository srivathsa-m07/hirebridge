import { Router, Request, Response, NextFunction } from 'express';
import multer from 'multer';
import { uploadResume } from '../controllers/user.controller';
import { protect } from '../middleware/auth.middleware';
import { AppError } from '../utils/appError';
import { getConfig } from '../config/env';

const router = Router();

const storage = multer.memoryStorage();

/**
 * Factory function to create upload middleware with deferred config loading.
 * This ensures getConfig() is only called when the middleware is used, not at module import time.
 */
function getUploadMiddleware() {
  const upload = multer({
    storage,
    limits: { fileSize: getConfig().maxResumeBytes, files: 1 },
    fileFilter: (_req, file, cb) => {
      if (file.mimetype === 'application/pdf') {
        cb(null, true);
      } else {
        cb(new AppError('Only PDF resumes are allowed', 400));
      }
    },
  });
  return upload;
}

const handleUpload = (req: Request, res: Response, next: NextFunction) => {
  const upload = getUploadMiddleware();
  upload.single('resume')(req, res, (err: unknown) => {
    if (err instanceof multer.MulterError || err instanceof AppError) {
      return next(err);
    }
    if (err) {
      return next(err instanceof Error ? err : new AppError('Resume upload failed', 400));
    }
    next();
  });
};

router.post('/upload-resume', protect, handleUpload, uploadResume);

export default router;
