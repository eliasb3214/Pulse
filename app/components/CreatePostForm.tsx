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

  const inputStyle = {
    padding: "10px 14px",
    borderRadius: 10,
    border: "1px solid rgba(255, 255, 255, 0.18)",
    background: "rgba(255, 255, 255, 0.06)",
    color: "#f5f2ff",
    width: "100%",
    fontSize: 15,
  } as const;
  const labelStyle = {
    display: "block",
    marginBottom: 8,
    fontSize: 14,
    fontWeight: 500,
    color: "rgba(245, 242, 255, 0.9)",
  } as const;
  const submitButtonStyle = {
    padding: "10px 20px",
    background: "linear-gradient(135deg, #8d54ff, #58d6ff)",
    color: "#0f091d",
    border: "none",
    borderRadius: 10,
    fontWeight: 600,
    cursor: loading ? "not-allowed" : "pointer",
    opacity: loading ? 0.6 : 1,
    fontSize: 15,
    boxShadow: "0 8px 20px rgba(88, 214, 255, 0.2)",
  } as const;

  return (
    <form
      onSubmit={handleSubmit}
      style={{
        padding: 24,
        border: "1px solid rgba(255, 255, 255, 0.12)",
        borderRadius: 14,
        background: "rgba(255, 255, 255, 0.04)",
        marginBottom: 0,
        maxWidth: 420,
        display: "flex",
        flexDirection: "column",
        gap: 4,
      }}
    >
      <div style={{ marginBottom: 4 }}>
        <label htmlFor="post-title" style={labelStyle}>
          Title (optional)
        </label>
        <input
          id="post-title"
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="e.g. My favourite game"
          style={inputStyle}
          disabled={loading}
        />
      </div>
      <div style={{ marginBottom: 4 }}>
        <label htmlFor="post-description" style={labelStyle}>
          Description *
        </label>
        <textarea
          id="post-description"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Write something..."
          rows={3}
          style={inputStyle}
          disabled={loading}
          required
        />
      </div>
      <div style={{ marginBottom: 4 }}>
        <label htmlFor="post-image" style={labelStyle}>
          Picture (optional)
        </label>
        <label
          htmlFor="post-image"
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            width: "100%",
            minHeight: 48,
            padding: "12px 16px",
            borderRadius: 10,
            border: "2px dashed rgba(255, 255, 255, 0.2)",
            background: "rgba(255, 255, 255, 0.06)",
            color: "rgba(245, 242, 255, 0.9)",
            fontSize: 14,
            cursor: loading ? "not-allowed" : "pointer",
            transition: "border-color 0.2s ease, background 0.2s ease",
            boxSizing: "border-box",
            position: "relative",
            opacity: loading ? 0.6 : 1,
          }}
          onMouseEnter={(e) => {
            if (loading) return;
            e.currentTarget.style.borderColor = "rgba(141, 84, 255, 0.5)";
            e.currentTarget.style.background = "rgba(255, 255, 255, 0.08)";
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.borderColor = "rgba(255, 255, 255, 0.2)";
            e.currentTarget.style.background = "rgba(255, 255, 255, 0.06)";
          }}
        >
          <input
            id="post-image"
            type="file"
            accept="image/*"
            onChange={(e) => setFile(e.target.files?.[0] ?? null)}
            disabled={loading}
            style={{
              position: "absolute",
              inset: 0,
              width: "100%",
              height: "100%",
              opacity: 0,
              cursor: loading ? "not-allowed" : "pointer",
            }}
          />
          <span style={{ pointerEvents: "none" }}>
            {file ? file.name : "Choose file"}
          </span>
        </label>
      </div>
      {error && (
        <p style={{ color: "#f87171", fontSize: 14, marginBottom: 8 }}>{error}</p>
      )}
      <button type="submit" disabled={loading} style={submitButtonStyle}>
        {loading ? "Posting..." : "Create post"}
      </button>
    </form>
  );
}
