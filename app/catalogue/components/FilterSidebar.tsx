'use client'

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
        value={values.genres}
        placeholder="Single-Player, Multi-Player"
        onChange={(value) => onTextChange('genres', value)}
      />
      <LabeledInput
        label="Categories"
        value={values.categories}
        placeholder="Triple AAA Games"
        onChange={(value) => onTextChange('categories', value)}
      />
      <LabeledInput
        label="Tags"
        value={values.tags}
        placeholder="Indie, Sports"
        onChange={(value) => onTextChange('tags', value)}
      />

      <div className="price-grid" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
        <LabeledInput
          label="Min Price"
          value={values.minPrice}
          placeholder="0"
          onChange={(value) => onTextChange('minPrice', value)}
          inputMode="decimal"
        />
        <LabeledInput
          label="Max Price"
          value={values.maxPrice}
          placeholder="60"
          onChange={(value) => onTextChange('maxPrice', value)}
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