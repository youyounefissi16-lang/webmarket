import { createAsyncThunk, createSlice } from '@reduxjs/toolkit'
import {
  createProduct as createProductRequest,
  deleteProduct as deleteProductRequest,
  listProducts,
  updateProduct as updateProductRequest,
} from '../api/products'
import { errorMessage } from '../api/client'
import { logout } from './authSlice'
import { closeProductForm } from './uiSlice'
import { normalizeProduct } from '../lib/normalizeProduct'
import { products as sampleProducts } from '../data/products'

export const fetchProducts = createAsyncThunk(
  'products/fetch',
  async (_, { rejectWithValue }) => {
    try {
      const data = await listProducts()
      return { items: (data ?? []).map(normalizeProduct), usingFallback: false }
    } catch (err) {
      // Keep the storefront usable when the API is unreachable.
      return rejectWithValue({
        message: errorMessage(err),
        items: sampleProducts.map(normalizeProduct),
      })
    }
  }
)

// Wraps a write request: injects the JWT, and signs the user out when the token
// has expired so the UI can ask them to authenticate again.
function mutationThunk(type, run) {
  return createAsyncThunk(type, async (arg, { getState, dispatch, rejectWithValue }) => {
    const token = getState().auth.token
    if (!token) return rejectWithValue('Please sign in to manage products.')

    try {
      return await run(arg, token)
    } catch (err) {
      if (err.status === 401) {
        dispatch(logout())
        dispatch(closeProductForm())
        return rejectWithValue('Your session expired. Please sign in again.')
      }
      return rejectWithValue(errorMessage(err))
    }
  })
}

export const createProduct = mutationThunk('products/create', async (body, token) => {
  const data = await createProductRequest(body, token)
  return normalizeProduct(data)
})

export const updateProduct = mutationThunk('products/update', async ({ id, body }, token) => {
  const data = await updateProductRequest(id, body, token)
  return normalizeProduct(data)
})

export const deleteProduct = mutationThunk('products/delete', async (id, token) => {
  await deleteProductRequest(id, token)
  return id
})

const productsSlice = createSlice({
  name: 'products',
  initialState: {
    items: [],
    status: 'idle',
    error: null,
    usingFallback: false,
    mutationStatus: 'idle',
    mutationError: null,
  },
  reducers: {
    clearMutationError(state) {
      state.mutationError = null
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchProducts.pending, (state) => {
        state.status = 'loading'
        state.error = null
      })
      .addCase(fetchProducts.fulfilled, (state, action) => {
        state.status = 'succeeded'
        state.items = action.payload.items
        state.usingFallback = false
        state.error = null
      })
      .addCase(fetchProducts.rejected, (state, action) => {
        state.status = 'failed'
        state.items = action.payload?.items ?? []
        state.usingFallback = true
        state.error = action.payload?.message ?? 'Failed to load products'
      })

    const pending = (state) => {
      state.mutationStatus = 'loading'
      state.mutationError = null
    }
    const rejected = (state, action) => {
      state.mutationStatus = 'failed'
      state.mutationError = action.payload || 'Request failed'
    }

    builder
      // The API returns the newest first (createdAt desc), so insert at the top.
      .addCase(createProduct.pending, pending)
      .addCase(createProduct.fulfilled, (state, action) => {
        state.mutationStatus = 'succeeded'
        state.mutationError = null
        state.items.unshift(action.payload)
      })
      .addCase(createProduct.rejected, rejected)

      .addCase(updateProduct.pending, pending)
      .addCase(updateProduct.fulfilled, (state, action) => {
        state.mutationStatus = 'succeeded'
        state.mutationError = null
        const index = state.items.findIndex((p) => p.id === action.payload.id)
        if (index !== -1) state.items[index] = action.payload
      })
      .addCase(updateProduct.rejected, rejected)

      .addCase(deleteProduct.pending, pending)
      .addCase(deleteProduct.fulfilled, (state, action) => {
        state.mutationStatus = 'succeeded'
        state.mutationError = null
        state.items = state.items.filter((p) => p.id !== action.payload)
      })
      .addCase(deleteProduct.rejected, rejected)
  },
})

export const { clearMutationError } = productsSlice.actions

export default productsSlice.reducer
