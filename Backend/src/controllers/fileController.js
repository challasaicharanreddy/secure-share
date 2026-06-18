import File from "../models/File.js";
import path from "path";
import fs from "fs/promises";
import crypto from "crypto";
import { encryptFile } from "../utils/encryption.js";
import { decryptFile } from "../utils/encryption.js";

export const uploadFile = async (req, res) => {
    try {
      if (!req.file) {
        return res.status(400).json({
          message: "No file uploaded",
        });
      }
  
      const uploadedPath = req.file.path;
  
      const encryptedFileName =
        `${Date.now()}.enc`;
  
      const encryptedPath = path.join(
        "encrypted",
        encryptedFileName
      );
  
      await encryptFile(
        uploadedPath,
        encryptedPath
      );
  
      await fs.unlink(uploadedPath);
  
      const file = await File.create({
        originalName: req.file.originalname,
  
        encryptedFileName,
  
        filePath: encryptedPath,
  
        fileSize: req.file.size,
  
        mimeType: req.file.mimetype,
  
        uploadedBy: req.user._id,
      });
  
      res.status(201).json({
        message: "File uploaded and encrypted successfully",
        file,
      });
  
    } catch (error) {
      res.status(500).json({
        message: error.message,
      });
    }
  };

  export const generateShareLink = async (req, res) => {
    try {
      const { id } = req.params;
  
      const {
        expiresInHours = 24,
        downloadLimit = 1,
      } = req.body;
  
      const file = await File.findById(id);
      if (
        file.uploadedBy.toString() !==
        req.user._id.toString()
      ) {
        return res.status(403).json({
          message: "Not authorized",
        });
      }
  
      if (!file) {
        return res.status(404).json({
          message: "File not found",
        });
      }
  
      const shareToken = crypto
        .randomBytes(32)
        .toString("hex");
  
      file.shareToken = shareToken;
  
      file.expiresAt = new Date(
        Date.now() +
        expiresInHours * 60 * 60 * 1000
      );
  
      file.downloadLimit = downloadLimit;
  
      await file.save();
  
      res.json({
        message: "Share link generated",
        shareLink:
          `http://localhost:5173/download/${shareToken}`,
      });
  
    } catch (error) {
      res.status(500).json({
        message: error.message,
      });
    }
  };

  export const downloadFile = async (req, res) => {
    try {
      const { token } = req.params;
  
      const file = await File.findOne({
        shareToken: token,
      });
  
      if (!file) {
        return res.status(404).json({
          message: "Invalid share link",
        });
      }
  
      if (file.isRevoked) {
        return res.status(403).json({
          message: "Link has been revoked",
        });
      }
  
      if (
        file.expiresAt &&
        file.expiresAt < new Date()
      ) {
        return res.status(403).json({
          message: "Link has expired",
        });
      }
  
      if (
        file.downloadCount >=
        file.downloadLimit
      ) {
        return res.status(403).json({
          message: "Download limit reached",
        });
      }
  
      // Continue here...
      const encryptedPath = file.filePath;

      const decryptedFileName =
        `download-${Date.now()}-${file.originalName}`;
      
      const outputPath = path.join(
        "uploads",
        decryptedFileName
      );
      
      await decryptFile(
        encryptedPath,
        outputPath
      );
      
      file.downloadCount += 1;
      
      await file.save();
      
      res.download(
        outputPath,
        file.originalName,
        async (err) => {
          try {
            await fs.unlink(outputPath);
          } catch (error) {
            console.error(
              "Failed to delete temp file:",
              error.message
            );
          }
        }
      );
    } catch (error) {
      res.status(500).json({
        message: error.message,
      });
    }
  };

  export const getMyFiles = async (req, res) => {
    try {
      const files = await File.find({
        uploadedBy: req.user._id,
      }).sort({ createdAt: -1 });
  
      res.json(files);
    } catch (error) {
      res.status(500).json({
        message: error.message,
      });
    }
  };

  export const deleteFile = async (req, res) => {
    try {
      const file = await File.findById(
        req.params.id
      );
  
      if (!file) {
        return res.status(404).json({
          message: "File not found",
        });
      }
  
      if (
        file.uploadedBy.toString() !==
        req.user._id.toString()
      ) {
        return res.status(403).json({
          message: "Not authorized",
        });
      }
  
      try {
        await fs.unlink(file.filePath);
      } catch {}
  
      await file.deleteOne();
  
      res.json({
        message: "File deleted successfully",
      });
  
    } catch (error) {
      res.status(500).json({
        message: error.message,
      });
    }
  };

  export const revokeShareLink = async (req, res) => {
    try {
      const file = await File.findById(
        req.params.id
      );
  
      if (!file) {
        return res.status(404).json({
          message: "File not found",
        });
      }
  
      if (
        file.uploadedBy.toString() !==
        req.user._id.toString()
      ) {
        return res.status(403).json({
          message: "Not authorized",
        });
      }
  
      file.isRevoked = true;
  
      await file.save();
  
      res.json({
        message: "Share link revoked",
      });
  
    } catch (error) {
      res.status(500).json({
        message: error.message,
      });
    }
  };

  export const getStats = async (req, res) => {
    try {
      const files = await File.find({
        uploadedBy: req.user._id,
      });
  
      const totalFiles = files.length;
  
      const totalDownloads = files.reduce(
        (sum, file) =>
          sum + file.downloadCount,
        0
      );
  
      const activeLinks = files.filter(
        (file) =>
          file.shareToken &&
          !file.isRevoked
      ).length;
  
      res.json({
        totalFiles,
        totalDownloads,
        activeLinks,
      });
  
    } catch (error) {
      res.status(500).json({
        message: error.message,
      });
    }
  };
// export const testEncryption = async (req, res) => {
//   try {
//     if (!req.file) {
//       return res.status(400).json({
//         message: "No file uploaded",
//       });
//     }

//     const encryptedFileName = `${Date.now()}.enc`;

//     const outputPath = path.join(
//       "encrypted",
//       encryptedFileName
//     );

//     await encryptFile(
//       req.file.path,
//       outputPath
//     );

//     res.status(200).json({
//       message: "File encrypted successfully",
//       encryptedFileName,
//     });
//   } catch (error) {
//     console.error(error);

//     res.status(500).json({
//       message: error.message,
//     });
//   }
// };

// export const testDecryption = async (req, res) => {
//     try {
//       const encryptedFile = req.params.filename;
  
//       const inputPath = path.join(
//         "encrypted",
//         encryptedFile
//       );
  
//       const outputFileName = `decrypted-${Date.now()}.pdf`;
  
//       const outputPath = path.join(
//         "uploads",
//         outputFileName
//       );
  
//       await decryptFile(
//         inputPath,
//         outputPath
//       );
  
//       res.json({
//         message: "File decrypted successfully",
//         outputFileName,
//       });
//     } catch (error) {
//       res.status(500).json({
//         message: error.message,
//       });
//     }
//   };