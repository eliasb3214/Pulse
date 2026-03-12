import prisma from "@/lib/prisma";
import { createSasUrl } from "@/lib/blob";
import Link from "next/link";
import { getServerSession } from "next-auth";
import { authConfig } from "@/lib/auth";
import type { CSSProperties } from "react";
import CustomerPictureForm from "../components/CustomerPictureForm";
import ProfileAvatar from "../components/ProfileAvatar";
import CreateListForm from "../components/CreateListForm";
import ListCard from "../components/ListCard";
import CreatePostForm from "../components/CreatePostForm";
import PostCard from "../components/PostCard";
import { redirect } from "next/navigation";

/**
 * Placeholder customer id for local/demo profile rendering.
 */
// const CUSTOMER_ID = "test-customer-id";

export const revalidate = 0;

const linkResetStyle: CSSProperties = { textDecoration: "none" };

const solidButtonStyle: CSSProperties = {
  background: "linear-gradient(135deg, #8d54ff, #58d6ff)",
  color: "#0f091d",
  border: "none",
  padding: "10px 20px",
  borderRadius: 10,
  fontWeight: 600,
  cursor: "pointer",
  boxShadow: "0 8px 20px rgba(88, 214, 255, 0.25)",
  fontSize: 15,
  transition: "transform 0.2s ease, box-shadow 0.2s ease",
};

const sectionCardStyle: CSSProperties = {
  borderRadius: 14,
  border: "1px solid rgba(255, 255, 255, 0.12)",
  background: "rgba(255, 255, 255, 0.06)",
  padding: "40px 36px",
  marginBottom: 40,
  boxShadow: "0 4px 24px rgba(0, 0, 0, 0.15)",
};

/**
 * Profile page showing account info, lists, posts, and liked games.
 */
export default async function ProfilePage() {
  const session = await getServerSession(authConfig)
  const email = session?.user?.email
  
  if (email) {
    const c = await prisma.customer.findFirst({
      where: { email },
      select: { doneStartQuiz: true },
    });
  
    if (!c?.doneStartQuiz)
      redirect("/startQuiz");
  }
  
  if (!email) {
    return (
      <main
        style={{
          minHeight: '100vh',
          background:
            'radial-gradient(1200px 600px at 20% -10%, rgba(141, 84, 255, 0.25), transparent), #1b102c',
          color: '#f5f2ff',
        }}
      >
        <ProfileNav session={false} />
        <section
          style={{
            maxWidth: 900,
            margin: '0 auto',
            padding: 96,
            textAlign: 'center',
          }}
        >
          <h1 style={{ fontSize: 32, marginBottom: 16 }}>Profile</h1>
          <p style={{ opacity: 0.85, fontSize: 18 }}>Sign in to see your profile.</p>
          <Link href="/signin" style={{ ...linkResetStyle, display: 'inline-block', marginTop: 24 }}>
            <span style={{ color: '#58d6ff', fontWeight: 600 }}>Sign in →</span>
          </Link>
        </section>
      </main>
    );
  }

  let customer = await prisma.customer.findFirst({
    where: { email },
    include: {
      likedGames: { include: { game: true } },
      customLists: { include: { listGames: { include: { game: true } } } },
      customPosts: true,
      friendshipsAsUserA: { include: { userB: true } },
      friendshipsAsUserB: { include: { userA: true } },
    },
  })
  console.log("A: ",customer.friendshipsAsUserA)
  console.log("B: ",customer.friendshipsAsUserB)


  if (!customer) {
    return (
      <main
        style={{
          minHeight: '100vh',
          background:
            'radial-gradient(1200px 600px at 20% -10%, rgba(141, 84, 255, 0.25), transparent), #1b102c',
          color: '#f5f2ff',
        }}
      >
        <ProfileNav session={!!session} />
        <section
          style={{
            maxWidth: 900,
            margin: '0 auto',
            padding: 96,
            textAlign: 'center',
          }}
        >
          <h1 style={{ fontSize: 32, marginBottom: 16 }}>Profile</h1>
          <p style={{ opacity: 0.85, fontSize: 18 }}>
            Customer not found. Sign in to see your profile.
          </p>
          <Link href="/" style={{ ...linkResetStyle, display: 'inline-block', marginTop: 24 }}>
            <span style={{ color: '#58d6ff', fontWeight: 600 }}>← Back to home</span>
          </Link>
        </section>
      </main>
    )
  }

  const rawUrl = customer.profilePictureUrl
  const profilePictureUrl = rawUrl ? createSasUrl(rawUrl) : null

  const cust = customer as typeof customer & {
    customLists: {
      id: string;
      name: string;
      createdAt: Date;
      listGames: {
        id: number;
        gameId: number;
        game: { id: number; name: string; headerImage: string | null };
      }[];
    }[];
    customPosts: {
      id: string;
      title: string | null;
      description: string;
      imageUrl: string | null;
      imageMime: string | null;
      createdAt: Date;
    }[];
    likedGames: { id: number; game: { id: number; name: string; headerImage: string | null } }[];
  };

  const postsWithSignedUrls = cust.customPosts.map((post) => ({
    ...post,
    imageUrl: post.imageUrl ? createSasUrl(post.imageUrl) : null,
  }));

  return (
    <main
      style={{
        minHeight: "100vh",
        background:
          "radial-gradient(1200px 600px at 20% -10%, rgba(141, 84, 255, 0.25), transparent), #1b102c",
        color: "#f5f2ff",
      }}
    >
      <ProfileNav session={!!session} />

      <div
        style={{
          maxWidth: 1000,
          margin: "0 auto",
          padding: "56px 32px 120px",
          display: "flex",
          flexDirection: "column",
          gap: 0,
        }}
      >
        <h1
          style={{
            fontSize: 36,
            fontWeight: 700,
            marginBottom: 8,
            letterSpacing: "-0.02em",
            textAlign: "center",
          }}
        >
          Profile
        </h1>
        <p style={{ opacity: 0.7, marginBottom: 48, textAlign: "center" }}>
          Your account, lists, and posts
        </p>

        <section
          style={{
            ...sectionCardStyle,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
          }}
        >
          <h2
            style={{
              fontSize: 20,
              fontWeight: 600,
              margin: "0 0 28px",
              opacity: 0.95,
            }}
          >
            Account info
          </h2>
          <div style={{ marginBottom: 28 }}>
            <ProfileAvatar
              profilePictureUrl={profilePictureUrl}
              alt={customer.email}
              size={100}
            />
          </div>
          <CustomerPictureForm customerId={customer.id} />
          <dl
            style={{
              marginTop: 28,
              display: "grid",
              gap: 16,
              opacity: 0.9,
              width: "100%",
              maxWidth: 360,
              marginLeft: "auto",
              marginRight: "auto",
            }}
          >
            <div>
              <dt style={{ fontSize: 12, letterSpacing: "0.08em", opacity: 0.7, marginBottom: 4 }}>
                Email
              </dt>
              <dd style={{ margin: 0, fontSize: 16 }}>{customer.email}</dd>
            </div>
            <div>
              <dt style={{ fontSize: 12, letterSpacing: "0.08em", opacity: 0.7, marginBottom: 4 }}>
                Member since
              </dt>
              <dd style={{ margin: 0, fontSize: 16 }}>
                {customer.createdAt.toLocaleDateString()}
              </dd>
            </div>
          </dl>
        </section>

        <section
          style={{
            ...sectionCardStyle,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
          }}
        >
          <h2
            style={{
              fontSize: 20,
              fontWeight: 600,
              margin: "0 0 24px",
              opacity: 0.95,
            }}
          >
            My Friends
          </h2>

          <form>
            <label htmlFor="user">Username:</label>
            <br />
            <input type="text" id="user" name="user" max="30" min="2" />
            <br />
          </form>
          <button>Add Friend</button>
          {/* <p>{status}</p> */}
          <div
            style={{
              marginTop: 28,
              display: "flex",
              flexDirection: "column",
              gap: 16,
              width: "100%",
              maxWidth: 560,
            }}
          >
            {customer.friendshipsAsUserA.length + customer.friendshipsAsUserB.length === 0 ? (
              <p style={{ opacity: 0.7, margin: 0 }}>No friends yet. Add one above.</p>
            ) : (
              <>
                {customer.friendshipsAsUserA.map((f) => (
                  <div key={f.id}>
                    <ProfileAvatar
                      profilePictureUrl={f.userB.profilePictureUrl ? createSasUrl(f.userB.profilePictureUrl) : null}
                      alt={f.userB.email}
                      size={50}
                    />
                    {f.userB?.name ?? f.userB?.email ?? "Unknown user"}
                  </div>
                ))}
                {customer.friendshipsAsUserB.map((f) => (
                  <div key={f.id}>
                    <ProfileAvatar
                      profilePictureUrl={f.userA.profilePictureUrl ? createSasUrl(f.userA.profilePictureUrl) : null}
                      alt={f.userA.email}
                      size={50}
                    />
                    {f.userA?.name ?? f.userA?.email ?? "Unknown user"}
                  </div>
                ))}
              </>
            )}
          </div>
        </section>

        <section
          style={{
            ...sectionCardStyle,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
          }}
        >
          <h2
            style={{
              fontSize: 20,
              fontWeight: 600,
              margin: "0 0 24px",
              opacity: 0.95,
            }}
          >
            My lists
          </h2>
          <CreateListForm customerId={customer.id} />
          <div
            style={{
              marginTop: 28,
              display: "flex",
              flexDirection: "column",
              gap: 16,
              width: "100%",
              maxWidth: 560,
            }}
          >
            {cust.customLists.length === 0 ? (
              <p style={{ opacity: 0.7, margin: 0 }}>No lists yet. Create one above.</p>
            ) : (
              cust.customLists.map((list) => <ListCard key={list.id} list={list} />)
            )}
          </div>
        </section>

        <section
          style={{
            ...sectionCardStyle,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
          }}
        >
          <h2
            style={{
              fontSize: 20,
              fontWeight: 600,
              margin: "0 0 24px",
              opacity: 0.95,
            }}
          >
            My posts
          </h2>
          <CreatePostForm customerId={customer.id} />
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))",
              gap: 24,
              marginTop: 28,
              width: "100%",
              maxWidth: 900,
            }}
          >
            {postsWithSignedUrls.length === 0 ? (
              <p style={{ opacity: 0.7, margin: 0 }}>No posts yet.</p>
            ) : (
              postsWithSignedUrls.map((post) => <PostCard key={post.id} post={post} />)
            )}
          </div>
        </section>

        <section
          style={{
            ...sectionCardStyle,
            marginBottom: 0,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
          }}
        >
          <h2
            style={{
              fontSize: 20,
              fontWeight: 600,
              margin: "0 0 24px",
              opacity: 0.95,
            }}
          >
            Liked games
          </h2>
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fill, minmax(180px, 1fr))",
              gap: 20,
              width: "100%",
              maxWidth: 800,
            }}
          >
            {cust.likedGames.length === 0 ? (
              <p style={{ opacity: 0.7, margin: 0 }}>No liked games yet.</p>
            ) : (
              cust.likedGames.map((like) => (
                <Link
                  key={like.id}
                  href={`/games/${like.game.id}`}
                  style={{
                    ...linkResetStyle,
                    borderRadius: 12,
                    overflow: "hidden",
                    border: "1px solid rgba(255, 255, 255, 0.1)",
                    background: "rgba(255, 255, 255, 0.04)",
                    color: "#f5f2ff",
                    transition: "border-color 0.2s ease, transform 0.2s ease",
                  }}
                >
                  {like.game.headerImage ? (
                    <img
                      src={like.game.headerImage}
                      alt={like.game.name}
                      style={{
                        width: "100%",
                        height: 100,
                        objectFit: "cover",
                        display: "block",
                      }}
                    />
                  ) : (
                    <div
                      style={{
                        width: "100%",
                        height: 100,
                        background:
                          "linear-gradient(135deg, rgba(141, 84, 255, 0.3), rgba(88, 214, 255, 0.2))",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        fontSize: 24,
                        fontWeight: 700,
                        opacity: 0.8,
                      }}
                    >
                      {like.game.name.slice(0, 2).toUpperCase()}
                    </div>
                  )}
                  <div style={{ padding: 12 }}>
                    <span
                      style={{
                        fontSize: 14,
                        fontWeight: 600,
                        display: "-webkit-box",
                        WebkitLineClamp: 2,
                        WebkitBoxOrient: "vertical",
                        overflow: "hidden",
                      }}
                    >
                      {like.game.name}
                    </span>
                  </div>
                </Link>
              ))
            )}
          </div>
        </section>
      </div>
    </main>
  );
}

/**
 * Profile navigation with session-aware actions.
 */
function ProfileNav({ session }: { session: boolean }) {
  return (
    <nav
      style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        padding: "20px 32px",
        borderBottom: "1px solid rgba(255, 255, 255, 0.08)",
        backdropFilter: "blur(6px)",
      }}
      aria-label="Primary"
    >
      <Link href="/" style={{ ...linkResetStyle, display: "flex", alignItems: "center", gap: 12 }}>
        <div
          aria-hidden="true"
          style={{
            width: 36,
            height: 36,
            borderRadius: 10,
            background: "linear-gradient(135deg, rgba(141, 84, 255, 1), rgba(88, 214, 255, 1))",
            boxShadow: "0 8px 20px rgba(141, 84, 255, 0.35)",
          }}
        />
        <div style={{ display: "flex", flexDirection: "column" }}>
          <span style={{ fontSize: 12, letterSpacing: "0.16em", opacity: 0.7 }}>FORGE</span>
          <span style={{ fontSize: 18, fontWeight: 700, color: "#f5f2ff" }}>Pulse</span>
        </div>
      </Link>
      <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
        <Link href="/" style={{ ...linkResetStyle, display: "inline-block" }}>
          <button type="button" style={solidButtonStyle} className="nav-btn-interactive nav-btn-solid">
            Home
          </button>
        </Link>
        {session && (
          <Link href="/logout" style={{ ...linkResetStyle, display: "inline-block" }}>
            <button type="button" style={solidButtonStyle} className="nav-btn-interactive nav-btn-solid">
              Logout
            </button>
          </Link>
        )}
      </div>
    </nav>
  );
}
