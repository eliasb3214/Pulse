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

  return (
    <form onSubmit={handleSubmit} style={{ marginBottom: 16 }}>
      <div style={{ marginBottom: 8 }}>
        <label htmlFor="list-name" style={{ display: "block", marginBottom: 4 }}>
          New list name
        </label>
        <input
          id="list-name"
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="e.g. Favourite RPGs"
          style={{
            padding: "8px 12px",
            borderRadius: 6,
            border: "1px solid #ccc",
            width: "100%",
            maxWidth: 300,
          }}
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
        {loading ? "Creating..." : "Create list"}
      </button>
    </form>
  );
}
