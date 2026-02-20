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

  return (
    <div
      style={{
        padding: 12,
        border: "1px solid #ccc",
        borderRadius: 8,
        marginBottom: 16,
      }}
    >
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: 8,
        }}
      >
        <span style={{ fontWeight: 600 }}>{list.name}</span>
        <button
          type="button"
          onClick={handleDeleteList}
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
          Delete list
        </button>
      </div>

      <div style={{ marginTop: 8, marginBottom: 8 }}>
        <p style={{ fontSize: 12, margin: "0 0 4px 0", color: "#666" }}>
          Games in list ({games.length})
        </p>
        {games.length === 0 ? (
          <p style={{ fontSize: 13, color: "#888", margin: 0 }}>No games yet.</p>
        ) : (
          <ul style={{ margin: 0, paddingLeft: 20 }}>
            {games.map((item) => (
              <li
                key={item.id}
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  marginBottom: 4,
                }}
              >
                <Link
                  href={`/games/${item.game.id}`}
                  style={{ color: "inherit", textDecoration: "none" }}
                >
                  {item.game.name}
                </Link>
                <button
                  type="button"
                  onClick={() => handleRemoveGame(item.gameId)}
                  disabled={removingGameId === item.gameId}
                  style={{
                    padding: "2px 6px",
                    fontSize: 11,
                    color: "#c00",
                    background: "none",
                    border: "1px solid #c00",
                    borderRadius: 4,
                    cursor: "pointer",
                  }}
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
        style={{ display: "flex", gap: 8, alignItems: "center", marginTop: 8 }}
      >
        <input
          type="number"
          min={1}
          value={addGameId}
          onChange={(e) => setAddGameId(e.target.value)}
          placeholder="Game ID"
          style={{
            width: 80,
            padding: "4px 8px",
            fontSize: 12,
            border: "1px solid #ccc",
            borderRadius: 4,
          }}
          disabled={adding}
        />
        <button
          type="submit"
          disabled={adding}
          style={{
            padding: "4px 10px",
            fontSize: 12,
            background: "#333",
            color: "#fff",
            border: "none",
            borderRadius: 4,
            cursor: "pointer",
          }}
        >
          {adding ? "Adding..." : "Add game"}
        </button>
      </form>
      {addError && (
        <p style={{ fontSize: 12, color: "#c00", margin: "4px 0 0 0" }}>
          {addError}
        </p>
      )}
    </div>
  );
}
