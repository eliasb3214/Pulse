/**
 * Default number of games to request per catalogue page.
 */
export const DEFAULT_PAGE_SIZE = 24

/**
 * Supported sort options for the catalogue UI and API queries.
 */
export const SORT_OPTIONS = [
  { value: 'relevance', label: 'Relevance' },
  { value: 'shuffle', label: 'Shuffle Results' },
  { value: 'price_asc', label: 'Price: Low to High' },
  { value: 'price_desc', label: 'Price: High to Low' },
  { value: 'newest', label: 'Newest Releases' },
  { value: 'name_asc', label: 'Name: A to Z' },
  { value: 'name_desc', label: 'Name: Z to A' },
  { value: 'discount_desc', label: 'Highest Discount' },
] as const