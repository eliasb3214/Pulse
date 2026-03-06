'use client'

import { useEffect, useState } from 'react'
import styles from './FilterSidebar.module.css'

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
    <aside className={styles.filterCard}>
      <h3 className={styles.heading}>Filters</h3>

      <ComboInput
        label="Genres"
        value={localGenres}
        onChange={(v) => {
          setLocalGenres(v)
          onTextChange('genres', v || undefined)
        }}
        options={options?.genres ?? []}
        isLoadingOptions={options !== undefined && options.genres === undefined}
        placeholder="Single-Player, Multi-Player"
      />
      {options?.categories && options.categories.length > 0 ? (
        <label className={styles.labeled}>
          <span className={styles.labelText}>Categories</span>
          <select
            className={styles.filterSelect}
            value={localCategories}
            onChange={(e) => {
              setLocalCategories(e.target.value)
              onTextChange('categories', e.target.value || undefined)
            }}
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
      <ComboInput
        label="Tags"
        value={localTags}
        onChange={(v) => {
          setLocalTags(v)
          onTextChange('tags', v || undefined)
        }}
        options={options?.tags ?? []}
        isLoadingOptions={options !== undefined && options.tags === undefined}
        placeholder="Indie, Sports"
      />

      <div className={styles.priceGrid}>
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
    <label className={styles.filterLabel}>
      <span className={styles.labelText}>{label}</span>
      <input className={styles.filterInput} value={value} onChange={(event) => onChange(event.target.value)} placeholder={placeholder} inputMode={inputMode} />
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
    <label className={styles.filterCheckboxRow}>
      <input type="checkbox" checked={checked} onChange={(event) => onChange(event.target.checked)} />
      <span className={styles.labelText}>{label}</span>
    </label>
  )
}

type ComboInputProps = {
  label: string
  value: string
  onChange: (v: string) => void
  options: string[]
  placeholder?: string
  isLoadingOptions?: boolean
}

function ComboInput({ label, value, onChange, options, placeholder = '', isLoadingOptions = false }: ComboInputProps) {
  const [open, setOpen] = useState(false)
  const [local, setLocal] = useState(value)
  const hasOptions = options.length > 0

  useEffect(() => setLocal(value), [value])
  useEffect(() => {
    if (!hasOptions) {
      setOpen(false)
    }
  }, [hasOptions])

  // Choose option and close
  const pick = (v: string) => {
    setLocal(v)
    onChange(v)
    setOpen(false)
  }

  // Close dropdown if focus leaves the component
  const handleBlur = (e: React.FocusEvent<HTMLLabelElement>) => {
    const related = e.relatedTarget as Node | null
    if (!related || !e.currentTarget.contains(related)) setOpen(false)
  }

  return (
    <label onBlur={handleBlur} className={styles.labeled}>
      <span className={styles.labelText}>{label}</span>
      <div className={styles.comboRow}>
        <input className={styles.filterInput} value={local} onChange={(e) => { setLocal(e.target.value); onChange(e.target.value) }} onFocus={() => { if (hasOptions) setOpen(true) }} placeholder={placeholder} />
        <button type="button" aria-label="Toggle options" onClick={() => { if (hasOptions) setOpen((s) => !s) }} className={styles.filterSelectToggle} disabled={!hasOptions}>▾</button>
      </div>
      {isLoadingOptions && !hasOptions ? <span className={styles.comboHint}>Loading options...</span> : null}

      {open && hasOptions && (
        <div className={styles.comboDropdown} role="listbox">
          <button type="button" className={styles.comboItem} onMouseDown={() => pick('')}>— any —</button>
          {options.map((o) => (
            <button key={o} type="button" className={styles.comboItem} onMouseDown={() => pick(o)}>{o}</button>
          ))}
        </div>
      )}
    </label>
  )
}