import { del, get, put } from "@vercel/blob";
import { getStorage } from "firebase-admin/storage";
import { adminAuth } from "@/lib/auth/firebase-admin";
import { QuestError } from "./policy";

// Where printing files live. Picked once from the environment:
//  1. Storage emulator running (tests)          → Firebase Storage
//  2. Vercel Blob connected (production)        → Vercel Blob, private files. Newer stores sign in
//     with BLOB_STORE_ID + the deployment's OIDC token; older ones with BLOB_READ_WRITE_TOKEN.
//     @vercel/blob picks whichever is present.
//  3. FIREBASE_STORAGE_BUCKET set (Blaze plan)  → Firebase Storage
//  4. none of the above                         → uploads switched off with a friendly message
type Backend = "firebase" | "blob" | null;

function backend(): Backend {
  if (process.env.FIREBASE_STORAGE_EMULATOR_HOST && process.env.FIREBASE_STORAGE_BUCKET) return "firebase";
  if (process.env.BLOB_READ_WRITE_TOKEN || process.env.BLOB_STORE_ID) return "blob";
  if (process.env.FIREBASE_STORAGE_BUCKET) return "firebase";
  return null;
}

const bucket = () => getStorage(adminAuth.app).bucket(process.env.FIREBASE_STORAGE_BUCKET!);

export const PRINTING_UNAVAILABLE = "Printing uploads aren't available right now. Choose another category, or ask the QuestGo team to turn on file storage.";

export const printFiles = {
  enabled: () => backend() !== null,

  async save(path: string, bytes: Uint8Array, contentType: string) {
    const kind = backend();
    if (!kind) throw new QuestError(PRINTING_UNAVAILABLE, 503);
    try {
      if (kind === "blob") {
        await put(path, Buffer.from(bytes), { access: "private", contentType, addRandomSuffix: false, cacheControlMaxAge: 60 });
      } else {
        await bucket().file(path).save(Buffer.from(bytes), { resumable: false, metadata: { contentType, cacheControl: "private, no-store" } });
      }
    } catch (error) {
      console.error("Printing file upload failed", error);
      throw new QuestError("We couldn't upload your file. Please try again in a moment.", 503);
    }
  },

  async read(path: string): Promise<ReadableStream<Uint8Array> | Uint8Array> {
    const kind = backend();
    if (!kind) throw new QuestError(PRINTING_UNAVAILABLE, 503);
    if (kind === "blob") {
      const result = await get(path, { access: "private", useCache: false }).catch(() => null);
      if (!result || result.statusCode !== 200) throw new QuestError("This printing file could not be found.", 404);
      return result.stream;
    }
    const [buffer] = await bucket().file(path).download();
    return new Uint8Array(buffer);
  },

  async remove(path: string) {
    const kind = backend();
    if (kind === "blob") await del(path);
    else if (kind === "firebase") await bucket().file(path).delete({ ignoreNotFound: true });
  },
};
