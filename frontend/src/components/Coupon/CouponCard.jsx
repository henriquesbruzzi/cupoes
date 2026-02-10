import { Link } from 'react-router-dom'
import { formatDistanceToNow } from 'date-fns'
import { pt } from 'date-fns/locale'

const CouponCard = ({ coupon }) => {
  const getExpiryText = () => {
    if (coupon.days_until_expiry) {
      return `${coupon.days_until_expiry} dias`
    }
    if (coupon.valid_until) {
      return formatDistanceToNow(new Date(coupon.valid_until), {
        addSuffix: true,
        locale: pt,
      })
    }
    return 'Válido'
  }

  return (
    <Link to={`/cupoes/${coupon.id}`}>
      <div className="group bg-white rounded-xl shadow-sm hover:shadow-xl transition-all duration-300 overflow-hidden border border-gray-100 hover:border-primary/20 cursor-pointer transform hover:-translate-y-1">
        {/* Image Section */}
        <div className="relative h-48 bg-gradient-to-br from-primary/10 to-primary/5 overflow-hidden">
          {coupon.image_url_display ? (
            <img
              src={coupon.image_url_display}
              alt={coupon.title}
              className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center">
              <svg
                className="w-20 h-20 text-primary/30"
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
            </div>
          )}
          
          {/* Badges Overlay */}
          <div className="absolute top-0 left-0 right-0 p-3 flex justify-between items-start">
            {coupon.is_promo && (
              <span className="bg-primary text-white px-3 py-1.5 rounded-full text-xs font-bold shadow-lg backdrop-blur-sm">
                Promo
              </span>
            )}
            {coupon.discount_display && (
              <span className="bg-gradient-to-r from-primary to-primary-dark text-white px-4 py-1.5 rounded-full text-sm font-bold shadow-lg backdrop-blur-sm">
                {coupon.discount_display}
              </span>
            )}
          </div>

          {/* Category Badge Bottom Left */}
          {coupon.category && (
            <span
              className="absolute bottom-3 left-3 px-3 py-1.5 rounded-full text-xs font-semibold text-white shadow-lg backdrop-blur-sm"
              style={{ backgroundColor: coupon.category.color }}
            >
              {coupon.category.name}
            </span>
          )}
        </div>

        {/* Content Section */}
        <div className="p-5">
          {/* Store Name */}
          {coupon.store && (
            <div className="text-xs font-medium text-gray-500 mb-2 uppercase tracking-wide">
              {coupon.store.name}
            </div>
          )}

          {/* Title */}
          <h3 className="font-bold text-lg text-gray-900 mb-2 line-clamp-2 group-hover:text-primary transition-colors">
            {coupon.title}
          </h3>

          {/* Description */}
          <p className="text-sm text-gray-600 line-clamp-2 mb-4 leading-relaxed">
            {coupon.description}
          </p>

          {/* Code Badge */}
          {coupon.code && (
            <div className="mb-4">
              <span className="inline-flex items-center gap-2 bg-gray-100 text-gray-700 px-3 py-1.5 rounded-lg text-sm font-mono font-semibold">
                <svg
                  className="w-4 h-4"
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
                {coupon.code}
              </span>
            </div>
          )}

          {/* Footer Info */}
          <div className="flex items-center justify-between pt-4 border-t border-gray-100">
            <div className="flex items-center gap-4 text-xs text-gray-500">
              <span className="flex items-center gap-1.5">
                <svg
                  className="w-4 h-4 text-gray-400"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
                  />
                </svg>
                {getExpiryText()}
              </span>
              <span className="flex items-center gap-1.5">
                <svg
                  className="w-4 h-4 text-gray-400"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
                  />
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"
                  />
                </svg>
                {coupon.views_count || 0}
              </span>
            </div>

            {/* Arrow Icon */}
            <div className="text-primary opacity-0 group-hover:opacity-100 transition-opacity">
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
                  d="M9 5l7 7-7 7"
                />
              </svg>
            </div>
          </div>
        </div>
      </div>
    </Link>
  )
}

export default CouponCard
