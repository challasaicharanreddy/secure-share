import cron from "node-cron";
import File from "../models/File.js";
import fs from "fs/promises";

export const startCleanupJob = () => {
    cron.schedule(
      "0 * * * *",
      async () => {
        console.log(
          "Running cleanup job..."
        );
  
        const expiredFiles =
          await File.find({
            expiresAt: {
              $lt: new Date(),
            },
          });
  
        for (const file of expiredFiles) {
          try {
            await fs.unlink(
              file.filePath
            );
          } catch {}
  
          await file.deleteOne();
        }
      }
    );
  };