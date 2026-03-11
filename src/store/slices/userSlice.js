import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import API_BASE_URL from '../../config/api';

// Async thunks
export const userSignUp = createAsyncThunk(
  'user/signUp',
  async (formData, { rejectWithValue }) => {
    try {
      // Use fetch like web UserSignUp: body = formData, no Content-Type so boundary is set
      const res = await fetch(`${API_BASE_URL}/user/registration`, {
        method: 'POST',
        headers: {
          Accept: 'application/json',
        },
        body: formData,
      });
      const data = await res.json();
      if (!res.ok) {
        const message = data?.message || `Request failed (${res.status})`;
        return rejectWithValue(message);
      }
      return data;
    } catch (error) {
      const message = error?.message || 'Signup failed';
      return rejectWithValue(message);
    }
  }
);

export const userLogin = createAsyncThunk(
  'user/login',
  async ({ email, password }, { rejectWithValue }) => {
    try {
      const response = await axios.post(
        `${API_BASE_URL}/user/login`,
        { email, password },
        { headers: { 'Content-Type': 'application/json' } }
      );
      if (response.data.Token) {
        await AsyncStorage.setItem('token', response.data.Token);
        await AsyncStorage.setItem('instapass_user_token', response.data.Token);
      }
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data || error.message);
    }
  }
);

export const tokenVerify = createAsyncThunk(
  'user/tokenVerify',
  async (_, { rejectWithValue }) => {
    try {
      const token = await AsyncStorage.getItem('instapass_user_token');
      const response = await axios.post(
        `${API_BASE_URL}/user/verify`,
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

export const logoutUser = createAsyncThunk('user/logout', async () => {
  await AsyncStorage.removeItem('token');
  await AsyncStorage.removeItem('instapass_user_token');
  return true;
});

export const updateUserProfile = createAsyncThunk(
  'user/updateProfile',
  async (formData, { rejectWithValue }) => {
    try {
      const token = await AsyncStorage.getItem('instapass_user_token');
      const response = await axios.post(
        `${API_BASE_URL}/user/update/profile`,
        formData,
        {
          headers: {
            'Content-Type': 'multipart/form-data',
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

export const updateUserPassword = createAsyncThunk(
  'user/updatePassword',
  async ({ oldPassword, newPassword }, { rejectWithValue }) => {
    try {
      const token = await AsyncStorage.getItem('instapass_user_token');
      const response = await axios.post(
        `${API_BASE_URL}/user/update/password`,
        { oldPassword, newPassword },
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

export const forgotPassword = createAsyncThunk(
  'user/forgotPassword',
  async (email, { rejectWithValue }) => {
    try {
      const response = await axios.post(
        `${API_BASE_URL}/user/forgot/OTP/send`,
        { email },
        { headers: { 'Content-Type': 'application/json' } }
      );
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data || error.message);
    }
  }
);

export const resetPassword = createAsyncThunk(
  'user/resetPassword',
  async ({ OTP, NewPassword }, { rejectWithValue }) => {
    try {
      const response = await axios.post(
        `${API_BASE_URL}/user/resetpassword`,
        { OTP, NewPassword },
        { headers: { 'Content-Type': 'application/json' } }
      );
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data || error.message);
    }
  }
);

export const createAddress = createAsyncThunk(
  'user/createAddress',
  async (formData, { rejectWithValue }) => {
    try {
      const token = await AsyncStorage.getItem('instapass_user_token');
      const response = await axios.post(
        `${API_BASE_URL}/address/create`,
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

export const listAddress = createAsyncThunk(
  'user/listAddress',
  async (_, { rejectWithValue }) => {
    try {
      const token = await AsyncStorage.getItem('instapass_user_token');
      const response = await axios.get(`${API_BASE_URL}/address/list`, {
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

const userSlice = createSlice({
  name: 'user',
  initialState: {
    isAuthenticated: false,
    adminLoading: false,
    isLoading: false,
    user: {},
    AdminAllUser: [],
    userLocation: {},
    userAddress: [],
    error: null,
  },
  reducers: {
    setUserLocation: (state, action) => {
      state.userLocation = action.payload;
    },
    clearError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      // Sign Up
      .addCase(userSignUp.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(userSignUp.fulfilled, (state) => {
        state.isLoading = false;
      })
      .addCase(userSignUp.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      })
      // Login
      .addCase(userLogin.pending, (state) => {
        state.isLoading = true;
        state.isAuthenticated = false;
        state.error = null;
      })
      .addCase(userLogin.fulfilled, (state, action) => {
        state.isLoading = false;
        state.isAuthenticated = true;
        state.user = action.payload.user || {};
      })
      .addCase(userLogin.rejected, (state, action) => {
        state.isLoading = false;
        state.isAuthenticated = false;
        state.error = action.payload;
      })
      // Token Verify
      .addCase(tokenVerify.pending, (state) => {
        state.isLoading = true;
        state.isAuthenticated = false;
      })
      .addCase(tokenVerify.fulfilled, (state, action) => {
        state.isLoading = false;
        state.isAuthenticated = true;
        state.user = action.payload.User || {};
      })
      .addCase(tokenVerify.rejected, (state) => {
        state.isLoading = false;
        state.isAuthenticated = false;
      })
      // Logout
      .addCase(logoutUser.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(logoutUser.fulfilled, (state) => {
        state.isLoading = false;
        state.isAuthenticated = false;
        state.user = {};
      })
      // Update Profile
      .addCase(updateUserProfile.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(updateUserProfile.fulfilled, (state) => {
        state.isLoading = false;
      })
      .addCase(updateUserProfile.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      })
      // Update Password
      .addCase(updateUserPassword.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(updateUserPassword.fulfilled, (state) => {
        state.isLoading = false;
      })
      .addCase(updateUserPassword.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      })
      // Forgot Password
      .addCase(forgotPassword.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(forgotPassword.fulfilled, (state) => {
        state.isLoading = false;
      })
      .addCase(forgotPassword.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      })
      // Reset Password
      .addCase(resetPassword.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(resetPassword.fulfilled, (state) => {
        state.isLoading = false;
      })
      .addCase(resetPassword.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      })
      // Create Address
      .addCase(createAddress.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(createAddress.fulfilled, (state, action) => {
        state.isLoading = false;
        if (action.payload.address) {
          state.userAddress.push(action.payload.address);
        }
      })
      .addCase(createAddress.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      })
      // List Address
      .addCase(listAddress.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(listAddress.fulfilled, (state, action) => {
        state.isLoading = false;
        state.userAddress = action.payload.addresses || [];
      })
      .addCase(listAddress.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      });
  },
});

export const { setUserLocation, clearError } = userSlice.actions;
export default userSlice.reducer;
