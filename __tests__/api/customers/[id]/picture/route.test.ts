/**
 * Tests for POST /api/customers/[id]/picture (profile picture upload)
 * Mocks Prisma + lib/blob. Covers: missing/invalid image, customer not found, success.
 */
import { describe, it, expect, vi, beforeEach } from 'vitest'
import { POST } from '@/app/api/customers/[id]/picture/route'

const mockFindUnique = vi.fn()
const mockUpdate = vi.fn()
vi.mock('@/lib/prisma', () => ({
  default: {
    customer: {
      findUnique: (...args: unknown[]) => mockFindUnique(...args),
      update: (...args: unknown[]) => mockUpdate(...args),
    },
  },
}))

const { mockUploadBlob, mockCreateSasUrl } = vi.hoisted(() => ({
  mockUploadBlob: vi.fn(),
  mockCreateSasUrl: vi.fn(),
}))
vi.mock('@/lib/blob', () => ({
  uploadBlob: (...args: unknown[]) => mockUploadBlob(...args),
  createSasUrl: (...args: unknown[]) => mockCreateSasUrl(...args),
}))

describe('POST /api/customers/[id]/picture', () => {
  const customerId = 'test-customer-id'

  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('returns 400 when image is missing', async () => {
    const formData = new FormData()
    // No image field appended
    const req = new Request('http://localhost/api/customers/123/picture', {
      method: 'POST',
      body: formData,
    })
    const res = await POST(req, { params: Promise.resolve({ id: '123' }) })
    expect(res.status).toBe(400)
    const data = await res.json()
    expect(data.error).toBe('Missing image file')
    expect(mockFindUnique).not.toHaveBeenCalled()
  })

  it('returns 400 when image is not a File (e.g. string)', async () => {
    const formData = new FormData()
    formData.append('image', 'not-a-file')
    const req = new Request('http://localhost/api/customers/123/picture', {
      method: 'POST',
      body: formData,
    })
    const res = await POST(req, { params: Promise.resolve({ id: '123' }) })
    expect(res.status).toBe(400)
    const data = await res.json()
    expect(data.error).toBe('Missing image file')
    expect(mockFindUnique).not.toHaveBeenCalled()
  })

  it('returns 404 when customer is not found', async () => {
    mockFindUnique.mockResolvedValue(null)
    const formData = new FormData()
    formData.append('image', new File(['content'], 'test.png', { type: 'image/png' }))
    const req = new Request(`http://localhost/api/customers/${customerId}/picture`, {
      method: 'POST',
      body: formData,
    })
    const res = await POST(req, { params: Promise.resolve({ id: customerId }) })
    expect(res.status).toBe(404)
    const data = await res.json()
    expect(data.error).toBe('Customer not found')
    expect(mockFindUnique).toHaveBeenCalledWith({ where: { id: customerId } })
    expect(mockUploadBlob).not.toHaveBeenCalled()
  })

  it('returns 201 with customer object on success', async () => {
    const existingCustomer = {
      id: customerId,
      email: 'test@example.com',
      profilePictureUrl: null,
      profilePictureMime: null,
    }
    const blobUrl = 'https://storage.blob.core.windows.net/container/customers/photo.png'
    const signedUrl = 'https://storage.blob.core.windows.net/container/customers/photo.png?sas=token'
    const updatedCustomer = {
      ...existingCustomer,
      profilePictureUrl: blobUrl,
      profilePictureMime: 'image/png',
    }

    mockFindUnique.mockResolvedValue(existingCustomer)
    mockUpdate.mockResolvedValue(updatedCustomer)
    mockUploadBlob.mockResolvedValue(blobUrl)
    mockCreateSasUrl.mockReturnValue(signedUrl)

    const formData = new FormData()
    formData.append('image', new File(['image-content'], 'avatar.png', { type: 'image/png' }))
    const req = new Request(`http://localhost/api/customers/${customerId}/picture`, {
      method: 'POST',
      body: formData,
    })
    const res = await POST(req, { params: Promise.resolve({ id: customerId }) })

    expect(res.status).toBe(201)
    const data = await res.json()
    expect(data.id).toBe(customerId)
    expect(data.email).toBe('test@example.com')
    expect(data.profilePictureUrl).toBe(signedUrl)
    expect(data.profilePictureMime).toBe('image/png')

    expect(mockFindUnique).toHaveBeenCalledWith({ where: { id: customerId } })
    expect(mockUploadBlob).toHaveBeenCalled()
    expect(mockCreateSasUrl).toHaveBeenCalledWith(blobUrl)
    expect(mockUpdate).toHaveBeenCalledWith({
      where: { id: customerId },
      data: {
        profilePictureUrl: blobUrl,
        profilePictureMime: 'image/png',
      },
    })
  })
})
