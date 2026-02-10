import { useParams, useNavigate } from 'react-router-dom'
import { useQuery, useMutation, useQueryClient } from 'react-query'
import { couponsAPI } from '../services/api'
import { useAuth } from '../contexts/AuthContext'
import toast from 'react-hot-toast'
import { formatDistanceToNow } from 'date-fns'
import { pt } from 'date-fns/locale'

const CouponDetailPage = () => {
  const { id } = useParams()
  const navigate = useNavigate()
  const { isAuthenticated } = useAuth()
  const queryClient = useQueryClient()

  const { data, isLoading } = useQuery(
    ['coupon', id],
    () => couponsAPI.getById(id)
  )

  const saveMutation = useMutation(
    () => couponsAPI.save(id),
    {
      onSuccess: () => {
        queryClient.invalidateQueries(['coupon', id])
        queryClient.invalidateQueries('saved-coupons')
      },
    }
  )

  const useMutationHook = useMutation(
    () => couponsAPI.use(id),
    {
      onSuccess: () => {
        queryClient.invalidateQueries(['coupon', id])
        toast.success('Cupão marcado como usado!')
      },
    }
  )

  const handleSave = () => {
    if (!isAuthenticated) {
      navigate('/login')
      return
    }
    saveMutation.mutate()
  }

  const handleUse = () => {
    if (!isAuthenticated) {
      navigate('/login')
      return
    }
    useMutationHook.mutate()
  }

  const handleCopyCode = () => {
    if (data?.data?.code) {
      navigator.clipboard.writeText(data.data.code)
      toast.success('Código copiado!')
    }
  }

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
        <p className="mt-6 text-gray-600 font-medium">A carregar cupão...</p>
      </div>
    )
  }

  const coupon = data?.data

  if (!coupon) {
    return (
      <div className="text-center py-8">
        <p className="text-red-500">Cupão não encontrado</p>
      </div>
    )
  }

  const getExpiryText = () => {
    if (coupon.days_until_expiry) {
      return `Expira em ${coupon.days_until_expiry} dias`
    }
    if (coupon.valid_until) {
      return `Expira ${formatDistanceToNow(new Date(coupon.valid_until), {
        addSuffix: true,
        locale: pt,
      })}`
    }
    return 'Válido'
  }

  return (
    <div className="max-w-4xl mx-auto">
      <button
        onClick={() => navigate(-1)}
        className="mb-6 text-gray-600 hover:text-primary flex items-center gap-2 font-medium transition-colors group"
      >
        <svg
          className="w-5 h-5 group-hover:-translate-x-1 transition-transform"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M15 19l-7-7 7-7"
          />
        </svg>
        Voltar
      </button>

      <div className="bg-white rounded-2xl shadow-xl overflow-hidden border border-gray-100">
        {/* Image */}
        {coupon.image_url_display && (
          <div className="relative h-80 md:h-96 overflow-hidden bg-gradient-to-br from-primary/10 to-primary/5">
            <img
              src={coupon.image_url_display}
              alt={coupon.title}
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent"></div>
            
            {/* Badges Overlay */}
            <div className="absolute top-6 left-6 right-6 flex justify-between items-start">
              {coupon.is_promo && (
                <span className="bg-primary text-white px-4 py-2 rounded-full text-sm font-bold shadow-lg backdrop-blur-sm">
                  Promo
                </span>
              )}
              {coupon.discount_display && (
                <span className="bg-gradient-to-r from-primary to-primary-dark text-white px-5 py-2.5 rounded-full text-lg font-bold shadow-lg backdrop-blur-sm">
                  {coupon.discount_display}
                </span>
              )}
            </div>
          </div>
        )}

        <div className="p-8">
          {/* Badges */}
          <div className="flex flex-wrap items-center gap-3 mb-6">
            {coupon.store && (
              <span className="bg-gray-100 text-gray-700 px-4 py-2 rounded-full text-sm font-medium">
                {coupon.store.name}
              </span>
            )}
            {coupon.category && (
              <span
                className="px-4 py-2 rounded-full text-sm font-medium text-white shadow-md"
                style={{ backgroundColor: coupon.category.color }}
              >
                {coupon.category.name}
              </span>
            )}
            <span className="bg-gradient-to-r from-orange-100 to-orange-50 text-orange-700 px-4 py-2 rounded-full text-sm font-semibold border border-orange-200">
              {getExpiryText()}
            </span>
          </div>

          {/* Title and Description */}
          <h1 className="text-4xl md:text-5xl font-bold mb-4 text-gray-900 leading-tight">
            {coupon.title}
          </h1>
          <p className="text-lg text-gray-600 mb-8 leading-relaxed">
            {coupon.description}
          </p>

          {/* Coupon Code */}
          {coupon.code && (
            <div className="bg-gradient-to-br from-gray-50 to-gray-100 border-2 border-dashed border-gray-300 p-6 rounded-2xl mb-8">
              <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
                <div className="flex-1">
                  <p className="text-sm font-medium text-gray-600 mb-2 uppercase tracking-wide">
                    Código do Cupão
                  </p>
                  <p className="text-4xl font-bold font-mono text-gray-900 tracking-wider">
                    {coupon.code}
                  </p>
                </div>
                <button
                  onClick={handleCopyCode}
                  className="btn-primary flex items-center gap-2 whitespace-nowrap"
                >
                  <svg
                    className="w-5 h-5"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z"
                    />
                  </svg>
                  Copiar Código
                </button>
              </div>
            </div>
          )}

          {/* Stats */}
          <div className="grid grid-cols-3 gap-4 mb-8">
            <div className="bg-gradient-to-br from-blue-50 to-blue-100 rounded-xl p-6 text-center border border-blue-200">
              <div className="inline-flex items-center justify-center w-12 h-12 bg-blue-500 rounded-full mb-3">
                <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                </svg>
              </div>
              <div className="text-3xl font-bold text-blue-700 mb-1">
                {coupon.views_count || 0}
              </div>
              <div className="text-sm font-medium text-blue-600">Visualizações</div>
            </div>
            <div className="bg-gradient-to-br from-green-50 to-green-100 rounded-xl p-6 text-center border border-green-200">
              <div className="inline-flex items-center justify-center w-12 h-12 bg-green-500 rounded-full mb-3">
                <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <div className="text-3xl font-bold text-green-700 mb-1">
                {coupon.uses_count || 0}
              </div>
              <div className="text-sm font-medium text-green-600">Utilizações</div>
            </div>
            <div className="bg-gradient-to-br from-purple-50 to-purple-100 rounded-xl p-6 text-center border border-purple-200">
              <div className="inline-flex items-center justify-center w-12 h-12 bg-purple-500 rounded-full mb-3">
                <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
              </div>
              <div className="text-3xl font-bold text-purple-700 mb-1">Manual</div>
              <div className="text-sm font-medium text-purple-600">Fonte</div>
            </div>
          </div>

          {/* How to Use */}
          <div className="bg-gradient-to-br from-orange-50 to-amber-50 border-2 border-orange-200 rounded-2xl p-6 mb-8">
            <div className="flex items-start gap-4">
              <div className="flex-shrink-0">
                <div className="w-12 h-12 bg-orange-500 rounded-full flex items-center justify-center">
                  <svg
                    className="w-6 h-6 text-white"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                    />
                  </svg>
                </div>
              </div>
              <div className="flex-1">
                <h3 className="font-bold text-orange-900 mb-2 text-lg">
                  Como usar este cupão
                </h3>
                <p className="text-orange-800 leading-relaxed">
                  {coupon.code
                    ? 'Copia o código acima e insere-o no checkout da loja online ou apresenta-o no supermercado.'
                    : 'Apresenta este cupão no estabelecimento para usufruir do desconto.'}
                </p>
              </div>
            </div>
          </div>

          {/* Actions */}
          <div className="flex flex-col sm:flex-row gap-4">
            <button
              onClick={handleSave}
              className={`flex-1 py-4 px-6 rounded-xl font-semibold transition-all duration-300 flex items-center justify-center gap-2 ${
                coupon.is_saved
                  ? 'bg-gradient-to-r from-red-500 to-red-600 text-white hover:from-red-600 hover:to-red-700 shadow-lg hover:shadow-xl transform hover:scale-105'
                  : 'bg-white text-primary border-2 border-primary hover:bg-gray-50 hover:shadow-md'
              }`}
            >
              <svg
                className={`w-5 h-5 ${coupon.is_saved ? '' : 'hidden'}`}
                fill="currentColor"
                viewBox="0 0 24 24"
              >
                <path d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
              </svg>
              <svg
                className={`w-5 h-5 ${coupon.is_saved ? 'hidden' : ''}`}
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
              </svg>
              {coupon.is_saved ? 'Remover dos Guardados' : 'Guardar Cupão'}
            </button>
            <button
              onClick={handleUse}
              className="btn-primary flex-1 flex items-center justify-center gap-2"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              Usar Cupão
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

export default CouponDetailPage
