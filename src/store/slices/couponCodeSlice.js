import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import API_BASE_URL from '../../config/api';

// Create Coupon Code
export const createCoupon = createAsyncThunk(
  'couponCode/create',
  async (formData, { rejectWithValue }) => {
    try {
      const token = await AsyncStorage.getItem('instapass_user_token');
      const response = await axios.post(
        `${API_BASE_URL}/couponcode/create`,
        formData,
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

// Get All Coupons
export const getAllCoupons = createAsyncThunk(
  'couponCode/getAll',
  async (_, { rejectWithValue }) => {
    try {
      const token = await AsyncStorage.getItem('instapass_user_token');
      const response = await axios.get(`${API_BASE_URL}/couponcode/all`, {
        headers: {
          'Content-Type': 'application/json',
          token: token,
        },
      });
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data || error.message);
    }
  }
);

// Update Coupon
export const updateCoupon = createAsyncThunk(
  'couponCode/update',
  async ({ id, discount, promoCode }, { rejectWithValue }) => {
    try {
      const token = await AsyncStorage.getItem('instapass_user_token');
      const response = await axios.put(
        `${API_BASE_URL}/couponcode/update/${id}`,
        { discount, promoCode },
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

// Delete Coupon
export const deleteCoupon = createAsyncThunk(
  'couponCode/delete',
  async (id, { rejectWithValue }) => {
    try {
      const token = await AsyncStorage.getItem('instapass_user_token');
      const response = await axios.delete(`${API_BASE_URL}/couponcode/delete/${id}`, {
        headers: {
          'Content-Type': 'application/json',
          token: token,
        },
      });
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data || error.message);
    }
  }
);

// Apply Coupon
export const applyCoupon = createAsyncThunk(
  'couponCode/apply',
  async ({ couponCode, spend }, { rejectWithValue }) => {
    try {
      const token = await AsyncStorage.getItem('instapass_user_token');
      const response = await axios.post(
        `${API_BASE_URL}/couponcode/apply`,
        { couponCode, spend },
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

const couponCodeSlice = createSlice({
  name: 'couponCode',
  initialState: {
    couponLoading: false,
    allCouponCode: [],
    singleCouponCode: {},
    error: null,
  },
  reducers: {
    removeCouponCode: (state) => {
      state.singleCouponCode = {};
    },
    clearError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      // Create Coupon
      .addCase(createCoupon.pending, (state) => {
        state.couponLoading = true;
        state.error = null;
      })
      .addCase(createCoupon.fulfilled, (state, action) => {
        state.couponLoading = false;
        state.allCouponCode = action.payload.CouponCodes || [];
      })
      .addCase(createCoupon.rejected, (state, action) => {
        state.couponLoading = false;
        state.error = action.payload;
      })
      // Get All Coupons
      .addCase(getAllCoupons.pending, (state) => {
        state.couponLoading = true;
        state.error = null;
      })
      .addCase(getAllCoupons.fulfilled, (state, action) => {
        state.couponLoading = false;
        state.allCouponCode = action.payload.CouponCodes || [];
      })
      .addCase(getAllCoupons.rejected, (state, action) => {
        state.couponLoading = false;
        state.error = action.payload;
      })
      // Update Coupon
      .addCase(updateCoupon.pending, (state) => {
        state.couponLoading = true;
        state.error = null;
      })
      .addCase(updateCoupon.fulfilled, (state, action) => {
        state.couponLoading = false;
        state.allCouponCode = action.payload.CouponCodes || [];
      })
      .addCase(updateCoupon.rejected, (state, action) => {
        state.couponLoading = false;
        state.error = action.payload;
      })
      // Delete Coupon
      .addCase(deleteCoupon.pending, (state) => {
        state.couponLoading = true;
        state.error = null;
      })
      .addCase(deleteCoupon.fulfilled, (state, action) => {
        state.couponLoading = false;
        state.allCouponCode = action.payload.CouponCodes || [];
      })
      .addCase(deleteCoupon.rejected, (state, action) => {
        state.couponLoading = false;
        state.error = action.payload;
      })
      // Apply Coupon
      .addCase(applyCoupon.pending, (state) => {
        state.couponLoading = true;
        state.error = null;
      })
      .addCase(applyCoupon.fulfilled, (state, action) => {
        state.couponLoading = false;
        state.singleCouponCode =
          action.payload.promotion_codes?.[0] || action.payload.coupon?.promotion_codes?.[0] || {};
      })
      .addCase(applyCoupon.rejected, (state, action) => {
        state.couponLoading = false;
        state.error = action.payload;
      });
  },
});

export const { removeCouponCode, clearError } = couponCodeSlice.actions;
export default couponCodeSlice.reducer;
