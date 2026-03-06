import Image from 'next/image'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { getServerSession } from 'next-auth'

import prisma from '@/lib/prisma'
import { authConfig } from '@/lib/auth'
import styles from '../styles.module.css'
import { CatalogueNav } from '../components/CatalogueNav'

type Props = {
  params: Promise<{ id: string }> | { id: string }
}

export default async function GameDetails({ params }: Props) {
  const resolvedParams = await Promise.resolve(params)

  const id = parseInt(resolvedParams.id, 10)
  if (Number.isNaN(id)) return notFound()

  const game = await prisma.game.findUnique({ where: { id } })
  if (!game) return notFound()

  const session = await getServerSession(authConfig)

  const rawDesc = game.supportedLanguages ?? game.aboutTheGame ?? ''
  const trimmedDesc = rawDesc.trim()
  const showDesc = trimmedDesc.length > 0 && !/^\s*\d+\s*$/.test(trimmedDesc)
  const isFree = game.price <= 0

  return (
    <main className={styles.catalogueMain}>
      <CatalogueNav session={session} status={session ? 'authenticated' : 'unauthenticated'} />
      <section className={styles.gameDetailMain}>
        <Link href="/catalogue" className={styles.backToCatalogueLink}>
          ← Back to catalogue
        </Link>
        <h1 className={styles.gameTitle}>{game.name}</h1>

        {game.website ? (
          <div className={styles.gameMediaWrap}>
            <Image src={game.website} alt={game.name} fill style={{ objectFit: 'cover', borderRadius: 8 }} />
          </div>
        ) : null}

        {showDesc ? <p className={styles.gameDesc}>{trimmedDesc}</p> : null}

        <section className={styles.gameDetailSection}>
          <div className={styles.metaGrid}>
            <div className={styles.metaItem}>
              <div className={styles.metaLabel}><strong>Release date</strong></div>
              <div className={styles.metaValue}>{game.releaseDate ?? 'Unknown'}</div>
            </div>

            <div className={styles.metaItem}>
              <div className={styles.metaLabel}><strong>Price</strong></div>
              <div className={styles.metaValue}>
                {isFree ? 'Free' : `$${game.price.toFixed(2)}`} {!isFree && game.discount ? `(-${game.discount}%)` : ''}
              </div>
            </div>

            <div className={styles.metaItem}>
              <div className={styles.metaLabel}><strong>Estimated owners</strong></div>
              <div className={styles.metaValue}>{game.estimatedOwners ?? 'N/A'}</div>
            </div>

            <div className={styles.metaItem}>
              <div className={styles.metaLabel}><strong>Platforms</strong></div>
              <div className={styles.metaValue}>{[game.windows && 'Windows', game.mac && 'Mac', game.linux && 'Linux'].filter(Boolean).join(', ') || 'N/A'}</div>
            </div>

            <div className={styles.metaItem}>
              <div className={styles.metaLabel}><strong>Publishers</strong></div>
              <div className={styles.metaValue}>{game.publishers ?? 'N/A'}</div>
            </div>
          </div>

          {game.tags ? (
            <div className={styles.tags}>
              <strong>Tags:</strong>
              <div className={styles.tagList}>{game.tags}</div>
            </div>
          ) : null}
        </section>
      </section>
    </main>
  )
}
