export type Comment = {
  id: string
  comment: string
  createdAt: Date
  customer: {
    id: string
    name: string | null
    profilePictureUrl: string | null
  }
}

export type Post = {
  id: string
  title: string | null
  description: string
  imageUrl: string | null
  createdAt: Date
  customerId: string
  comments: Comment[]
  customer: {
    id: string
    name: string | null
    email: string
    profilePictureUrl: string | null
  }
}
