"use client";

import { useState, FormEvent } from "react";
import { useRouter } from "next/navigation";

type CustomerPictureFormProps = {
  customerId: string;
  onSuccess?: (customer: { profilePictureUrl?: string }) => void;
};

/**
 * Form for uploading a customer profile picture.
 */
export default function CustomerPictureForm({
  customerId,
  onSuccess,
}: CustomerPictureFormProps) {
  const router = useRouter();
  const [file, setFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);
    if (!file) {
      setError("Please select an image");
      return;
    }

    setLoading(true);
    try {
      const formData = new FormData();
      formData.append("image", file);

      const res = await fetch(`/api/customers/${customerId}/picture`, {
        method: "POST",
        body: formData,
      });

      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error || "Upload failed");
      }

      const customer = await res.json();
      onSuccess?.(customer);
      router.refresh();
      setFile(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Upload failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label
          htmlFor="picture"
          className="block text-sm font-medium text-zinc-700 dark:text-zinc-300"
        >
          Profile Picture
        </label>
        <input
          type="file"
          id="picture"
          accept="image/*"
          onChange={(e) => setFile(e.target.files?.[0] ?? null)}
          className="mt-1 block w-full rounded-md border border-zinc-300 px-3 py-2 dark:border-zinc-600 dark:bg-zinc-700"
          required
        />
      </div>

      {error && <p className="text-sm text-red-600">{error}</p>}

      <button
        type="submit"
        disabled={loading}
        className="rounded-md bg-zinc-900 px-4 py-2 font-medium text-white hover:bg-zinc-700 disabled:opacity-50"
      >
        {loading ? "Uploading..." : "Upload Picture"}
      </button>
    </form>
  );
}
