import prisma from "../../lib/prisma";
import { createSasUrl } from "../../lib/blob";
import Link from "next/link";
import CustomerPictureForm from "../components/CustomerPictureForm";

// TODO: Replace with authenticated customer id when auth (OAuth) is in place.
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

  const rawUrl = (customer as { profilePictureUrl?: string | null })
    .profilePictureUrl;
  const profilePictureUrl = rawUrl ? createSasUrl(rawUrl) : null;

  return (
    <main style={{ padding: 32, fontFamily: "sans-serif" }}>
      <h1>Profile</h1>
      <section style={{ marginBottom: 32 }}>
        <h2>Account info</h2>
        <div style={{ marginBottom: 16 }}>
          {profilePictureUrl ? (
            <img
              src={profilePictureUrl}
              alt={customer.email}
              width={100}
              height={100}
              style={{
                objectFit: "cover",
                borderRadius: "50%",
                display: "block",
              }}
            />
          ) : (
            <div
              style={{
                width: 100,
                height: 100,
                borderRadius: "50%",
                background: "#eee",
              }}
            />
          )}
        </div>
        <CustomerPictureForm customerId={customer.id} />
        <dl style={{ marginTop: 16 }}>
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
