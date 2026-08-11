import multer, { StorageEngine, Multer } from "multer";
import { Request } from "express";
import path from "path";
import fs from "fs";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

// __dirname = backend/src/middlewares  →  ../../../uploads = project root uploads/
const PROJECT_UPLOADS = path.resolve(__dirname, "../../../uploads");

const storage: StorageEngine = multer.diskStorage({
  destination: (
    req: Request,
    file: Express.Multer.File,
    cb: (error: Error | null, destination: string) => void
  ) => {
    // Pick subfolder based on field name
    const sub = file.fieldname === "resume" ? "resumes" : "profile-pictures";
    const dir = path.join(PROJECT_UPLOADS, sub);
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
    cb(null, dir);
  },
  filename: (
    _req: Request,
    file: Express.Multer.File,
    cb: (error: Error | null, filename: string) => void
  ) => {
    // Keep original name — controller will rename after auth check
    cb(null, file.originalname);
  },
});

export const upload: Multer = multer({ storage });

