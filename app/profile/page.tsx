import prisma from "../../lib/prisma";
import { createSasUrl } from "../../lib/blob";
import Link from "next/link";
import CustomerPictureForm from "../components/CustomerPictureForm";
import ProfileAvatar from "../components/ProfileAvatar";
import CreateListForm from "../components/CreateListForm";
import ListCard from "../components/ListCard";
import CreatePostForm from "../components/CreatePostForm";
import PostCard from "../components/PostCard";

// TODO: Replace with authenticated customer id when auth (OAuth) is in place.
const CUSTOMER_ID = "test-customer-id";

export const revalidate = 0;

export default async function ProfilePage() {
  const customer = await prisma.customer.findUnique({
    where: { id: CUSTOMER_ID },
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    include: {
      likedGames: { include: { game: true } },
      customLists: { include: { listGames: { include: { game: true } } } },
      customPosts: true,
    } as any,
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

  const cust = customer as typeof customer & {
    customLists: {
      id: string;
      name: string;
      createdAt: Date;
      listGames: { id: number; gameId: number; game: { id: number; name: string; headerImage: string | null } }[];
    }[];
    customPosts: { id: string; title: string | null; description: string; imageUrl: string | null; imageMime: string | null; createdAt: Date }[];
    likedGames: { id: number; game: { id: number; name: string; headerImage: string | null } }[];
  };
  const postsWithSignedUrls = cust.customPosts.map((post) => ({
    ...post,
    imageUrl: post.imageUrl ? createSasUrl(post.imageUrl) : null,
  }));

  return (
    <main style={{ padding: 32, fontFamily: "sans-serif" }}>
      <h1>Profile</h1>
      <section style={{ marginBottom: 32 }}>
        <h2>Account info</h2>
        <div style={{ marginBottom: 16 }}>
          <ProfileAvatar
            profilePictureUrl={profilePictureUrl}
            alt={customer.email}
            size={100}
          />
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
      <section style={{ marginBottom: 32 }}>
        <h2>My lists</h2>
        <CreateListForm customerId={customer.id} />
        <div style={{ marginTop: 16 }}>
          {cust.customLists.length === 0 ? (
            <p>No lists yet.</p>
          ) : (
            cust.customLists.map((list) => (
              <ListCard key={list.id} list={list} />
            ))
          )}
        </div>
      </section>
      <section style={{ marginBottom: 32 }}>
        <h2>My posts</h2>
        <CreatePostForm customerId={customer.id} />
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))",
            gap: 16,
            marginTop: 16,
          }}
        >
          {postsWithSignedUrls.length === 0 ? (
            <p>No posts yet.</p>
          ) : (
            postsWithSignedUrls.map((post) => (
              <PostCard key={post.id} post={post} />
            ))
          )}
        </div>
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
          {cust.likedGames.length === 0 ? (
            <p>No liked games yet.</p>
          ) : (
            cust.likedGames.map((like) => (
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
