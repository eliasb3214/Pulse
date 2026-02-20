import prisma from "../../lib/prisma";
import Link from "next/link";

const CUSTOMER_ID = "test-customer-id";

export const revalidate = 0;

export default async function ProfilePage() {
  const customer = await prisma.customer.findUnique({
    where: { id: CUSTOMER_ID },
    include: { likedGames: { include: { game: true } } },
  });

  if (!customer) {
    return (
      <main style={{ padding: 32, fontFamily: "sans-serif" }}>
        <h1>Profile</h1>
        <p>Customer not found. Sign in to see your profile.</p>
      </main>
    );
  }

  return (
    <main style={{ padding: 32, fontFamily: "sans-serif" }}>
      <h1>Profile</h1>
      <section style={{ marginBottom: 32 }}>
        <h2>Account info</h2>
        <dl style={{ marginTop: 8 }}>
          <dt style={{ fontWeight: 600 }}>ID</dt>
          <dd style={{ marginLeft: 0, marginBottom: 8 }}>{customer.id}</dd>
          <dt style={{ fontWeight: 600 }}>Email</dt>
          <dd style={{ marginLeft: 0, marginBottom: 8 }}>{customer.email}</dd>
          <dt style={{ fontWeight: 600 }}>Member since</dt>
          <dd style={{ marginLeft: 0 }}>
            {customer.createdAt.toLocaleDateString()}
          </dd>
        </dl>
      </section>
      <section>
        <h2>Liked games</h2>
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fill, minmax(200px, 1fr))",
            gap: 16,
            marginTop: 16,
          }}
        >
          {customer.likedGames.length === 0 ? (
            <p>No liked games yet.</p>
          ) : (
            customer.likedGames.map((like) => (
              <Link
                key={like.id}
                href={`/games/${like.game.id}`}
                style={{
                  border: "1px solid #ccc",
                  borderRadius: 8,
                  overflow: "hidden",
                  textDecoration: "none",
                  color: "inherit",
                }}
              >
                {like.game.headerImage ? (
                  <img
                    src={like.game.headerImage}
                    alt={like.game.name}
                    style={{ width: "100%", height: 120, objectFit: "cover" }}
                  />
                ) : (
                  <div
                    style={{
                      width: "100%",
                      height: 120,
                      background: "#eee",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                    }}
                  >
                    No image
                  </div>
                )}
                <div style={{ padding: 12 }}>
                  <strong>{like.game.name}</strong>
                </div>
              </Link>
            ))
          )}
        </div>
      </section>
    </main>
  );
}
