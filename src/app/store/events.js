import { createSlice } from '@reduxjs/toolkit';

const { reducer, actions } = createSlice({
  name: 'events',
  initialState: {
    items: [],
    unreadCount: 0,
  },
  reducers: {
    add(state, action) {
      state.items.unshift(...action.payload);
      state.items.splice(50);
      state.unreadCount += action.payload.length;
    },
    delete(state, action) {
      state.items = state.items.filter((item) => item.id !== action.payload.id);
    },
    deleteAll(state) {
      state.items = [];
      state.unreadCount = 0;
    },
    markAllRead(state) {
      state.unreadCount = 0;
    },
  },
});

export { actions as eventsActions };
export { reducer as eventsReducer };
