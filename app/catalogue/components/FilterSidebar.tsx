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
  options?: {
    genres?: string[]
    categories?: string[]
    tags?: string[]
  }
}
  function isValidPriceInput(value: string) {
    return /^\d*\.?\d{0,2}$/.test(value)
  }

/**
 * Catalogue filter controls for text inputs and platform/discount toggles.
 */
export function FilterSidebar({ values, onTextChange, onBooleanChange, options }: FilterSidebarProps) {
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

      {options?.genres && options.genres.length > 0 ? (
        <ComboInput
          label="Genres"
          value={localGenres}
          onChange={(v) => {
            setLocalGenres(v)
            onTextChange('genres', v || undefined)
          }}
          options={options.genres}
          placeholder="Single-Player, Multi-Player"
        />
      ) : (
        <LabeledInput
          label="Genres"
          value={localGenres}
          placeholder="Single-Player, Multi-Player"
          onChange={(value) => {
            setLocalGenres(value)
            onTextChange('genres', value || undefined)
          }}
        />
      )}
      {options?.categories && options.categories.length > 0 ? (
        <label style={{ display: 'grid', gap: 6, fontSize: 13 }}>
          <span style={{ opacity: 0.82 }}>Categories</span>
          <select
            className="filter-select"
            value={localCategories}
            onChange={(e) => {
              setLocalCategories(e.target.value)
              onTextChange('categories', e.target.value || undefined)
            }}
            style={{ height: 36, borderRadius: 10, padding: '0 12px' }}
          >
            <option value="">— any —</option>
            {options.categories.map((c: string) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </label>
      ) : (
        <LabeledInput
          label="Categories"
          value={localCategories}
          placeholder="Triple AAA Games"
          onChange={(value) => {
            setLocalCategories(value)
            onTextChange('categories', value || undefined)
          }}
        />
      )}
      {options?.tags && options.tags.length > 0 ? (
        <ComboInput
          label="Tags"
          value={localTags}
          onChange={(v) => {
            setLocalTags(v)
            onTextChange('tags', v || undefined)
          }}
          options={options.tags}
          placeholder="Indie, Sports"
        />
      ) : (
        <LabeledInput
          label="Tags"
          value={localTags}
          placeholder="Indie, Sports"
          onChange={(value) => {
            setLocalTags(value)
            onTextChange('tags', value || undefined)
          }}
        />
      )}

      <div className="price-grid" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
        <LabeledInput
          label="Min Price"
          value={localMinPrice}
          placeholder="0"
          onChange={(value) => {
            if (!isValidPriceInput(value)) return
            setLocalMinPrice(value)
            onTextChange('minPrice', value || undefined)
          }}
          inputMode="decimal"
        />
        <LabeledInput
          label="Max Price"
          value={localMaxPrice}
          placeholder="60"
          onChange={(value) => {
            if (!isValidPriceInput(value)) return
            setLocalMaxPrice(value)
            onTextChange('maxPrice', value || undefined)
          }}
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

type ComboInputProps = {
  label: string
  value: string
  onChange: (v: string) => void
  options: string[]
  placeholder?: string
}

function ComboInput({ label, value, onChange, options, placeholder = '' }: ComboInputProps) {
  const [open, setOpen] = useState(false)
  const [local, setLocal] = useState(value)

  useEffect(() => setLocal(value), [value])

  // Choose option and close
  const pick = (v: string) => {
    setLocal(v)
    onChange(v)
    setOpen(false)
  }

  // Close dropdown if focus leaves the component
  const handleBlur = (e: any) => {
    const related = e.relatedTarget as Node | null
    if (!related || !e.currentTarget.contains(related)) setOpen(false)
  }

  return (
    <label onBlur={handleBlur} style={{ display: 'grid', gap: 6, fontSize: 13, position: 'relative' }}>
      <span style={{ opacity: 0.82 }}>{label}</span>
      <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
        <input
          className="filter-input"
          value={local}
          onChange={(e) => {
            setLocal(e.target.value)
            onChange(e.target.value)
          }}
          onFocus={() => setOpen(true)}
          
          placeholder={placeholder}
          style={{
            height: 36,
            borderRadius: 10,
            padding: '0 12px',
            flex: 1,
            background: 'rgba(26, 16, 43, 0.95)',
            color: '#f5f2ff',
            border: '1px solid rgba(255, 255, 255, 0.16)',
            boxSizing: 'border-box',
            outline: 'none',
            appearance: 'none',
          }}
        />
        <button
          type="button"
          aria-label="Toggle options"
          onClick={() => setOpen((s) => !s)}
          className="filter-select-toggle"
          style={{ height: 36, borderRadius: 10, padding: '0 10px' }}
        >
          ▾
        </button>
      </div>

      {open && (
        <div className="combo-dropdown" role="listbox">
          <button type="button" className="combo-item" onMouseDown={() => pick('')}>— any —</button>
          {options.map((o) => (
            <button key={o} type="button" className="combo-item" onMouseDown={() => pick(o)}>
              {o}
            </button>
          ))}
        </div>
      )}

      <style jsx>{`
        .filter-select-toggle {
          background: rgba(26, 16, 43, 0.95);
          color: #f5f2ff;
          border: 1px solid rgba(255, 255, 255, 0.24);
          cursor: pointer;
          transition: border-color 0.2s ease, box-shadow 0.2s ease, background-color 0.2s ease;
          padding: 0 10px;
          display: inline-flex;
          align-items: center;
          justify-content: center;
        }
        .filter-select-toggle:hover {
          background: rgba(34, 21, 55, 0.98);
          border-color: rgba(255,255,255,0.34);
        }
        .filter-select-toggle:focus {
          outline: none;
          border-color: rgba(141, 84, 255, 0.92);
          box-shadow: 0 0 0 3px rgba(141, 84, 255, 0.26);
        }

        .combo-dropdown {
          position: absolute;
          z-index: 40;
          top: calc(100% + 6px);
          left: 0;
          right: 0;
          max-height: 220px;
          overflow: auto;
          border-radius: 10px;
          border: 1px solid rgba(255,255,255,0.12);
          background: #26173f;
          box-shadow: 0 6px 18px rgba(0,0,0,0.6);
          padding: 6px;
          display: grid;
        }
        .combo-item {
          text-align: left;
          background: transparent;
          color: #f5f2ff;
          border: none;
          padding: 8px 10px;
          border-radius: 8px;
          cursor: pointer;
        }
        .combo-item:hover { background: rgba(34, 21, 55, 0.9); }
        .combo-item:active { background: rgba(141,84,255,0.12); }
      `}</style>
    </label>
  )
}