"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

type ListCardProps = {
  list: { id: string; name: string; createdAt: Date | string };
  onDelete?: (id: string) => void;
};

/**
 * Displays a single custom list. Reusable on any page.
 */
export default function ListCard({ list, onDelete }: ListCardProps) {
  const router = useRouter();
  const [deleting, setDeleting] = useState(false);

  const handleDelete = async () => {
    if (deleting) return;
    setDeleting(true);
    try {
      const res = await fetch(`/api/lists/${list.id}`, { method: "DELETE" });
      if (res.ok) {
        onDelete?.(list.id);
        router.refresh();
      }
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div
      style={{
        padding: 12,
        border: "1px solid #ccc",
        borderRadius: 8,
        marginBottom: 8,
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
      }}
    >
      <span style={{ fontWeight: 500 }}>{list.name}</span>
      <button
          type="button"
          onClick={handleDelete}
          disabled={deleting}
          style={{
            padding: "4px 8px",
            fontSize: 12,
            color: "#c00",
            background: "none",
            border: "1px solid #c00",
            borderRadius: 4,
            cursor: "pointer",
          }}
        >
          Delete
        </button>
    </div>
  );
}
