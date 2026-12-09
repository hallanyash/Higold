const maxBodyBytes = 16 * 1024;

export async function readJsonRequest(request) {
  if (request.headers.get("content-type")?.split(";")[0].trim().toLowerCase() !== "application/json") {
    return { status: 415, error: "Unsupported request format." };
  }

  const tooLarge = { status: 413, error: "Request is too large." };
  if (Number(request.headers.get("content-length")) > maxBodyBytes) return tooLarge;

  const reader = request.body?.getReader();
  const chunks = [];
  let bytes = 0;

  try {
    while (reader) {
      const { done, value } = await reader.read();
      if (done) break;
      bytes += value.byteLength;
      if (bytes > maxBodyBytes) {
        void reader.cancel().catch(() => {});
        return tooLarge;
      }
      chunks.push(value);
    }
    return { payload: JSON.parse(Buffer.concat(chunks).toString("utf8")) };
  } catch {
    return { status: 400, error: "Invalid request." };
  } finally {
    reader?.releaseLock();
  }
}
