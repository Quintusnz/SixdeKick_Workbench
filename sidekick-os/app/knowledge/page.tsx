"use client";

import { FormEvent, useState } from "react";
import { UploadCloud } from "lucide-react";

export default function KnowledgePage() {
  const [name, setName] = useState("Q4 Market Brief.pdf");
  const [content, setContent] = useState("Key findings about the target market...");
  const [status, setStatus] = useState<string | null>(null);

  const handleUpload = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setStatus("Uploading.");
    try {
      const response = await fetch("/api/uploads", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ name, content }),
      });
      if (!response.ok) {
        throw new Error("Upload failed");
      }
      const data = await response.json();
      setStatus(`Document stored with ID ${data.documentId}`);
    } catch (error) {
      console.error(error);
      setStatus("Upload failed, please try again.");
    }
  };

  return (
    <div className="space-y-6">
      <header className="space-y-1">
        <h1 className="text-2xl font-semibold text-white">Knowledge Vault</h1>
        <p className="text-sm text-zinc-400">
          Upload reference material and style guides. MemoryGraph links documents, sections, and chunks for reuse during drafting.
        </p>
      </header>
      <form onSubmit={handleUpload} className="space-y-4 rounded-2xl border border-white/10 bg-[#12172a] p-6 shadow-xl">
        <div className="space-y-2">
          <label className="text-xs uppercase tracking-widest text-zinc-500">Document Name</label>
          <input
            value={name}
            onChange={(event) => setName(event.target.value)}
            className="w-full rounded-lg border border-white/10 bg-[#0f111a] p-3 text-sm text-zinc-200 shadow-inner focus:border-[#EF233C] focus:outline-none"
          />
        </div>
        <div className="space-y-2">
          <label className="text-xs uppercase tracking-widest text-zinc-500">Contents</label>
          <textarea
            value={content}
            onChange={(event) => setContent(event.target.value)}
            className="h-40 w-full rounded-lg border border-white/10 bg-[#0f111a] p-3 text-sm text-zinc-200 shadow-inner focus:border-[#EF233C] focus:outline-none"
          />
        </div>
        <button
          type="submit"
          className="inline-flex items-center gap-2 rounded-full bg-[#EF233C] px-4 py-2 text-sm font-semibold text-white transition hover:bg-[#d90429]"
        >
          <UploadCloud className="h-4 w-4" /> Upload to MemoryGraph
        </button>
        {status && <p className="text-xs text-zinc-400">{status}</p>}
      </form>
    </div>
  );
}
