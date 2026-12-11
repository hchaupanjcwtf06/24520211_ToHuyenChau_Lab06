export async function inspectionResult<T extends Record<string, unknown>>(inspect: () => Promise<T>) {
  try {
    const data = await inspect();
    return { content: [{ type: 'text' as const, text: JSON.stringify(data) }], structuredContent: data };
  } catch {
    return { isError: true, content: [{ type: 'text' as const,
      text: 'Inspection failed: requested data is unavailable or outside the permitted boundary. Correct the arguments and retry.' }] };
  }
}
