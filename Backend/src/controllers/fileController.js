import File from "../models/File.js";
import path from "path";
import { encryptFile } from "../utils/encryption.js";

export const uploadFile = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        message: "No file uploaded",
      });
    }

    const file = await File.create({
      originalName: req.file.originalname,
      filename: req.file.filename,
      filePath: req.file.path,
      fileSize: req.file.size,
      mimeType: req.file.mimetype,
      uploadedBy: req.user._id,
    });

    res.status(201).json({
      message: "File uploaded successfully",
      file,
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

export const testEncryption = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        message: "No file uploaded",
      });
    }

    const encryptedFileName = `${Date.now()}.enc`;

    const outputPath = path.join(
      "encrypted",
      encryptedFileName
    );

    await encryptFile(
      req.file.path,
      outputPath
    );

    res.status(200).json({
      message: "File encrypted successfully",
      encryptedFileName,
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      message: error.message,
    });
  }
};