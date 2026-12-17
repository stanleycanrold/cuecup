export async function publish(form: FormData, key: string): Promise<number> {
  form.delete("code");
  const response = await fetch("/api/publish", {
    method: "POST", body: form, headers: key ? { "x-publish-key": key } : {},
  });
  const result = await response.json().catch(() => null);
  if (!response.ok || !Number.isInteger(result?.id)) throw Error(result?.error || "Upload failed. Please retry.");
  return result.id;
}
