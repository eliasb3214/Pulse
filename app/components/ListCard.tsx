"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

type GameInList = {
  id: number;
  gameId: number;
  game: { id: number; name: string; headerImage: string | null };
};

type ListCardProps = {
  list: {
    id: string;
    name: string;
    createdAt: Date | string;
    listGames?: GameInList[];
  };
  onDelete?: (id: string) => void;
};

/**
 * Displays a single custom list with its games. Reusable on any page.
 */
export default function ListCard({ list, onDelete }: ListCardProps) {
  const router = useRouter();
  const [deleting, setDeleting] = useState(false);
  const [removingGameId, setRemovingGameId] = useState<number | null>(null);
  const [addGameId, setAddGameId] = useState("");
  const [adding, setAdding] = useState(false);
  const [addError, setAddError] = useState<string | null>(null);

  const games = list.listGames ?? [];

  const handleDeleteList = async () => {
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

  const handleRemoveGame = async (gameId: number) => {
    if (removingGameId !== null) return;
    setRemovingGameId(gameId);
    try {
      const res = await fetch(
        `/api/lists/${list.id}/games?gameId=${gameId}`,
        { method: "DELETE" }
      );
      if (res.ok) router.refresh();
    } finally {
      setRemovingGameId(null);
    }
  };

  const handleAddGame = async (e: React.FormEvent) => {
    e.preventDefault();
    const gameId = parseInt(addGameId.trim(), 10);
    if (!Number.isInteger(gameId) || gameId < 1) {
      setAddError("Enter a valid game ID (number)");
      return;
    }
    setAddError(null);
    setAdding(true);
    try {
      const res = await fetch(`/api/lists/${list.id}/games`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ gameId }),
      });
      if (res.ok) {
        setAddGameId("");
        router.refresh();
      } else {
        const data = await res.json().catch(() => ({}));
        setAddError(data.error || "Failed to add game");
      }
    } finally {
      setAdding(false);
    }
  };

  const dangerButtonStyle = {
    padding: "6px 12px",
    fontSize: 12,
    color: "#f87171",
    background: "rgba(248, 113, 113, 0.12)",
    border: "1px solid rgba(248, 113, 113, 0.4)",
    borderRadius: 8,
    cursor: "pointer",
    fontWeight: 500,
  } as const;
  const primaryButtonStyle = {
    padding: "6px 12px",
    fontSize: 12,
    background: "linear-gradient(135deg, #8d54ff, #58d6ff)",
    color: "#0f091d",
    border: "none",
    borderRadius: 8,
    fontWeight: 600,
    cursor: "pointer",
  } as const;
  const inputStyle = {
    width: 80,
    padding: "6px 10px",
    fontSize: 13,
    border: "1px solid rgba(255, 255, 255, 0.18)",
    borderRadius: 8,
    background: "rgba(255, 255, 255, 0.06)",
    color: "#f5f2ff",
  } as const;

  return (
    <div
      style={{
        padding: 20,
        border: "1px solid rgba(255, 255, 255, 0.12)",
        borderRadius: 14,
        background: "rgba(255, 255, 255, 0.04)",
      }}
    >
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: 16,
        }}
      >
        <span style={{ fontWeight: 600, fontSize: 17, color: "#f5f2ff" }}>
          {list.name}
        </span>
        <button
          type="button"
          onClick={handleDeleteList}
          disabled={deleting}
          style={dangerButtonStyle}
        >
          Delete list
        </button>
      </div>

      <div style={{ marginBottom: 16 }}>
        <p
          style={{
            fontSize: 12,
            margin: "0 0 8px 0",
            color: "rgba(245, 242, 255, 0.65)",
            letterSpacing: "0.02em",
          }}
        >
          Games in list ({games.length})
        </p>
        {games.length === 0 ? (
          <p
            style={{
              fontSize: 14,
              color: "rgba(245, 242, 255, 0.55)",
              margin: 0,
            }}
          >
            No games yet.
          </p>
        ) : (
          <ul style={{ margin: 0, paddingLeft: 20 }}>
            {games.map((item) => (
              <li
                key={item.id}
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  marginBottom: 8,
                }}
              >
                <Link
                  href={`/games/${item.game.id}`}
                  style={{
                    color: "rgba(245, 242, 255, 0.9)",
                    textDecoration: "none",
                    fontSize: 14,
                  }}
                >
                  {item.game.name}
                </Link>
                <button
                  type="button"
                  onClick={() => handleRemoveGame(item.gameId)}
                  disabled={removingGameId === item.gameId}
                  style={dangerButtonStyle}
                >
                  Remove
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>

      <form
        onSubmit={handleAddGame}
        style={{ display: "flex", gap: 10, alignItems: "center", marginTop: 4 }}
      >
        <input
          type="number"
          min={1}
          value={addGameId}
          onChange={(e) => setAddGameId(e.target.value)}
          placeholder="Game ID"
          style={inputStyle}
          disabled={adding}
        />
        <button type="submit" disabled={adding} style={primaryButtonStyle}>
          {adding ? "Adding..." : "Add game"}
        </button>
      </form>
      {addError && (
        <p
          style={{
            fontSize: 13,
            color: "#f87171",
            margin: "8px 0 0 0",
          }}
        >
          {addError}
        </p>
      )}
    </div>
  );
}
