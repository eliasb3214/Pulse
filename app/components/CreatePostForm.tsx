"use client";

import { useState, FormEvent } from "react";
import { useRouter } from "next/navigation";

type CreatePostFormProps = {
  customerId: string;
  onSuccess?: () => void;
};

/**
 * Form to create a new post (picture + description). Reusable on any page.
 */
export default function CreatePostForm({
  customerId,
  onSuccess,
}: CreatePostFormProps) {
  const router = useRouter();
  const [description, setDescription] = useState("");
  const [title, setTitle] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);
    if (!description.trim()) {
      setError("Description is required");
      return;
    }

    setLoading(true);
    try {
      const formData = new FormData();
      formData.append("customerId", customerId);
      formData.append("description", description.trim());
      if (title.trim()) formData.append("title", title.trim());
      if (file) formData.append("image", file);

      const res = await fetch("/api/posts", {
        method: "POST",
        body: formData,
      });

      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error || "Failed to create post");
      }

      onSuccess?.();
      router.refresh();
      setDescription("");
      setTitle("");
      setFile(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to create post");
    } finally {
      setLoading(false);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      style={{
        padding: 16,
        border: "1px solid #ccc",
        borderRadius: 8,
        marginBottom: 16,
        maxWidth: 400,
      }}
    >
      <div style={{ marginBottom: 12 }}>
        <label
          htmlFor="post-title"
          style={{ display: "block", marginBottom: 4, fontWeight: 500 }}
        >
          Title (optional)
        </label>
        <input
          id="post-title"
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="e.g. My favourite game"
          style={{
            padding: "8px 12px",
            borderRadius: 6,
            border: "1px solid #ccc",
            width: "100%",
          }}
          disabled={loading}
        />
      </div>
      <div style={{ marginBottom: 12 }}>
        <label
          htmlFor="post-description"
          style={{ display: "block", marginBottom: 4, fontWeight: 500 }}
        >
          Description *
        </label>
        <textarea
          id="post-description"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Write something..."
          rows={3}
          style={{
            padding: "8px 12px",
            borderRadius: 6,
            border: "1px solid #ccc",
            width: "100%",
          }}
          disabled={loading}
          required
        />
      </div>
      <div style={{ marginBottom: 12 }}>
        <label
          htmlFor="post-image"
          style={{ display: "block", marginBottom: 4, fontWeight: 500 }}
        >
          Picture (optional)
        </label>
        <input
          id="post-image"
          type="file"
          accept="image/*"
          onChange={(e) => setFile(e.target.files?.[0] ?? null)}
          style={{ width: "100%" }}
          disabled={loading}
        />
      </div>
      {error && (
        <p style={{ color: "#c00", fontSize: 14, marginBottom: 8 }}>{error}</p>
      )}
      <button
        type="submit"
        disabled={loading}
        style={{
          padding: "8px 16px",
          background: "#333",
          color: "#fff",
          border: "none",
          borderRadius: 6,
          cursor: loading ? "not-allowed" : "pointer",
          opacity: loading ? 0.6 : 1,
        }}
      >
        {loading ? "Posting..." : "Create post"}
      </button>
    </form>
  );
}
