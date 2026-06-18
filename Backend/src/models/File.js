import mongoose from "mongoose";

const fileSchema = new mongoose.Schema(
    {
      originalName: {
        type: String,
        required: true,
      },
  
      encryptedFileName: {
        type: String,
        required: true,
      },
  
      filePath: {
        type: String,
        required: true,
      },
  
      fileSize: {
        type: Number,
        required: true,
      },
  
      mimeType: {
        type: String,
        required: true,
      },
  
      uploadedBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true,
      },
  
      shareToken: {
        type: String,
        default: null,
      },
  
      expiresAt: {
        type: Date,
        default: null,
      },
  
      downloadLimit: {
        type: Number,
        default: 1,
      },
  
      downloadCount: {
        type: Number,
        default: 0,
      },
  
      isRevoked: {
        type: Boolean,
        default: false,
      },
    },
    {
      timestamps: true,
    }
  );

export default mongoose.model("File", fileSchema);