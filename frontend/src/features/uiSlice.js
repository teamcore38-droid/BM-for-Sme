import { createSlice } from '@reduxjs/toolkit';

let nextId = 1;

const uiSlice = createSlice({
  name: 'ui',
  initialState: { toasts: [] },
  reducers: {
    addToast: {
      reducer(state, action) { state.toasts.push(action.payload); },
      prepare(message, type = 'success') {
        return { payload: { id: nextId++, message, type } };
      },
    },
    removeToast(state, action) {
      state.toasts = state.toasts.filter((t) => t.id !== action.payload);
    },
  },
});

export const { addToast, removeToast } = uiSlice.actions;
export default uiSlice.reducer;
