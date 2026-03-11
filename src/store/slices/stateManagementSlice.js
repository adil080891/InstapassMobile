import { createSlice } from '@reduxjs/toolkit';

const stateManagementSlice = createSlice({
  name: 'stateManagement',
  initialState: {
    categorySidebar: false,
  },
  reducers: {
    setFiltrationSidebar: (state, action) => {
      state.categorySidebar = action.payload;
    },
  },
});

export const { setFiltrationSidebar } = stateManagementSlice.actions;
export default stateManagementSlice.reducer;
