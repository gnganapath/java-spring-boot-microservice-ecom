import { createSlice, type PayloadAction } from '@reduxjs/toolkit';

interface CartState {
  quantities: Record<string, number>;
  open: boolean;
}

const initialState: CartState = { quantities: {}, open: false };

const cartSlice = createSlice({
  name: 'cart',
  initialState,
  reducers: {
    changeQuantity: (state, action: PayloadAction<{ id: string | number; delta: number }>) => {
      const key = String(action.payload.id);
      const quantity = (state.quantities[key] || 0) + action.payload.delta;
      if (quantity > 0) state.quantities[key] = quantity;
      else delete state.quantities[key];
    },
    clearCart: (state) => { state.quantities = {}; },
    setCartOpen: (state, action: PayloadAction<boolean>) => { state.open = action.payload; },
  },
});

export const { changeQuantity, clearCart, setCartOpen } = cartSlice.actions;
export default cartSlice.reducer;

