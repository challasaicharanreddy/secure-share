import express from "express";
import { protect } from "../middleware/authMiddleware.js";
import upload from "../middleware/uploadMiddleware.js";

import { uploadFile, testEncryption } from "../controllers/fileController.js";

const router = express.Router();

router.post(
  "/upload",
  protect,
  upload.single("file"),
  uploadFile
);

router.post(
    "/test-encrypt",
    protect,
    upload.single("file"),
    testEncryption
  );

export default router;