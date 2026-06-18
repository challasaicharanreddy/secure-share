import crypto from "crypto";
import fs from "fs";

export const encryptFile = (inputPath, outputPath) => {
    return new Promise((resolve, reject) => {
      const iv = crypto.randomBytes(16);
  
      const cipher = crypto.createCipheriv(
        "aes-256-cbc",
        Buffer.from(process.env.AES_SECRET),
        iv
      );
  
      const input = fs.createReadStream(inputPath);
      const output = fs.createWriteStream(outputPath);
  
      output.write(iv);
  
      input
        .pipe(cipher)
        .pipe(output);
  
      output.on("finish", resolve);
      output.on("error", reject);
    });
  };