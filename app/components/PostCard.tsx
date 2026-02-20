"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

type PostCardProps = {
  post: {
    id: string;
    title?: string | null;
    description: string;
    imageUrl?: string | null;
    createdAt: Date | string;
  };
  onDelete?: (id: string) => void;
};

/**
 * Displays a single post (picture + description). Reusable on any page.
 */
export default function PostCard({ post, onDelete }: PostCardProps) {
  const router = useRouter();
  const [deleting, setDeleting] = useState(false);

  const handleDelete = async () => {
    if (deleting) return;
    setDeleting(true);
    try {
      const res = await fetch(`/api/posts/${post.id}`, { method: "DELETE" });
      if (res.ok) {
        onDelete?.(post.id);
        router.refresh();
      }
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div
      style={{
        border: "1px solid #ccc",
        borderRadius: 8,
        overflow: "hidden",
        maxWidth: 320,
      }}
    >
      {post.imageUrl && (
        <img
          src={post.imageUrl}
          alt={post.title || "Post"}
          style={{
            width: "100%",
            height: 180,
            objectFit: "cover",
          }}
        />
      )}
      <div style={{ padding: 12 }}>
        {post.title && (
          <h3 style={{ margin: "0 0 8px 0", fontSize: 16 }}>{post.title}</h3>
        )}
        <p
          style={{
            margin: 0,
            fontSize: 14,
            color: "#444",
            whiteSpace: "pre-wrap",
          }}
        >
          {post.description}
        </p>
        <p style={{ margin: "8px 0 0 0", fontSize: 12, color: "#888" }}>
          {new Date(post.createdAt).toLocaleDateString()}
        </p>
        <button
          type="button"
          onClick={handleDelete}
          disabled={deleting}
            style={{
              marginTop: 8,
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
    </div>
  );
}
