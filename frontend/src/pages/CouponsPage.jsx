import { useState } from 'react'
import { useQuery } from 'react-query'
import { couponsAPI } from '../services/api'
import CouponCard from '../components/Coupon/CouponCard'
import CouponFilters from '../components/Coupon/CouponFilters'

const CouponsPage = () => {
  const [filters, setFilters] = useState({})

  const { data, isLoading, error } = useQuery(
    ['coupons', filters],
    () => couponsAPI.getAll(filters),
    { keepPreviousData: true }
  )

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen">
        <div className="relative">
          <div className="animate-spin rounded-full h-16 w-16 border-4 border-primary/20 border-t-primary"></div>
          <div className="absolute inset-0 flex items-center justify-center">
            <svg
              className="w-8 h-8 text-primary animate-pulse"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z"
              />
            </svg>
          </div>
        </div>
        <p className="mt-6 text-gray-600 font-medium">A carregar cupões...</p>
      </div>
    )
  }

  if (error) {
    return (
      <div className="text-center py-8">
        <p className="text-red-500">Erro ao carregar cupões</p>
      </div>
    )
  }

  return (
    <div>
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-4xl font-bold text-gray-900 mb-2">Cupões Disponíveis</h1>
        <p className="text-gray-600 text-lg">
          {data?.data?.count ? (
            <>
              Encontrados <span className="font-bold text-primary">{data.data.count}</span> cupões disponíveis
            </>
          ) : (
            'Descubra os melhores descontos'
          )}
        </p>
      </div>

      <CouponFilters filters={filters} onFilterChange={setFilters} />

      {/* Coupons Grid */}
      {data?.data?.results && data.data.results.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {data.data.results.map((coupon) => (
            <CouponCard key={coupon.id} coupon={coupon} />
          ))}
        </div>
      ) : (
        <div className="text-center py-20 bg-white rounded-2xl border border-gray-100">
          <svg
            className="w-24 h-24 text-gray-300 mx-auto mb-6"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={1.5}
              d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z"
            />
          </svg>
          <p className="text-gray-500 text-xl font-medium mb-2">
            Nenhum cupão encontrado
          </p>
          <p className="text-gray-400">
            Tente ajustar os filtros para encontrar mais cupões
          </p>
        </div>
      )}

      {/* Pagination */}
      {data?.data?.next && (
        <div className="mt-12 text-center">
          <button className="btn-primary px-8 py-4 text-lg">
            Carregar Mais Cupões
          </button>
        </div>
      )}
    </div>
  )
}

export default CouponsPage
