import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import { getProducts } from '../api';
import type { Product } from '../types';

interface ProductState {
  items: Product[];
  loading: boolean;
  error: string;
  query: string;
  category: string;
}

const initialState: ProductState = { items: [], loading: false, error: '', query: '', category: 'All' };

export const loadProducts = createAsyncThunk('products/load', async () => getProducts());

const productSlice = createSlice({
  name: 'products',
  initialState,
  reducers: {
    setQuery: (state, action: { payload: string }) => { state.query = action.payload; },
    setCategory: (state, action: { payload: string }) => { state.category = action.payload; },
  },
  extraReducers(builder) {
    builder
      .addCase(loadProducts.pending, (state) => { state.loading = true; state.error = ''; })
      .addCase(loadProducts.fulfilled, (state, action) => { state.loading = false; state.items = action.payload; })
      .addCase(loadProducts.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message || 'Could not load products.';
      });
  },
});

export const { setQuery, setCategory } = productSlice.actions;
export default productSlice.reducer;

