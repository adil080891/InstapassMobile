import { configureStore } from '@reduxjs/toolkit';
import eventsReducer from './slices/eventsSlice';
import userReducer from './slices/userSlice';
import cartReducer from './slices/cartSlice';
import userOrdersReducer from './slices/userOrdersSlice';
import couponCodeReducer from './slices/couponCodeSlice';
import stateManagementReducer from './slices/stateManagementSlice';

export const store = configureStore({
  reducer: {
    events: eventsReducer,
    user: userReducer,
    cart: cartReducer,
    order: userOrdersReducer,
    couponcode: couponCodeReducer,
    statemanagemnt: stateManagementReducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: {
        // Ignore these action types
        ignoredActions: [
          'events/fetchEvents/pending',
          'events/fetchEvents/fulfilled',
          'events/fetchEvents/rejected',
          'user/signUp/pending',
          'user/signUp/fulfilled',
          'user/signUp/rejected',
          'user/login/pending',
          'user/login/fulfilled',
          'user/login/rejected',
        ],
      },
    }),
});
