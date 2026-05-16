// Thin client for the Python AI comparison backend.
// The contract is intentionally loose: we send all files as multipart/form-data
// under the `files` field and accept whatever JSON the backend returns.

const COMPARE_ENDPOINT = import.meta.env.VITE_COMPARE_ENDPOINT || '/api/compare';

export async function compareFiles(files, { note, provider } = {}) {
  const form = new FormData();
  for (const file of files) {
    form.append('files', file, file.name);
  }
  if (note) form.append('note', note);
  if (provider) form.append('provider', provider);

  let response;
  try {
    response = await fetch(COMPARE_ENDPOINT, { method: 'POST', body: form });
  } catch (networkError) {
    throw new Error(
      `Could not reach the comparison backend (${COMPARE_ENDPOINT}). Is the Python server running? ${networkError.message}`
    );
  }

  const contentType = response.headers.get('content-type') || '';
  const payload = contentType.includes('application/json')
    ? await response.json().catch(() => null)
    : await response.text();

  if (!response.ok) {
    const detail =
      payload && typeof payload === 'object'
        ? payload.detail || payload.error || JSON.stringify(payload)
        : String(payload || '').slice(0, 500);
    throw new Error(`Backend returned ${response.status}: ${detail || 'Unknown error'}`);
  }

  return payload;
}
