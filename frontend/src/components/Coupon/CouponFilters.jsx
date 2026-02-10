import { useState, useEffect } from 'react'
import { useQuery } from 'react-query'
import { storesAPI, categoriesAPI } from '../../services/api'

const CouponFilters = ({ filters, onFilterChange }) => {
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedStore, setSelectedStore] = useState('')
  const [selectedCategory, setSelectedCategory] = useState('')
  const [sortBy, setSortBy] = useState('')

  const { data: stores } = useQuery('stores', storesAPI.getAll)
  const { data: categories } = useQuery('categories', categoriesAPI.getAll)

  useEffect(() => {
    const newFilters = {}
    if (searchTerm) newFilters.search = searchTerm
    if (selectedStore) newFilters.store = selectedStore
    if (selectedCategory) newFilters.category = selectedCategory
    if (sortBy) newFilters.ordering = sortBy

    onFilterChange(newFilters)
  }, [searchTerm, selectedStore, selectedCategory, sortBy])

  return (
    <div className="mb-8 space-y-4">
      {/* Search Bar */}
      <div className="relative">
        <input
          type="text"
          placeholder="Pesquisar cupões..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="input-field pl-12 pr-4 py-4 text-lg shadow-sm"
        />
        <svg
          className="absolute left-4 top-1/2 transform -translate-y-1/2 w-6 h-6 text-gray-400"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
          />
        </svg>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-4">
        <div className="flex flex-wrap gap-3">
          <div className="flex-1 min-w-[200px]">
            <label className="block text-xs font-semibold text-gray-600 mb-2 uppercase tracking-wide">
              Loja
            </label>
            <select
              value={selectedStore}
              onChange={(e) => setSelectedStore(e.target.value)}
              className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent bg-white font-medium transition-all"
            >
              <option value="">Todas as Lojas</option>
              {stores?.data?.map((store) => (
                <option key={store.id} value={store.id}>
                  {store.name}
                </option>
              ))}
            </select>
          </div>

          <div className="flex-1 min-w-[200px]">
            <label className="block text-xs font-semibold text-gray-600 mb-2 uppercase tracking-wide">
              Categoria
            </label>
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent bg-white font-medium transition-all"
            >
              <option value="">Todas as Categorias</option>
              {categories?.data?.map((category) => (
                <option key={category.id} value={category.id}>
                  {category.name}
                </option>
              ))}
            </select>
          </div>

          <div className="flex-1 min-w-[200px]">
            <label className="block text-xs font-semibold text-gray-600 mb-2 uppercase tracking-wide">
              Ordenar
            </label>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent bg-white font-medium transition-all"
            >
              <option value="">Ordenar por...</option>
              <option value="-created_at">Mais Recentes</option>
              <option value="created_at">Mais Antigos</option>
              <option value="-views_count">Mais Vistos</option>
              <option value="-uses_count">Mais Usados</option>
            </select>
          </div>
        </div>
      </div>
    </div>
  )
}

export default CouponFilters
