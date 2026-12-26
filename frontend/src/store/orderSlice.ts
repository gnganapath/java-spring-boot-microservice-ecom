import { createAsyncThunk, createSlice, type PayloadAction } from '@reduxjs/toolkit';
import { createOrder } from '../api';
import type { CreateOrderRequest } from '../types';

interface OrderState {
  customerName: string;
  email: string;
  submitting: boolean;
  message: string;
  error: string;
}

const initialState: OrderState = { customerName: '', email: '', submitting: false, message: '', error: '' };

export const submitOrder = createAsyncThunk('order/submit', async (order: CreateOrderRequest) => createOrder(order));

const orderSlice = createSlice({
  name: 'order',
  initialState,
  reducers: {
    setCustomerName: (state, action: PayloadAction<string>) => { state.customerName = action.payload; },
    setEmail: (state, action: PayloadAction<string>) => { state.email = action.payload; },
    clearOrderMessage: (state) => { state.message = ''; state.error = ''; },
  },
  extraReducers(builder) {
    builder
      .addCase(submitOrder.pending, (state) => { state.submitting = true; state.message = ''; state.error = ''; })
      .addCase(submitOrder.fulfilled, (state) => { state.submitting = false; state.message = 'Your order was placed successfully.'; })
      .addCase(submitOrder.rejected, (state, action) => {
        state.submitting = false;
        state.error = action.error.message || 'Could not place your order.';
      });
  },
});

export const { setCustomerName, setEmail, clearOrderMessage } = orderSlice.actions;
export default orderSlice.reducer;

