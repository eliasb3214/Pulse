"use client";

import { useState, FormEvent } from "react";
import { useRouter } from "next/navigation";

type CreateListFormProps = {
  customerId: string;
  onSuccess?: () => void;
};

/**
 * Form to create a new custom list.
 */
export default function CreateListForm({
  customerId,
  onSuccess,
}: CreateListFormProps) {
  const router = useRouter();
  const [name, setName] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);
    if (!name.trim()) {
      setError("List name is required");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/lists", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ customerId, name: name.trim() }),
      });

      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error || "Failed to create list");
      }

      onSuccess?.();
      router.refresh();
      setName("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to create list");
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
    maxWidth: 320,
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
    <form onSubmit={handleSubmit} style={{ marginBottom: 0 }}>
      <div style={{ marginBottom: 16 }}>
        <label htmlFor="list-name" style={labelStyle}>
          New list name
        </label>
        <input
          id="list-name"
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="e.g. Favourite RPGs"
          style={inputStyle}
          disabled={loading}
        />
      </div>
      {error && (
        <p style={{ color: "#f87171", fontSize: 14, marginBottom: 12 }}>{error}</p>
      )}
      <button type="submit" disabled={loading} style={submitButtonStyle}>
        {loading ? "Creating..." : "Create list"}
      </button>
    </form>
  );
}
