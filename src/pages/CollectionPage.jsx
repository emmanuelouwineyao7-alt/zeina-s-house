import { useCallback, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import ProductCard from '../components/ProductCard.jsx'
import ProductModal from '../components/ProductModal.jsx'
import { SearchIcon } from '../components/Icons.jsx'
import { FAMILIES } from '../data/perfumes.js'
import { useProducts } from '../data/productStore.js'

export default function CollectionPage() {
  const products = useProducts()
  const [search, setSearch] = useState('')
  const [brand, setBrand] = useState('all')
  const [family, setFamily] = useState('all')
  const [sort, setSort] = useState('default')
  const [searchParams, setSearchParams] = useSearchParams()

  const selectedId = Number(searchParams.get('id'))
  const selectedProduct = useMemo(
    () => products.find((perfume) => perfume.id === selectedId) || null,
    [selectedId, products],
  )

  const brands = useMemo(
    () => [...new Set(products.map((perfume) => perfume.brand))].sort(),
    [products],
  )

  const filteredPerfumes = useMemo(() => {
    const term = search.toLowerCase().trim()

    let result = products.filter((perfume) => {
      if (brand !== 'all' && perfume.brand !== brand) return false
      if (family !== 'all' && perfume.family !== family) return false
      if (!term) return true

      return [
        perfume.name,
        perfume.brand,
        perfume.family,
        perfume.description,
      ].some((field) => field.toLowerCase().includes(term))
    })

    if (sort === 'price-asc') result = [...result].sort((a, b) => a.price - b.price)
    if (sort === 'price-desc') result = [...result].sort((a, b) => b.price - a.price)

    return result
  }, [search, brand, family, sort, products])

  const openProduct = useCallback(
    (id) => setSearchParams({ id: String(id) }),
    [setSearchParams],
  )

  const closeModal = useCallback(() => setSearchParams({}), [setSearchParams])

  const resetAllFilters = () => {
    setSearch('')
    setBrand('all')
    setFamily('all')
    setSort('default')
  }

  return (
    <>
      <section className="collection-hero slide-up">
        <div className="container">
          <h1 className="collection-title">Notre Collection Exclusive</h1>
          <p className="collection-desc">Parcourez notre galerie d'essences d'exception, alliant élégance occidentale et mysticisme oriental.</p>
        </div>
      </section>

      <section className="filter-section container" id="filters-container">
        <div className="search-bar-wrapper">
          <SearchIcon className="search-icon" />
          <input
            type="text"
            id="search-input"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Rechercher un parfum, une marque ou une note..."
            aria-label="Rechercher un parfum"
          />
        </div>

        <div className="filters-row">
          <div className="select-wrapper">
            <select
              id="brand-select"
              value={brand}
              onChange={(event) => setBrand(event.target.value)}
              aria-label="Filtrer par marque"
            >
              <option value="all">Toutes les marques</option>
              {brands.map((item) => (
                <option key={item} value={item}>{item}</option>
              ))}
            </select>
          </div>

          <div className="select-wrapper">
            <select
              id="sort-select"
              value={sort}
              onChange={(event) => setSort(event.target.value)}
              aria-label="Trier les parfums"
            >
              <option value="default">Tri par défaut</option>
              <option value="price-asc">Prix : croissant</option>
              <option value="price-desc">Prix : décroissant</option>
            </select>
          </div>
        </div>

        <div className="family-tags" id="family-tags-container">
          <button
            type="button"
            className={`tag-chip${family === 'all' ? ' active' : ''}`}
            onClick={() => setFamily('all')}
          >
            Tous
          </button>
          {FAMILIES.map((item) => (
            <button
              type="button"
              key={item}
              className={`tag-chip${family === item ? ' active' : ''}`}
              onClick={() => setFamily(item)}
            >
              {item}
            </button>
          ))}
        </div>
      </section>

      <section className="products-section container">
        <div className="results-count" id="results-count">
          {filteredPerfumes.length}{' '}
          {filteredPerfumes.length > 1 ? 'produits trouvés' : 'produit trouvé'}
        </div>
        <div className="products-grid" id="products-grid">
          {filteredPerfumes.length === 0 ? (
            <div className="no-results animate-fade">
              <p>Aucun parfum ne correspond à vos critères de recherche.</p>
              <button type="button" className="btn btn-outline" onClick={resetAllFilters}>
                Réinitialiser les filtres
              </button>
            </div>
          ) : (
            filteredPerfumes.map((perfume) => (
              <ProductCard key={perfume.id} product={perfume} onDetail={openProduct} />
            ))
          )}
        </div>
      </section>

      <ProductModal product={selectedProduct} onClose={closeModal} />
    </>
  )
}
