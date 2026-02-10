import { useQuery } from 'react-query'
import { couponsAPI } from '../services/api'
import CouponCard from '../components/Coupon/CouponCard'

const SavedCouponsPage = () => {
  const { data, isLoading, error } = useQuery(
    'saved-coupons',
    couponsAPI.getSaved
  )

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="text-center py-8">
        <p className="text-red-500">Erro ao carregar cupões guardados</p>
      </div>
    )
  }

  return (
    <div>
      <h1 className="text-3xl font-bold mb-6">Cupões Guardados</h1>

      {data?.data?.length === 0 ? (
        <div className="text-center py-12">
          <svg
            className="w-24 h-24 text-gray-300 mx-auto mb-4"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"
            />
          </svg>
          <p className="text-gray-500 text-lg mb-4">
            Ainda não guardaste nenhum cupão
          </p>
          <a href="/cupoes" className="btn-primary inline-block">
            Explorar Cupões
          </a>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {data?.data?.map((item) => (
            <CouponCard key={item.id} coupon={item.coupon} />
          ))}
        </div>
      )}
    </div>
  )
}

export default SavedCouponsPage
