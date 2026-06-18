import express from "express";
import { protect } from "../middleware/authMiddleware.js";
import upload from "../middleware/uploadMiddleware.js";

import { uploadFile , generateShareLink, downloadFile, getMyFiles, deleteFile,
     revokeShareLink, getStats, } from "../controllers/fileController.js";

const router = express.Router();

router.post(
  "/upload",
  protect,
  upload.single("file"),
  uploadFile
);

router.post(
    "/:id/share",
    protect,
    generateShareLink
  );

  router.get(
    "/download/:token",
    downloadFile
  );

  router.get(
    "/my-files",
    protect,
    getMyFiles
  );

  router.delete(
    "/:id",
    protect,
    deleteFile
  );

  router.patch(
    "/:id/revoke",
    protect,
    revokeShareLink
  );

  router.get(
    "/stats",
    protect,
    getStats
  );
export default router;