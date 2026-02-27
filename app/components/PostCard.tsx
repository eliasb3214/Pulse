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
        border: "1px solid rgba(255, 255, 255, 0.12)",
        borderRadius: 14,
        overflow: "hidden",
        maxWidth: 320,
        background: "rgba(255, 255, 255, 0.04)",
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
      <div style={{ padding: 20 }}>
        {post.title && (
          <h3
            style={{
              margin: "0 0 10px 0",
              fontSize: 17,
              fontWeight: 600,
              color: "#f5f2ff",
            }}
          >
            {post.title}
          </h3>
        )}
        <p
          style={{
            margin: 0,
            fontSize: 14,
            color: "rgba(245, 242, 255, 0.85)",
            whiteSpace: "pre-wrap",
            lineHeight: 1.5,
          }}
        >
          {post.description}
        </p>
        <p
          style={{
            margin: "12px 0 0 0",
            fontSize: 12,
            color: "rgba(245, 242, 255, 0.55)",
          }}
        >
          {new Date(post.createdAt).toLocaleDateString()}
        </p>
        <button
          type="button"
          onClick={handleDelete}
          disabled={deleting}
          style={{
            marginTop: 12,
            padding: "6px 12px",
            fontSize: 12,
            color: "#f87171",
            background: "rgba(248, 113, 113, 0.12)",
            border: "1px solid rgba(248, 113, 113, 0.4)",
            borderRadius: 8,
            cursor: "pointer",
            fontWeight: 500,
          }}
        >
          Delete
        </button>
      </div>
    </div>
  );
}
