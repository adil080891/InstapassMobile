import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import API_BASE_URL from '../../config/api';
import { isConsole } from '../../constants/strings';

// Async thunk for fetching events
export const fetchEvents = createAsyncThunk(
  'events/fetchEvents',
  async (categoryId = 'all', { rejectWithValue }) => {
    try {
      const token = await AsyncStorage.getItem('token');
      let url = `${API_BASE_URL}/event/get`;

      if (categoryId !== 'all') {
        url = `${API_BASE_URL}/transcation/event/category/${categoryId}`;
      }

      const response = await axios.get(url, {
        headers: { Authorization: `Bearer ${token}` },
      });

      isConsole(response.data?.events, 'Event=========>');

      let eventsData = [];
      if (response.data.events && Array.isArray(response.data.events)) {
        eventsData = response.data.events;
      } else if (response.data && Array.isArray(response.data)) {
        eventsData = response.data;
      }

      return { events: eventsData, categoryId };
    } catch (error) {
      console.log('Error fetching events:', error);
      return rejectWithValue(error.response?.data || error.message);
    }
  }
);

// Async thunk for fetching user-created events
export const fetchUserCreatedEvents = createAsyncThunk(
  'events/fetchUserCreatedEvents',
  async (_, { rejectWithValue }) => {
    try {
      const token = await AsyncStorage.getItem('token');
      const url = `${API_BASE_URL}/event/user-created`;

      const response = await axios.get(url, {
        headers: { Authorization: `Bearer ${token}` },
      });

      isConsole(response.data, 'User Created Events=========>');

      let eventsData = [];
      if (response.data.events && Array.isArray(response.data.events)) {
        eventsData = response.data.events;
      } else if (response.data && Array.isArray(response.data)) {
        eventsData = response.data;
      }

      return eventsData;
    } catch (error) {
      console.log('Error fetching user-created events:', error);
      return rejectWithValue(error.response?.data || error.message);
    }
  }
);

// Async thunk for fetching all events with pagination
export const fetchAllEvents = createAsyncThunk(
  'events/fetchAllEvents',
  async (arg, { rejectWithValue, getState }) => {
    // Support both old format (just page number) and new format (object)
    let page = 1;
    let location = null;

    if (typeof arg === 'number') {
      page = arg;
      // Get location from state if available
      const state = getState();
      location = state.user?.userLocation || null;
    } else if (typeof arg === 'object' && arg !== null) {
      page = arg.page || 1;
      location = arg.location || null;
    }

    try {
      const token = await AsyncStorage.getItem('token');
      // Ensure page is a valid number
      const pageNumber = page || 1;
      const url = `${API_BASE_URL}/transcation/all/${pageNumber}`;

      console.log('Fetching all events - Page:', pageNumber, 'URL:', url);

      const response = await axios.post(
        url,
        { location: location },
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      isConsole(response.data, 'All Events Response=========>');

      // Handle the API response structure: { current_page, per_page, total_entries, events: [...] }
      let eventsData = [];
      if (response.data.events && Array.isArray(response.data.events)) {
        eventsData = response.data.events;
      } else if (response.data && Array.isArray(response.data)) {
        eventsData = response.data;
      } else if (response.data.data && Array.isArray(response.data.data)) {
        eventsData = response.data.data;
      }

      // Calculate hasMore based on pagination
      const totalEntries = response.data.total_entries || 0;
      const currentPage = response.data.current_page || page;
      const perPage = response.data.per_page || eventsData.length;
      const hasMore = (currentPage * perPage) < totalEntries;

      return {
        events: eventsData,
        page: currentPage,
        hasMore: hasMore,
        total_entries: totalEntries,
      };
    } catch (error) {
      console.log('Error fetching all events:', error);
      console.log('Error details:', error.response?.data || error.message);
      return rejectWithValue(error.response?.data || error.message);
    }
  }
);

// Async thunk for filtering events by date range
export const filterEvents = createAsyncThunk(
  'events/filterEvents',
  async ({ startDate, endDate, page = 1, location = null }, { rejectWithValue }) => {
    try {
      const token = await AsyncStorage.getItem('token');
      const lon = location?.lon || -118.3275139;
      const lat = location?.lat || 33.9845124;
      const url = `${API_BASE_URL}/transcation/search/${startDate}/${endDate}/${page}/${lon}/${lat}`;

      console.log('Filtering events from:', url);

      const response = await axios.post(url, {}, {
        headers: { Authorization: `Bearer ${token}` },
      });

      isConsole(response.data, 'Filter Events Response=========>');

      // Handle the API response structure: { current_page, per_page, total_entries, events: [...] }
      let eventsData = [];
      if (response.data.events && Array.isArray(response.data.events)) {
        eventsData = response.data.events;
      } else if (response.data && Array.isArray(response.data)) {
        eventsData = response.data;
      } else if (response.data.data && Array.isArray(response.data.data)) {
        eventsData = response.data.data;
      }

      // Calculate hasMore based on pagination
      const totalEntries = response.data.total_entries || 0;
      const currentPage = response.data.current_page || page;
      const perPage = response.data.per_page || eventsData.length;
      const hasMore = (currentPage * perPage) < totalEntries;

      return {
        events: eventsData,
        page: currentPage,
        hasMore: hasMore,
        total_entries: totalEntries,
      };
    } catch (error) {
      console.log('Error filtering events:', error);
      return rejectWithValue(error.response?.data || error.message);
    }
  }
);

const eventsSlice = createSlice({
  name: 'events',
  initialState: {
    events: [],
    userCreatedEvents: [],
    allEvents: [],
    CopyofAllEvents: [],
    Filterserachevents: [],
    selectedCategory: 'all',
    loading: false,
    isLoading: false, // General loading state
    userCreatedLoading: false,
    allEventsLoading: false,
    error: null,
    userCreatedError: null,
    allEventsError: null,
    currentPage: 1,
    hasMore: true,
    total_entries: null,
  },
  reducers: {
    setSelectedCategory: (state, action) => {
      state.selectedCategory = action.payload;
    },
    clearEvents: (state) => {
      state.events = [];
      state.error = null;
    },
    clearAllEvents: (state) => {
      state.allEvents = [];
      state.CopyofAllEvents = [];
      state.Filterserachevents = [];
      state.allEventsError = null;
      state.currentPage = 1;
      state.hasMore = true;
      state.total_entries = null;
    },
    clearFilterEvents: (state) => {
      state.Filterserachevents = [];
    },
  },
  extraReducers: (builder) => {
    builder
      // Fetch events pending
      .addCase(fetchEvents.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      // Fetch events fulfilled
      .addCase(fetchEvents.fulfilled, (state, action) => {
        state.loading = false;
        state.events = action.payload.events;
        state.selectedCategory = action.payload.categoryId;
        state.error = null;
      })
      // Fetch events rejected
      .addCase(fetchEvents.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || 'Failed to fetch events';
      })
      // Fetch user-created events pending
      .addCase(fetchUserCreatedEvents.pending, (state) => {
        state.userCreatedLoading = true;
        state.userCreatedError = null;
      })
      // Fetch user-created events fulfilled
      .addCase(fetchUserCreatedEvents.fulfilled, (state, action) => {
        state.userCreatedLoading = false;
        // Mark user-created events with _isUserCreated flag
        const markedEvents = (action.payload || []).map(event => ({
          ...event,
          _isUserCreated: true,
        }));
        state.userCreatedEvents = markedEvents;
        state.userCreatedError = null;
      })
      // Fetch user-created events rejected
      .addCase(fetchUserCreatedEvents.rejected, (state, action) => {
        state.userCreatedLoading = false;
        state.userCreatedError = action.payload || 'Failed to fetch user-created events';
      })
      // Fetch all events pending
      .addCase(fetchAllEvents.pending, (state, action) => {
        state.allEventsLoading = true;
        state.isLoading = true;
        state.allEventsError = null;
        // Get page from action.meta.arg
        let page = 1;
        if (typeof action.meta.arg === 'object' && action.meta.arg !== null) {
          page = action.meta.arg.page || 1;
        } else if (typeof action.meta.arg === 'number') {
          page = action.meta.arg;
        }
        if (page === 1) {
          state.Filterserachevents = [];
        }
      })
      // Fetch all events fulfilled
      .addCase(fetchAllEvents.fulfilled, (state, action) => {
        state.allEventsLoading = false;
        state.isLoading = false;
        const receivedPage = action.payload.page || 1;

        if (receivedPage === 1) {
          // Replace events for first page
          state.allEvents = action.payload.events;
          state.CopyofAllEvents = action.payload.events;
        } else {
          // Append events for subsequent pages (avoid duplicates)
          const existingIds = new Set(state.allEvents.map(e => e.id));
          const newEvents = action.payload.events.filter(e => !existingIds.has(e.id));
          state.allEvents = [...state.allEvents, ...newEvents];
          state.CopyofAllEvents = [...state.CopyofAllEvents, ...newEvents];
        }
        state.currentPage = receivedPage;
        state.hasMore = action.payload.hasMore;
        state.total_entries = action.payload.total_entries;
        state.allEventsError = null;
      })
      // Fetch all events rejected
      .addCase(fetchAllEvents.rejected, (state, action) => {
        state.allEventsLoading = false;
        state.isLoading = false;
        state.allEventsError = action.payload || 'Failed to fetch all events';
      })
      // Filter events pending
      .addCase(filterEvents.pending, (state, action) => {
        state.isLoading = true;
        state.allEventsLoading = true;
        const page = action.meta.arg?.page || 1;
        if (page === 1) {
          state.Filterserachevents = [];
        }
      })
      // Filter events fulfilled
      .addCase(filterEvents.fulfilled, (state, action) => {
        state.isLoading = false;
        state.allEventsLoading = false;
        if (action.payload.page === 1) {
          state.Filterserachevents = action.payload.events;
        } else {
          state.Filterserachevents = [...state.Filterserachevents, ...action.payload.events];
        }
        state.currentPage = action.payload.page;
        state.hasMore = action.payload.hasMore;
        state.total_entries = action.payload.total_entries;
      })
      // Filter events rejected
      .addCase(filterEvents.rejected, (state, action) => {
        state.isLoading = false;
        state.allEventsLoading = false;
      });
  },
});

export const { setSelectedCategory, clearEvents, clearAllEvents, clearFilterEvents } = eventsSlice.actions;
export default eventsSlice.reducer;
