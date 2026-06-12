import { useEffect, useMemo, useRef, useState } from 'react'
import {
  ArrowDown,
  ArrowUpDown,
  Ban,
  ChevronDown,
  FileSpreadsheet,
  Search,
  SlidersHorizontal,
  Trash2,
  UserPlus,
} from 'lucide-react'
import { ClientEditorSheet } from '../../components/business/clients/ClientEditorSheet'
import { useToast } from '../../components/ui/ToastProvider'
import { useBusiness } from '../../context/BusinessContext'
import type { AddBusinessClientInput } from '../../context/BusinessContext'
import {
  clientInitial,
  clientSalesTotal,
  formatClientCreatedDate,
  formatClientSales,
  type BusinessClient,
} from '../../data/business'
import { downloadClientsAsExcel } from '../../lib/exportClientsExcel'
import '../../business/business-clients.css'

type SortKey = 'createdAt-desc' | 'createdAt-asc' | 'name-asc' | 'name-desc'

const SORT_OPTIONS: { value: SortKey; label: string }[] = [
  { value: 'createdAt-desc', label: 'Created at (newest first)' },
  { value: 'createdAt-asc', label: 'Created at (oldest first)' },
  { value: 'name-asc', label: 'Client name (A–Z)' },
  { value: 'name-desc', label: 'Client name (Z–A)' },
]

function sortClients(list: BusinessClient[], sort: SortKey): BusinessClient[] {
  const sorted = [...list]
  sorted.sort((a, b) => {
    if (sort === 'createdAt-desc') {
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    }
    if (sort === 'createdAt-asc') {
      return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
    }
    if (sort === 'name-asc') {
      return a.name.localeCompare(b.name, undefined, { sensitivity: 'base' })
    }
    return b.name.localeCompare(a.name, undefined, { sensitivity: 'base' })
  })
  return sorted
}

function displayValue(value: string): string {
  return value.trim() ? value.trim() : '—'
}

export function BusinessClientsPage() {
  const { clients, addClient, deleteClients, blockClients } = useBusiness()
  const toast = useToast()
  const [query, setQuery] = useState('')
  const [sort, setSort] = useState<SortKey>('createdAt-desc')
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set())
  const [addMenuOpen, setAddMenuOpen] = useState(false)
  const [clientEditorOpen, setClientEditorOpen] = useState(false)
  const addMenuRef = useRef<HTMLDivElement>(null)

  const filteredClients = useMemo(() => {
    const q = query.trim().toLowerCase()
    const matched = q
      ? clients.filter((client) => {
          return (
            client.name.toLowerCase().includes(q) ||
            client.email.toLowerCase().includes(q) ||
            client.phone.toLowerCase().includes(q)
          )
        })
      : clients
    return sortClients(matched, sort)
  }, [clients, query, sort])

  useEffect(() => {
    if (!addMenuOpen) return
    const onPointerDown = (e: MouseEvent) => {
      if (!addMenuRef.current?.contains(e.target as Node)) {
        setAddMenuOpen(false)
      }
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setAddMenuOpen(false)
    }
    document.addEventListener('mousedown', onPointerDown)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('mousedown', onPointerDown)
      document.removeEventListener('keydown', onKey)
    }
  }, [addMenuOpen])

  const allVisibleSelected =
    filteredClients.length > 0 && filteredClients.every((client) => selectedIds.has(client.id))

  const toggleAll = () => {
    if (allVisibleSelected) {
      setSelectedIds((prev) => {
        const next = new Set(prev)
        for (const client of filteredClients) next.delete(client.id)
        return next
      })
      return
    }
    setSelectedIds((prev) => {
      const next = new Set(prev)
      for (const client of filteredClients) next.add(client.id)
      return next
    })
  }

  const toggleOne = (id: string) => {
    setSelectedIds((prev) => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }

  const openAddClient = () => {
    setAddMenuOpen(false)
    setClientEditorOpen(true)
  }

  const handleExportExcel = () => {
    const selected =
      selectedIds.size > 0
        ? filteredClients.filter((client) => selectedIds.has(client.id))
        : filteredClients
    downloadClientsAsExcel(selected)
  }

  const handleSaveClient = (input: AddBusinessClientInput) => {
    addClient(input)
    toast.success('Client added', { message: `${input.name.trim()} is now in your client list.` })
    setClientEditorOpen(false)
  }

  const selectedCount = selectedIds.size

  const handleDeleteSelected = () => {
    const count = selectedIds.size
    deleteClients([...selectedIds])
    toast.success(count === 1 ? 'Client deleted' : `${count} clients deleted`, {
      message: 'They have been removed from your client list.',
    })
    setSelectedIds(new Set())
  }

  const handleBlockSelected = () => {
    const count = selectedIds.size
    blockClients([...selectedIds])
    toast.success(count === 1 ? 'Client blocked' : `${count} clients blocked`, {
      message: 'They can no longer book with your business.',
    })
    setSelectedIds(new Set())
  }

  return (
    <div className="biz-clients" onClick={() => addMenuOpen && setAddMenuOpen(false)}>
      <div className="biz-clients__mesh" aria-hidden />
      <div className="biz-clients__inner">
        <header className="biz-clients__head">
          <div className="biz-clients__title-row">
            <h1 className="biz-clients__title">Clients list</h1>
            <span className="biz-clients__count">{clients.length}</span>
          </div>
          <div className="biz-clients__head-actions">
            <button
              type="button"
              className="biz-clients__btn biz-clients__btn--ghost"
              onClick={handleExportExcel}
            >
              <FileSpreadsheet className="h-4 w-4" aria-hidden />
              Export as Excel
            </button>
            <div className="biz-clients__add-menu" ref={addMenuRef}>
              <button
                type="button"
                className={`biz-clients__btn biz-clients__btn--primary ${addMenuOpen ? 'biz-clients__btn--open' : ''}`}
                aria-expanded={addMenuOpen}
                aria-haspopup="menu"
                onClick={(e) => {
                  e.stopPropagation()
                  setAddMenuOpen((open) => !open)
                }}
              >
                Add
                <ChevronDown className="h-4 w-4" aria-hidden />
              </button>
              {addMenuOpen ? (
                <div
                  className="biz-clients__add-dropdown"
                  role="menu"
                  onClick={(e) => e.stopPropagation()}
                >
                  <button
                    type="button"
                    className="biz-clients__add-dropdown-item"
                    role="menuitem"
                    onClick={openAddClient}
                  >
                    <UserPlus className="h-4 w-4" aria-hidden />
                    Add new client
                  </button>
                </div>
              ) : null}
            </div>
          </div>
        </header>

        <div className="biz-clients__toolbar">
          <label className="biz-clients__search">
            <Search className="biz-clients__search-icon" aria-hidden />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Name, email or phone"
              aria-label="Search clients"
            />
          </label>
          <button type="button" className="biz-clients__tool-btn">
            <SlidersHorizontal className="h-4 w-4" aria-hidden />
            Filters
          </button>
          <div className="biz-clients__sort">
            <div className="biz-clients__sort-wrap">
              <ArrowUpDown className="biz-clients__sort-icon" aria-hidden />
              <select
                className="biz-clients__sort-select"
                value={sort}
                onChange={(e) => setSort(e.target.value as SortKey)}
                aria-label="Sort clients"
              >
                {SORT_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
              <ChevronDown className="biz-clients__sort-chevron" aria-hidden />
            </div>
          </div>
        </div>

        {selectedCount > 0 ? (
          <div className="biz-clients__bulk" role="toolbar" aria-label="Selected client actions">
            <p className="biz-clients__bulk-count">
              {selectedCount} selected
            </p>
            <div className="biz-clients__bulk-actions">
              <button
                type="button"
                className="biz-clients__bulk-btn biz-clients__bulk-btn--block"
                onClick={handleBlockSelected}
              >
                <Ban className="h-4 w-4" aria-hidden />
                Block
              </button>
              <button
                type="button"
                className="biz-clients__bulk-btn biz-clients__bulk-btn--delete"
                onClick={handleDeleteSelected}
              >
                <Trash2 className="h-4 w-4" aria-hidden />
                Delete
              </button>
            </div>
          </div>
        ) : null}

        <div className="biz-clients__table-wrap">
          {filteredClients.length === 0 ? (
            <div className="biz-clients__empty-state">
              <p>No clients match your search.</p>
            </div>
          ) : (
            <table className="biz-clients__table">
              <thead>
                <tr>
                  <th className="biz-clients__th-check" scope="col">
                    <label className="biz-clients__check">
                      <input
                        type="checkbox"
                        checked={allVisibleSelected}
                        onChange={toggleAll}
                        aria-label="Select all clients"
                      />
                    </label>
                  </th>
                  <th className="biz-clients__th-name" scope="col">
                    Client name
                  </th>
                  <th scope="col">Mobile number</th>
                  <th scope="col">Reviews</th>
                  <th scope="col">Sales</th>
                  <th scope="col">
                    <button
                      type="button"
                      className="biz-clients__th-sortable"
                      onClick={() =>
                        setSort((current) =>
                          current === 'createdAt-desc' ? 'createdAt-asc' : 'createdAt-desc',
                        )
                      }
                    >
                      Created at
                      {sort.startsWith('createdAt') ? (
                        sort === 'createdAt-desc' ? (
                          <ArrowDown className="h-4 w-4" aria-hidden />
                        ) : (
                          <ArrowDown className="h-4 w-4 rotate-180" aria-hidden />
                        )
                      ) : null}
                    </button>
                  </th>
                </tr>
              </thead>
              <tbody>
                {filteredClients.map((client) => (
                  <tr
                    key={client.id}
                    className={client.blocked ? 'biz-clients__row--blocked' : undefined}
                  >
                    <td className="biz-clients__td-check">
                      <label className="biz-clients__check">
                        <input
                          type="checkbox"
                          checked={selectedIds.has(client.id)}
                          onChange={() => toggleOne(client.id)}
                          aria-label={`Select ${client.name}`}
                        />
                      </label>
                    </td>
                    <td>
                      <div className="biz-clients__client-cell">
                        <span className="biz-clients__avatar" aria-hidden>
                          {clientInitial(client.name)}
                        </span>
                        <div className="biz-clients__client-text">
                          <p className="biz-clients__client-name">
                            {client.name}
                            {client.blocked ? (
                              <span className="biz-clients__blocked-badge">Blocked</span>
                            ) : null}
                          </p>
                          <p className="biz-clients__client-email">{client.email || '—'}</p>
                        </div>
                      </div>
                    </td>
                    <td className={client.phone ? '' : 'biz-clients__empty-cell'}>
                      {displayValue(client.phone)}
                    </td>
                    <td className="biz-clients__empty-cell">—</td>
                    <td>{formatClientSales(clientSalesTotal(client))}</td>
                    <td>{formatClientCreatedDate(client.createdAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>

      <ClientEditorSheet
        open={clientEditorOpen}
        onClose={() => setClientEditorOpen(false)}
        onSave={handleSaveClient}
      />
    </div>
  )
}
