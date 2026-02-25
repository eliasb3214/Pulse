 'use client'

import { useEffect, useState } from 'react'

type FilterSidebarProps = {
  values: {
    genres: string
    categories: string
    tags: string
    minPrice: string
    maxPrice: string
    windows: boolean
    mac: boolean
    linux: boolean
    discountOnly: boolean
  }
  onTextChange: (key: string, value?: string, resetPage?: boolean) => void
  onBooleanChange: (key: string, enabled: boolean) => void
}

/**
 * Catalogue filter controls for text inputs and platform/discount toggles.
 */
export function FilterSidebar({ values, onTextChange, onBooleanChange }: FilterSidebarProps) {
  const [localGenres, setLocalGenres] = useState(values.genres)
  const [localCategories, setLocalCategories] = useState(values.categories)
  const [localTags, setLocalTags] = useState(values.tags)
  const [localMinPrice, setLocalMinPrice] = useState(values.minPrice)
  const [localMaxPrice, setLocalMaxPrice] = useState(values.maxPrice)

  useEffect(() => setLocalGenres(values.genres), [values.genres])
  useEffect(() => setLocalCategories(values.categories), [values.categories])
  useEffect(() => setLocalTags(values.tags), [values.tags])
  useEffect(() => setLocalMinPrice(values.minPrice), [values.minPrice])
  useEffect(() => setLocalMaxPrice(values.maxPrice), [values.maxPrice])

  // Debounce text inputs to avoid excessive URL updates
  useEffect(() => {
    const id = setTimeout(() => onTextChange('genres', localGenres || undefined), 400)
    return () => clearTimeout(id)
  }, [localGenres])

  useEffect(() => {
    const id = setTimeout(() => onTextChange('categories', localCategories || undefined), 400)
    return () => clearTimeout(id)
  }, [localCategories])

  useEffect(() => {
    const id = setTimeout(() => onTextChange('tags', localTags || undefined), 400)
    return () => clearTimeout(id)
  }, [localTags])

  useEffect(() => {
    const id = setTimeout(() => onTextChange('minPrice', localMinPrice || undefined), 400)
    return () => clearTimeout(id)
  }, [localMinPrice])

  useEffect(() => {
    const id = setTimeout(() => onTextChange('maxPrice', localMaxPrice || undefined), 400)
    return () => clearTimeout(id)
  }, [localMaxPrice])

  return (
    <aside
      className="filter-card"
      style={{
        borderRadius: 14,
        border: '1px solid rgba(255, 255, 255, 0.12)',
        background: 'rgba(255, 255, 255, 0.05)',
        padding: 16,
        display: 'grid',
        gap: 12,
        boxSizing: 'border-box',
        overflowX: 'hidden',
      }}
    >
      <h3 style={{ margin: 0, fontSize: 18 }}>Filters</h3>

      <LabeledInput
        label="Genres"
        value={localGenres}
        placeholder="Single-Player, Multi-Player"
        onChange={(value) => setLocalGenres(value)}
      />
      <LabeledInput
        label="Categories"
        value={localCategories}
        placeholder="Triple AAA Games"
        onChange={(value) => setLocalCategories(value)}
      />
      <LabeledInput
        label="Tags"
        value={localTags}
        placeholder="Indie, Sports"
        onChange={(value) => setLocalTags(value)}
      />

      <div className="price-grid" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
        <LabeledInput
          label="Min Price"
          value={localMinPrice}
          placeholder="0"
          onChange={(value) => setLocalMinPrice(value)}
          inputMode="decimal"
        />
        <LabeledInput
          label="Max Price"
          value={localMaxPrice}
          placeholder="60"
          onChange={(value) => setLocalMaxPrice(value)}
          inputMode="decimal"
        />
      </div>

      <FilterCheckbox
        checked={values.discountOnly}
        label="Discount only"
        onChange={(checked) => onBooleanChange('discountOnly', checked)}
      />
      <FilterCheckbox
        checked={values.windows}
        label="Windows"
        onChange={(checked) => onBooleanChange('windows', checked)}
      />
      <FilterCheckbox checked={values.mac} label="Mac" onChange={(checked) => onBooleanChange('mac', checked)} />
      <FilterCheckbox
        checked={values.linux}
        label="Linux"
        onChange={(checked) => onBooleanChange('linux', checked)}
      />

      <style jsx>{`
        .filter-card {
          min-width: 0;
          width: 100%;
          max-width: 100%;
        }

        .price-grid {
          min-width: 0;
          width: 100%;
          max-width: 100%;
          box-sizing: border-box;
          grid-template-columns: minmax(0, 1fr) minmax(0, 1fr) !important;
        }
      `}</style>
    </aside>
  )
}

type LabeledInputProps = {
  label: string
  value: string
  placeholder: string
  onChange: (value: string) => void
  inputMode?: 'text' | 'decimal'
}

/**
 * Reusable labeled input for sidebar filter fields.
 */
function LabeledInput({ label, value, placeholder, onChange, inputMode = 'text' }: LabeledInputProps) {
  return (
    <label className="filter-label" style={{ display: 'grid', gap: 6, fontSize: 13 }}>
      <span style={{ opacity: 0.82 }}>{label}</span>
      <input
        className="filter-input"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        inputMode={inputMode}
        style={{
          height: 36,
          borderRadius: 10,
          border: '1px solid rgba(255, 255, 255, 0.16)',
          background: 'rgba(10, 8, 21, 0.52)',
          color: '#f5f2ff',
          padding: '0 12px',
          width: '100%',
          maxWidth: '100%',
          boxSizing: 'border-box',
        }}
      />

      <style jsx>{`
        .filter-label {
          min-width: 0;
          width: 100%;
          max-width: 100%;
          box-sizing: border-box;
        }

        .filter-input {
          min-width: 0;
          width: 100%;
          max-width: 100%;
          box-sizing: border-box;
        }

        .filter-input:focus {
          outline: none;
          border-color: rgba(141, 84, 255, 0.92);
          box-shadow: 0 0 0 3px rgba(141, 84, 255, 0.22);
        }
      `}</style>
    </label>
  )
}

type FilterCheckboxProps = {
  checked: boolean
  label: string
  onChange: (checked: boolean) => void
}

/**
 * Reusable checkbox row for boolean filters (platforms/discount).
 */
function FilterCheckbox({ checked, label, onChange }: FilterCheckboxProps) {
  return (
    <label
      style={{
        display: 'flex',
        gap: 8,
        alignItems: 'center',
        fontSize: 14,
        width: '100%',
        minWidth: 0,
        boxSizing: 'border-box',
      }}
    >
      <input type="checkbox" checked={checked} onChange={(event) => onChange(event.target.checked)} />
      <span>{label}</span>
    </label>
  )
}