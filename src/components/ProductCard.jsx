import { useState } from 'react'
import { Check, Heart, Pencil, ShoppingCart, Star, Trash2, X } from 'lucide-react'
import { useDispatch, useSelector } from 'react-redux'
import { formatPrice } from '../data/products'
import { addItem } from '../store/cartSlice'
import { deleteProduct } from '../store/productsSlice'
import { openProductForm } from '../store/uiSlice'

export default function ProductCard({ product }) {
  const dispatch = useDispatch()
  const token = useSelector((state) => state.auth.token)
  const [wished, setWished] = useState(false)
  const [confirming, setConfirming] = useState(false)
  const [deleting, setDeleting] = useState(false)

  const discount = product.originalPrice
    ? Math.round((1 - product.price / product.originalPrice) * 100)
    : 0
  const outOfStock = product.stock === 0

  const handleDelete = async () => {
    setDeleting(true)
    await dispatch(deleteProduct(product.id))
    setDeleting(false)
    setConfirming(false)
  }

  return (
    <article className="card">
      <div
        className="card-media"
        style={{
          background: `linear-gradient(135deg, ${product.gradient[0]}, ${product.gradient[1]})`,
        }}
      >
        {product.badge && (
          <span className={`badge badge-${product.badge.toLowerCase().replace(' ', '-')}`}>
            {product.badge}
          </span>
        )}
        <button
          type="button"
          className={`wishlist ${wished ? 'active' : ''}`}
          onClick={() => setWished((w) => !w)}
          aria-label={wished ? 'Remove from wishlist' : 'Add to wishlist'}
        >
          <Heart size={18} fill={wished ? 'currentColor' : 'none'} />
        </button>

        {/* Management actions are only rendered for authenticated users. */}
        {token && (
          <div className="card-manage">
            <button
              type="button"
              className="card-action"
              onClick={() => dispatch(openProductForm(product))}
              aria-label={`Edit ${product.name}`}
              title="Edit product"
            >
              <Pencil size={14} />
            </button>
            <button
              type="button"
              className="card-action danger"
              onClick={() => setConfirming(true)}
              aria-label={`Delete ${product.name}`}
              title="Delete product"
            >
              <Trash2 size={14} />
            </button>
          </div>
        )}

        {confirming && (
          <div
            className="card-confirm"
            role="alertdialog"
            aria-label={`Delete ${product.name}?`}
          >
            <span>Delete this product?</span>
            <div className="card-confirm-actions">
              <button
                type="button"
                className="confirm-yes"
                onClick={handleDelete}
                disabled={deleting}
              >
                <Check size={14} /> {deleting ? 'Deleting…' : 'Confirm'}
              </button>
              <button
                type="button"
                className="confirm-no"
                onClick={() => setConfirming(false)}
                disabled={deleting}
              >
                <X size={14} /> Cancel
              </button>
            </div>
          </div>
        )}

        {product.imageUrl ? (
          <img className="card-img" src={product.imageUrl} alt={product.name} loading="lazy" />
        ) : (
          <span className="card-emoji" aria-hidden="true">
            {product.emoji}
          </span>
        )}
      </div>

      <div className="card-body">
        <span className="card-category">{product.category}</span>
        <h3 className="card-title">{product.name}</h3>
        <p className="card-tagline">{product.tagline}</p>
        {product.rating != null && (
          <div className="card-rating">
            <Star size={14} fill="currentColor" />
            <strong>{product.rating.toFixed(1)}</strong>
            {product.reviews != null && (
              <span className="muted">({product.reviews.toLocaleString()})</span>
            )}
          </div>
        )}
        <div className="card-footer">
          <div className="price">
            <strong>{formatPrice(product.price)}</strong>
            {product.originalPrice && <s>{formatPrice(product.originalPrice)}</s>}
            {discount > 0 && <span className="save-chip">−{discount}%</span>}
          </div>
          <button
            type="button"
            className="add-btn"
            onClick={() => dispatch(addItem(product.id))}
            disabled={outOfStock}
          >
            <ShoppingCart size={15} /> {outOfStock ? 'Sold out' : 'Add'}
          </button>
        </div>
      </div>
    </article>
  )
}
