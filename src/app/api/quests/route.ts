import { apiError, limiter, quests, readBody, requireApprovedId, verifiedActor } from "@/lib/quests/api";
import { randomUUID } from "node:crypto";
import { QuestError, validateQuest } from "@/lib/quests/policy";
import { MAX_PRINT_FILE_BYTES, validatePrintFile } from "@/lib/quests/files";
import { PRINTING_UNAVAILABLE, printFiles } from "@/lib/quests/storage";

export async function POST(request: Request) {
  try {
    const actor = await verifiedActor(request);
    // Posting a quest needs an admin-approved CIT-U ID (checked before any file is read).
    await requireApprovedId(actor.uid, "post");
    await limiter.hit(actor.uid, "create-quest", 10, 60 * 60 * 1000);
    if (!request.headers.get("content-type")?.startsWith("multipart/form-data")) {
      const id = await quests.create(actor.uid, actor.name, await readBody(request));
      return Response.json({ id }, { status: 201 });
    }
    // Say so before the user's file is read, not after a 3 MB upload.
    if (!printFiles.enabled()) throw new QuestError(PRINTING_UNAVAILABLE, 503);
    const reader = request.body?.getReader();
    if (!reader) throw new QuestError("Missing request body.");
    const chunks: Uint8Array[] = [];
    let size = 0;
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      size += value.length;
      if (size > MAX_PRINT_FILE_BYTES + 32000) { await reader.cancel(); throw new QuestError("File is too large. Maximum 3 MB.", 413); }
      chunks.push(value);
    }
    let form: FormData;
    try { form = await new Response(Buffer.concat(chunks), { headers: { "Content-Type": request.headers.get("content-type")! } }).formData(); }
    catch { throw new QuestError("Invalid upload."); }
    let input: unknown;
    try { input = JSON.parse(String(form.get("quest"))); } catch { throw new QuestError("Invalid quest details."); }
    const file = form.get("file");
    if (!(file instanceof File)) throw new QuestError("Attach a printing file.");
    const data = validateQuest(input, true);
    if (data.category !== "Printing") throw new QuestError("Attachments are currently supported for Printing quests only.");
    const bytes = new Uint8Array(await file.arrayBuffer());
    let metadata;
    try { metadata = validatePrintFile(file.name, file.type, bytes); }
    catch (error) { throw new QuestError(error instanceof Error ? error.message : "Invalid printing file."); }
    const path = `questAttachments/${actor.uid}/${randomUUID()}`;
    await printFiles.save(path, bytes, metadata.contentType);
    let id;
    try { id = await quests.create(actor.uid, actor.name, input, { ...metadata, path }); }
    catch (error) {
      await printFiles.remove(path).catch(() => console.error("Failed to clean up an unused quest attachment", path));
      throw error;
    }
    return Response.json({ id }, { status: 201 });
  } catch (error) { return apiError(error); }
}