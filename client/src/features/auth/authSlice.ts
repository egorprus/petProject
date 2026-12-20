import { createSlice, isAnyOf } from "@reduxjs/toolkit";
import { UserStatus } from "@shared/types/enums";
import { UserData } from "@shared/types/types";
import { authApi } from "./authApi";

interface InitType {
  data: UserData | null;
  status: UserStatus;
  isAuthenticated: boolean;
}

const initialState: InitType = {
  data: null,
  // The httpOnly cookie is invisible to JS, so the session is unknown until /auth/me answers
  status: UserStatus.loading,
  isAuthenticated: false,
};

const userSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    logout: (state) => {
      state.data = null;
      state.status = UserStatus.notAuth;
      state.isAuthenticated = false;
    },
  },
  extraReducers: (builder) => {
    const { login, register, getMe, updateMe, updateHiddenPages, uploadAvatar } =
      authApi.endpoints;
    builder
      .addMatcher(
        isAnyOf(
          updateMe.matchFulfilled,
          updateHiddenPages.matchFulfilled,
          uploadAvatar.matchFulfilled,
        ),
        (s, { payload }) => {
          if (s.data) s.data = { ...s.data, ...payload };
        },
      )
      .addMatcher(
        // getMe is left out: the initial status is already "loading", and a background
        // refetch (e.g. after logout resets the API cache) must not flash the app spinner
        isAnyOf(login.matchPending, register.matchPending),
        (s) => {
          s.status = UserStatus.loading;
        },
      )
      .addMatcher(
        isAnyOf(
          login.matchFulfilled,
          register.matchFulfilled,
          getMe.matchFulfilled,
        ),
        (s, { payload }) => {
          s.data = payload;
          s.status = UserStatus.success;
          s.isAuthenticated = true;
        },
      )
      .addMatcher(
        isAnyOf(
          login.matchRejected,
          register.matchRejected,
          getMe.matchRejected,
        ),
        (s) => {
          s.data = null;
          s.status = UserStatus.notAuth;
          s.isAuthenticated = false;
        },
      );
  },
});

export const userReducer = userSlice.reducer;

export const { logout } = userSlice.actions;
