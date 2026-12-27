import { createSlice } from '@reduxjs/toolkit';

const bookingSlice = createSlice({
  name: 'booking',
  initialState: {
    selectedSeats: [],
    paymentMethod: 'card',
    lastBooking: null,
  },
  reducers: {
    setSelectedSeats(state, action) {
      state.selectedSeats = action.payload;
    },
    setPaymentMethod(state, action) {
      state.paymentMethod = action.payload;
    },
    setLastBooking(state, action) {
      state.lastBooking = action.payload;
    },
    clearBookingState(state) {
      state.selectedSeats = [];
      state.paymentMethod = 'card';
    },
  },
});

export const {
  setSelectedSeats,
  setPaymentMethod,
  setLastBooking,
  clearBookingState,
} = bookingSlice.actions;

export default bookingSlice.reducer;
