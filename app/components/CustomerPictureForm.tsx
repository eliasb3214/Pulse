"use client";

import { useState, FormEvent } from "react";
import { useRouter } from "next/navigation";

type CustomerPictureFormProps = {
  customerId: string;
  onSuccess?: (customer: { profilePictureUrl?: string }) => void;
};

/**
 * Form for uploading a customer profile picture.
 */
export default function CustomerPictureForm({
  customerId,
  onSuccess,
}: CustomerPictureFormProps) {
  const router = useRouter();
  const [file, setFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);
    if (!file) {
      setError("Please select an image");
      return;
    }

    setLoading(true);
    try {
      const formData = new FormData();
      formData.append("image", file);

      const res = await fetch(`/api/customers/${customerId}/picture`, {
        method: "POST",
        body: formData,
      });

      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error || "Upload failed");
      }

      const customer = await res.json();
      onSuccess?.(customer);
      router.refresh();
      setFile(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Upload failed");
    } finally {
      setLoading(false);
    }
  };

  const fileInputId = "picture";

  return (
    <form
      onSubmit={handleSubmit}
      style={{
        display: "flex",
        flexDirection: "column",
        gap: 16,
        maxWidth: 320,
        alignItems: "center",
      }}
    >
      <div style={{ width: "100%" }}>
        <label
          htmlFor={fileInputId}
          style={{
            display: "block",
            marginBottom: 8,
            fontSize: 14,
            fontWeight: 500,
            color: "rgba(245, 242, 255, 0.9)",
          }}
        >
          Profile Picture
        </label>
        <label
          htmlFor={fileInputId}
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            width: "100%",
            minHeight: 56,
            padding: "14px 20px",
            borderRadius: 12,
            border: "2px dashed rgba(255, 255, 255, 0.2)",
            background: "rgba(255, 255, 255, 0.06)",
            color: "rgba(245, 242, 255, 0.9)",
            fontSize: 15,
            cursor: "pointer",
            transition: "border-color 0.2s ease, background 0.2s ease",
            boxSizing: "border-box",
            position: "relative",
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.borderColor = "rgba(141, 84, 255, 0.5)";
            e.currentTarget.style.background = "rgba(255, 255, 255, 0.08)";
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.borderColor = "rgba(255, 255, 255, 0.2)";
            e.currentTarget.style.background = "rgba(255, 255, 255, 0.06)";
          }}
        >
          <input
            type="file"
            id={fileInputId}
            accept="image/*"
            onChange={(e) => setFile(e.target.files?.[0] ?? null)}
            required
            style={{
              position: "absolute",
              inset: 0,
              width: "100%",
              height: "100%",
              opacity: 0,
              cursor: "pointer",
            }}
          />
          <span style={{ pointerEvents: "none" }}>{file ? file.name : "Choose file"}</span>
        </label>
      </div>

      {error && (
        <p style={{ color: "#f87171", fontSize: 14, margin: 0 }}>{error}</p>
      )}

      <button
        type="submit"
        disabled={loading}
        style={{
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
        }}
      >
        {loading ? "Uploading..." : "Upload Picture"}
      </button>
    </form>
  );
}
