import { useEffect, useRef, useState } from 'react'
import { X } from 'lucide-react'
import { useDispatch, useSelector } from 'react-redux'
import { CATEGORIES } from '../data/products'
import {
  clearMutationError,
  createProduct,
  updateProduct,
} from '../store/productsSlice'
import { closeProductForm } from '../store/uiSlice'

const EMPTY = {
  name: '',
  price: '',
  category: 'electronics',
  stock: '',
  imageUrl: '',
  description: '',
}

const PRODUCT_CATEGORIES = CATEGORIES.filter((c) => c.id !== 'all')

function toForm(product) {
  if (!product) return EMPTY
  return {
    name: product.name ?? '',
    price: product.price ?? '',
    category: product.category ?? 'electronics',
    stock: product.stock ?? '',
    imageUrl: product.imageUrl ?? '',
    description: product.description ?? product.tagline ?? '',
  }
}

export default function ProductFormModal() {
  const dispatch = useDispatch()
  const { open, mode, product } = useSelector((state) => state.ui.productForm)
  const token = useSelector((state) => state.auth.token)
  const { mutationStatus, mutationError } = useSelector((state) => state.products)

  const [form, setForm] = useState(() => toForm(product))
  const [formError, setFormError] = useState('')
  const firstRef = useRef(null)

  const isEdit = mode === 'edit'
  const saving = mutationStatus === 'loading'
  const visible = open && Boolean(token)

  // App remounts this dialog via a key, so the fields start from the product
  // being edited. The effect only handles focus and stale server errors.
  useEffect(() => {
    if (!open) return
    dispatch(clearMutationError())
    const t = setTimeout(() => firstRef.current?.focus(), 50)
    return () => clearTimeout(t)
  }, [open, dispatch])

  useEffect(() => {
    if (!visible) return
    const onKeyDown = (e) => {
      if (e.key === 'Escape' && !saving) dispatch(closeProductForm())
    }
    document.addEventListener('keydown', onKeyDown)
    return () => document.removeEventListener('keydown', onKeyDown)
  }, [visible, saving, dispatch])

  if (!visible) return null

  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }))

  const submit = async (e) => {
    e.preventDefault()
    setFormError('')

    const name = form.name.trim()
    const price = Number(form.price)
    const stock = form.stock === '' ? 0 : Number(form.stock)

    if (!name) return setFormError('Please enter a product name.')
    if (form.price === '' || !Number.isFinite(price) || price < 0) {
      return setFormError('Price must be a number greater than or equal to 0.')
    }
    if (!Number.isInteger(stock) || stock < 0) {
      return setFormError('Stock must be a whole number greater than or equal to 0.')
    }

    const body = {
      name,
      price,
      category: form.category,
      stock,
      imageUrl: form.imageUrl.trim(),
      description: form.description.trim(),
    }

    const result = isEdit
      ? await dispatch(updateProduct({ id: product.id, body }))
      : await dispatch(createProduct(body))

    const fulfilled = isEdit
      ? updateProduct.fulfilled.match(result)
      : createProduct.fulfilled.match(result)

    if (fulfilled) dispatch(closeProductForm())
  }

  return (
    <div
      className="auth-overlay"
      onClick={() => {
        if (!saving) dispatch(closeProductForm())
      }}
    >
      <div
        className="auth-modal product-modal"
        role="dialog"
        aria-modal="true"
        aria-label={isEdit ? 'Edit product' : 'Add a product'}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="auth-head">
          <div>
            <h2>{isEdit ? 'Edit product' : 'Add a product'}</h2>
            <p className="muted">
              {isEdit
                ? 'Update the details and save your changes.'
                : 'The product is stored in MongoDB and appears in the catalog.'}
            </p>
          </div>
          <button
            type="button"
            className="icon-btn"
            onClick={() => dispatch(closeProductForm())}
            aria-label="Close"
            disabled={saving}
          >
            <X size={18} />
          </button>
        </div>

        <form className="auth-form product-form" onSubmit={submit} noValidate>
          <label className="auth-field">
            <span>Name</span>
            <input
              ref={firstRef}
              type="text"
              value={form.name}
              onChange={set('name')}
              placeholder="Product name"
              disabled={saving}
            />
          </label>

          <div className="form-row">
            <label className="auth-field">
              <span>Price (USD)</span>
              <input
                type="number"
                min="0"
                step="0.01"
                value={form.price}
                onChange={set('price')}
                placeholder="0.00"
                disabled={saving}
              />
            </label>

            <label className="auth-field">
              <span>Stock</span>
              <input
                type="number"
                min="0"
                step="1"
                value={form.stock}
                onChange={set('stock')}
                placeholder="0"
                disabled={saving}
              />
            </label>
          </div>

          <div className="form-row">
            <label className="auth-field">
              <span>Category</span>
              <select value={form.category} onChange={set('category')} disabled={saving}>
                {PRODUCT_CATEGORIES.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.label}
                  </option>
                ))}
              </select>
            </label>

            <label className="auth-field">
              <span>Image URL (optional)</span>
              <input
                type="url"
                value={form.imageUrl}
                onChange={set('imageUrl')}
                placeholder="https://…"
                disabled={saving}
              />
            </label>
          </div>

          <label className="auth-field">
            <span>Description</span>
            <textarea
              rows={3}
              value={form.description}
              onChange={set('description')}
              placeholder="Short description shown on the product card"
              disabled={saving}
            />
          </label>

          {(formError || mutationError) && (
            <p className="auth-error" role="alert">
              {formError || mutationError}
            </p>
          )}

          <div className="form-actions">
            <button
              type="button"
              className="btn-ghost"
              onClick={() => dispatch(closeProductForm())}
              disabled={saving}
            >
              Cancel
            </button>
            <button type="submit" className="btn-primary" disabled={saving}>
              {saving ? 'Saving…' : isEdit ? 'Save changes' : 'Create product'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
