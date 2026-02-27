import Image from 'next/image'
import { notFound } from 'next/navigation'

import prisma from '@/lib/prisma'

type Props = {
  params: {
    id: string
  }
}

export default async function GameDetails({ params }: Props) {
  // In some Next/React versions the `params` prop may be a Promise when
  // passed through a client boundary. Safely await it if necessary.
  // This keeps the component resilient across dev/prod and avoids the
  // runtime error: "`params` is a Promise and must be unwrapped with `await`."
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const resolvedParams = (params as any)?.then ? await (params as any) : params

  const id = parseInt(resolvedParams.id, 10)
  if (Number.isNaN(id)) return notFound()

  const game = await prisma.game.findUnique({ where: { id } })
  if (!game) return notFound()

  return (
    <main style={{ padding: 24, maxWidth: 980, margin: '0 auto' }}>
      <h1 style={{ marginTop: 0 }}>{game.name}</h1>

      {game.website ? (
        <div style={{ width: '100%', maxWidth: 720, aspectRatio: '16 / 9', position: 'relative', marginBottom: 16 }}>
          <Image src={game.website} alt={game.name} fill style={{ objectFit: 'cover', borderRadius: 8 }} />
        </div>
      ) : null}

      <p style={{ opacity: 0.9 }}>{game.aboutTheGame ?? 'No description available.'}</p>

      <section style={{ marginTop: 18, display: 'grid', gap: 8 }}>
        <div>
          <strong>Release date:</strong> {game.releaseDate ?? 'Unknown'}
        </div>
        <div>
          <strong>Price:</strong> ${game.price.toFixed(2)} {game.discount ? `(-${game.discount}%)` : ''}
        </div>
        <div>
          <strong>Estimated owners:</strong> {game.estimatedOwners ?? 'N/A'}
        </div>
        <div>
          <strong>Platforms:</strong>{' '}
          {[game.windows && 'Windows', game.mac && 'Mac', game.linux && 'Linux'].filter(Boolean).join(', ') || 'N/A'}
        </div>
        <div>
          <strong>Developers:</strong> {game.developers ?? 'N/A'}
        </div>
        <div>
          <strong>Publishers:</strong> {game.publishers ?? 'N/A'}
        </div>
        {game.tags ? (
          <div>
            <strong>Tags:</strong> {game.tags}
          </div>
        ) : null}
      </section>
    </main>
  )
}
