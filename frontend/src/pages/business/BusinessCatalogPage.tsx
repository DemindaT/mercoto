import { useEffect, useMemo, useRef, useState } from 'react'
import {
  ArrowDownUp,
  ChevronDown,
  FolderPlus,
  MoreVertical,
  Plus,
  Search,
  SlidersHorizontal,
} from 'lucide-react'
import { CategoryEditorSheet } from '../../components/business/catalog/CategoryEditorSheet'
import { ServiceEditorSheet } from '../../components/business/catalog/ServiceEditorSheet'
import { useToast } from '../../components/ui/ToastProvider'
import { useBusiness } from '../../context/BusinessContext'
import {
  formatServiceDuration,
  formatServicePriceRange,
  type BusinessService,
  type ServiceCategoryId,
} from '../../data/business'
import '../../business/business-catalog.css'

type CategoryFilter = 'all' | ServiceCategoryId
type EditorMode = 'add' | 'edit'

export function BusinessCatalogPage() {
  const { services, serviceCategories, addService, updateService, deleteService, addCategory } =
    useBusiness()
  const toast = useToast()
  const [query, setQuery] = useState('')
  const [activeCategory, setActiveCategory] = useState<CategoryFilter>('all')
  const [editorOpen, setEditorOpen] = useState(false)
  const [editorMode, setEditorMode] = useState<EditorMode>('add')
  const [editingService, setEditingService] = useState<BusinessService | null>(null)
  const [categoryEditorOpen, setCategoryEditorOpen] = useState(false)
  const [categoryDuplicateError, setCategoryDuplicateError] = useState('')
  const [addMenuOpen, setAddMenuOpen] = useState(false)
  const addMenuRef = useRef<HTMLDivElement>(null)

  const categoryLabel = useMemo(() => {
    const map = new Map(serviceCategories.map((c) => [c.id, c.label]))
    return (id: ServiceCategoryId) => map.get(id) ?? id
  }, [serviceCategories])

  const openAddService = () => {
    setAddMenuOpen(false)
    setEditorMode('add')
    setEditingService(null)
    setEditorOpen(true)
  }

  const openAddCategory = () => {
    setAddMenuOpen(false)
    setCategoryDuplicateError('')
    setCategoryEditorOpen(true)
  }

  const openEdit = (service: BusinessService) => {
    setEditorMode('edit')
    setEditingService(service)
    setEditorOpen(true)
  }

  const closeEditor = () => {
    setEditorOpen(false)
    setEditingService(null)
  }

  const closeCategoryEditor = () => {
    setCategoryEditorOpen(false)
    setCategoryDuplicateError('')
  }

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

  const filteredServices = useMemo(() => {
    const q = query.trim().toLowerCase()
    return services.filter((service) => {
      if (activeCategory !== 'all' && service.category !== activeCategory) return false
      if (!q) return true
      return (
        service.name.toLowerCase().includes(q) ||
        categoryLabel(service.category).toLowerCase().includes(q)
      )
    })
  }, [services, query, activeCategory, categoryLabel])

  const categoryCounts = useMemo(() => {
    const counts = new Map<ServiceCategoryId, number>()
    for (const service of services) {
      counts.set(service.category, (counts.get(service.category) ?? 0) + 1)
    }
    return counts
  }, [services])

  const grouped = useMemo(() => {
    const groups = new Map<ServiceCategoryId, BusinessService[]>()
    for (const service of filteredServices) {
      const list = groups.get(service.category) ?? []
      list.push(service)
      groups.set(service.category, list)
    }
    return serviceCategories
      .filter((c) => groups.has(c.id))
      .map((c) => ({
        id: c.id,
        label: c.label,
        items: groups.get(c.id) ?? [],
      }))
  }, [filteredServices, serviceCategories])

  const handleSave = (values: Omit<BusinessService, 'id'>) => {
    if (editorMode === 'edit' && editingService) {
      updateService(editingService.id, values)
      toast.success('Service updated', { message: `“${values.name}” has been saved.` })
    } else {
      addService(values)
      toast.success('Service added', { message: `“${values.name}” is now on your menu.` })
    }
    closeEditor()
  }

  const handleDelete = () => {
    if (editingService) {
      deleteService(editingService.id)
      toast.success('Service deleted', {
        message: `“${editingService.name}” was removed from your menu.`,
      })
      closeEditor()
    }
  }

  const handleSaveCategory = (label: string) => {
    const duplicate = serviceCategories.some((c) => c.label.toLowerCase() === label.toLowerCase())
    if (duplicate) {
      setCategoryDuplicateError('A category with this name already exists.')
      toast.error('Category already exists', {
        message: `“${label}” is already in your categories.`,
      })
      return
    }
    addCategory(label)
    toast.success('Category added', { message: `“${label}” has been created.` })
    closeCategoryEditor()
  }

  return (
    <div className="biz-menu" onClick={() => addMenuOpen && setAddMenuOpen(false)}>
      <div className="biz-menu__mesh" aria-hidden />
      <div className="biz-menu__inner">
        <header className="biz-menu__head">
          <div>
            <h1 className="biz-menu__title">Service menu</h1>
            <p className="biz-menu__desc">
              View and manage the services offered by your business.{' '}
              <button type="button" className="biz-menu__learn">
                Learn more
              </button>
            </p>
          </div>
          <div className="biz-menu__head-actions">
            <div className="biz-menu__add-menu" ref={addMenuRef}>
              <button
                type="button"
                className={`biz-menu__btn biz-menu__btn--primary ${addMenuOpen ? 'biz-menu__btn--open' : ''}`}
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
                  className="biz-menu__add-dropdown"
                  role="menu"
                  onClick={(e) => e.stopPropagation()}
                >
                  <button type="button" className="biz-menu__add-dropdown-item" role="menuitem" onClick={openAddService}>
                    <Plus className="h-4 w-4" aria-hidden />
                    Add service
                  </button>
                  <button type="button" className="biz-menu__add-dropdown-item" role="menuitem" onClick={openAddCategory}>
                    <FolderPlus className="h-4 w-4" aria-hidden />
                    Add category
                  </button>
                </div>
              ) : null}
            </div>
          </div>
        </header>

        <div className="biz-menu__toolbar">
          <label className="biz-menu__search">
            <Search className="biz-menu__search-icon" aria-hidden />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search service name"
              aria-label="Search service name"
            />
          </label>
          <button type="button" className="biz-menu__tool-btn">
            <SlidersHorizontal className="h-4 w-4" aria-hidden />
            Filters
          </button>
          <button type="button" className="biz-menu__tool-btn biz-menu__tool-btn--order">
            <ArrowDownUp className="h-4 w-4" aria-hidden />
            Manage order
          </button>
        </div>

        <div className="biz-menu__layout">
          <aside className="biz-menu__categories" aria-label="Service categories">
            <p className="biz-menu__categories-title">Categories</p>
            <ul className="biz-menu__category-list">
              <li>
                <button
                  type="button"
                  className={`biz-menu__category ${activeCategory === 'all' ? 'biz-menu__category--active' : ''}`}
                  onClick={() => setActiveCategory('all')}
                >
                  <span>All categories</span>
                  <span className="biz-menu__category-count">{services.length}</span>
                </button>
              </li>
              {serviceCategories.map((c) => (
                <li key={c.id}>
                  <button
                    type="button"
                    className={`biz-menu__category ${activeCategory === c.id ? 'biz-menu__category--active' : ''}`}
                    onClick={() => setActiveCategory(c.id)}
                  >
                    <span>{c.label}</span>
                    <span className="biz-menu__category-count">{categoryCounts.get(c.id) ?? 0}</span>
                  </button>
                </li>
              ))}
            </ul>
            <button type="button" className="biz-menu__add-category" onClick={openAddCategory}>
              Add category
            </button>
          </aside>

          <div className="biz-menu__services">
            {grouped.length === 0 ? (
              <div className="biz-menu__empty">
                <p>No services match your search.</p>
                <button type="button" className="biz-menu__btn biz-menu__btn--primary" onClick={openAddService}>
                  Add service
                </button>
              </div>
            ) : (
              grouped.map((group) => (
                <section key={group.id} className="biz-menu__group">
                  <div className="biz-menu__group-head">
                    <h2>{group.label}</h2>
                    <button type="button" className="biz-menu__group-actions">
                      Actions
                      <ChevronDown className="h-4 w-4" aria-hidden />
                    </button>
                  </div>
                  <ul className="biz-menu__service-list">
                    {group.items.map((service) => {
                      const priceLabel = formatServicePriceRange(service)
                      return (
                        <li key={service.id}>
                          <button
                            type="button"
                            className="biz-menu__service-card"
                            onClick={() => openEdit(service)}
                          >
                            <span className="biz-menu__service-accent" aria-hidden />
                            <div className="biz-menu__service-body">
                              <div className="biz-menu__service-main">
                                <p className="biz-menu__service-name">{service.name}</p>
                                <p className="biz-menu__service-duration">
                                  {formatServiceDuration(service.durationMin)}
                                </p>
                              </div>
                              <div className="biz-menu__service-side">
                                {priceLabel ? (
                                  <span className="biz-menu__service-price">{priceLabel}</span>
                                ) : (
                                  <span className="biz-menu__service-no-price">No price set</span>
                                )}
                                <span className="biz-menu__service-menu" aria-hidden>
                                  <MoreVertical className="h-4 w-4" />
                                </span>
                              </div>
                            </div>
                          </button>
                        </li>
                      )
                    })}
                  </ul>
                </section>
              ))
            )}
          </div>
        </div>
      </div>

      <ServiceEditorSheet
        open={editorOpen}
        mode={editorMode}
        service={editingService}
        onClose={closeEditor}
        onSave={handleSave}
        onDelete={editorMode === 'edit' ? handleDelete : undefined}
      />

      <CategoryEditorSheet
        open={categoryEditorOpen}
        onClose={closeCategoryEditor}
        onSave={handleSaveCategory}
        duplicateError={categoryDuplicateError}
      />
    </div>
  )
}
