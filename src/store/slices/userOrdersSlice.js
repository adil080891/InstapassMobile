import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import API_BASE_URL from '../../config/api';

/**
 * CreateOrder - mirrors web Events.js CreateOrder (lines 194-269).
 * 1. POST /transcation/order/create (TEVO)
 * 2. On success, POST /order/create (save to our DB) with response data
 */
export const createOrder = createAsyncThunk(
  'userOrders/createOrderFlow',
  async (
    {
      id,
      qty,
      price,
      type,
      item_id,
      client_id,
      email_address_id,
      offline,
      userName,
      email,
      lname,
      tax_signature,
      paymentData,
      discount,
    },
    { rejectWithValue }
  ) => {
    try {
      const token = offline ? 'offline' : await AsyncStorage.getItem('instapass_user_token');

      // Step 1: TEVO create order (same as web CreateOrder)
      const res = await axios.post(
        `${API_BASE_URL}/transcation/order/create`,
        {
          id,
          price,
          qty,
          type,
          client_id,
          email_address_id,
          userName,
          email,
          tax_signature,
          paymentData,
        },
        {
          headers: {
            'Content-Type': 'application/json',
            token: token || 'offline',
          },
        }
      );

      const data = res.data;

      if (data.error) {
        return rejectWithValue(data.error);
      }

      if (res.status !== 200) {
        return rejectWithValue(data.message || 'Order failed');
      }

      // Step 2: Save to our DB (same as web CreateUserOrder)
      const order = data?.orders?.[0];
      if (!order) {
        return rejectWithValue('Invalid order response');
      }

      const totalamount = order.total;
      const payments = order?.payments?.[0]?.type;
      const service_fee = order.service_fee;
      const tax = order.tax;
      const name = order?.items?.[0]?.ticket_group?.event?.name;
      const order_Id = order.id;
      const invoice_Id = order.oid;

      await axios.post(
        `${API_BASE_URL}/order/create`,
        {
          totalamount,
          type,
          payments,
          service_fee,
          tax,
          id,
          name,
          price,
          qty,
          order_Id,
          item_id,
          fname: userName,
          email,
          lname,
          invoice_Id,
          discount,
        },
        {
          headers: {
            'Content-Type': 'application/json',
            token: token || 'offline',
          },
        }
      );

      return data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || error.response?.data || error.message);
    }
  }
);

// TEVO create order only (POST /transcation/order/create) - use createOrder for full flow
export const createTevoOrder = createAsyncThunk(
  'userOrders/createTevoOrder',
  async (
    {
      id,
      price,
      qty,
      type,
      client_id,
      email_address_id,
      userName,
      email,
      tax_signature,
      paymentData,
      offline,
    },
    { rejectWithValue }
  ) => {
    try {
      const token = offline ? 'offline' : await AsyncStorage.getItem('instapass_user_token');
      const response = await axios.post(
        `${API_BASE_URL}/transcation/order/create`,
        {
          id,
          price,
          qty,
          type,
          client_id,
          email_address_id,
          userName,
          email,
          tax_signature,
          paymentData,
        },
        {
          headers: {
            'Content-Type': 'application/json',
            token: token || 'offline',
          },
        }
      );
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data || error.message);
    }
  }
);

// User-created event order (POST /order/user-created)
export const createUserCreatedOrder = createAsyncThunk(
  'userOrders/createUserCreatedOrder',
  async (
    {
      ticketData,
      paymentInfo,
      taxDetails,
      paymentData,
      couponValue,
      eventData,
    },
    { rejectWithValue }
  ) => {
    try {
      const token = await AsyncStorage.getItem('instapass_user_token');
      const response = await axios.post(
        `${API_BASE_URL}/order/user-created`,
        {
          ticketData,
          paymentInfo,
          taxDetails,
          paymentData,
          couponValue,
          eventData,
        },
        {
          headers: {
            'Content-Type': 'application/json',
            token: token,
          },
        }
      );
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data || error.message);
    }
  }
);

// Create User Order (save to our DB after TEVO order - POST /order/create)
export const createUserOrder = createAsyncThunk(
  'userOrders/createOrder',
  async (
    {
      totalamount,
      type,
      payments,
      service_fee,
      tax,
      id,
      name,
      price,
      qty,
      order_Id,
      item_id,
      offline,
      fname,
      email,
      lname,
      invoice_Id,
      discount,
    },
    { rejectWithValue }
  ) => {
    try {
      const token = offline ? 'offline' : await AsyncStorage.getItem('instapass_user_token');
      const response = await axios.post(
        `${API_BASE_URL}/order/create`,
        {
          totalamount,
          type,
          payments,
          service_fee,
          tax,
          id,
          name,
          price,
          qty,
          order_Id,
          item_id,
          fname,
          email,
          lname,
          invoice_Id,
          discount,
        },
        {
          headers: {
            'Content-Type': 'application/json',
            token: token,
          },
        }
      );
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data || error.message);
    }
  }
);

// Get User Orders
export const getUserOrders = createAsyncThunk(
  'userOrders/getOrders',
  async (_, { rejectWithValue }) => {
    try {
      const token = await AsyncStorage.getItem('instapass_user_token');
      const response = await axios.post(
        `${API_BASE_URL}/order/get/all`,
        {},
        {
          headers: {
            'Content-Type': 'application/json',
            token: token,
          },
        }
      );
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data || error.message);
    }
  }
);

// Print Order
export const printOrder = createAsyncThunk(
  'userOrders/printOrder',
  async ({ orderId, itemId }, { rejectWithValue }) => {
    try {
      const token = await AsyncStorage.getItem('instapass_user_token');
      const response = await axios.post(
        `${API_BASE_URL}/order/printEticket/${orderId}/${itemId}`,
        {},
        {
          headers: {
            'Content-Type': 'application/json',
            token: token,
          },
        }
      );

      // Download PDF for mobile - return file data for component to handle
      // Components can use react-native-fs or expo-file-system based on their setup

      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data || error.message);
    }
  }
);

const userOrdersSlice = createSlice({
  name: 'userOrders',
  initialState: {
    isLoading: false,
    userOrders: [],
    isOrderCompleted: false,
    error: null,
  },
  reducers: {
    resetOrderCompleted: (state) => {
      state.isOrderCompleted = false;
    },
    clearError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      // CreateOrder (TEVO + save to DB - mirrors web Events.js CreateOrder)
      .addCase(createOrder.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(createOrder.fulfilled, (state) => {
        state.isLoading = false;
        state.isOrderCompleted = true;
      })
      .addCase(createOrder.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      })
      // Create TEVO Order only
      .addCase(createTevoOrder.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(createTevoOrder.fulfilled, (state) => {
        state.isLoading = false;
      })
      .addCase(createTevoOrder.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      })
      // Create User-Created Order
      .addCase(createUserCreatedOrder.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(createUserCreatedOrder.fulfilled, (state) => {
        state.isLoading = false;
        state.isOrderCompleted = true;
      })
      .addCase(createUserCreatedOrder.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      })
      // Create Order (save to DB after TEVO)
      .addCase(createUserOrder.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(createUserOrder.fulfilled, (state) => {
        state.isLoading = false;
        state.isOrderCompleted = true;
      })
      .addCase(createUserOrder.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      })
      // Get Orders
      .addCase(getUserOrders.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(getUserOrders.fulfilled, (state, action) => {
        state.isLoading = false;
        state.userOrders = action.payload.orders || [];
      })
      .addCase(getUserOrders.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      })
      // Print Order
      .addCase(printOrder.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(printOrder.fulfilled, (state) => {
        state.isLoading = false;
      })
      .addCase(printOrder.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      });
  },
});

export const { resetOrderCompleted, clearError } = userOrdersSlice.actions;
export default userOrdersSlice.reducer;
