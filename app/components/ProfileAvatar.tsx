type ProfileAvatarProps = {
  profilePictureUrl?: string | null;
  alt: string;
  size?: number;
};

/**
 * Reusable profile avatar. Shows image or placeholder circle.
 */
export default function ProfileAvatar({
  profilePictureUrl,
  alt,
  size = 100,
}: ProfileAvatarProps) {
  return profilePictureUrl ? (
    <img
      src={profilePictureUrl}
      alt={alt}
      width={size}
      height={size}
      style={{
        objectFit: "cover",
        borderRadius: "50%",
        display: "block",
      }}
    />
  ) : (
    <div
      style={{
        width: size,
        height: size,
        borderRadius: "50%",
        background: "#eee",
      }}
    />
  );
}
