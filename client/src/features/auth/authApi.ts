import { baseApi } from "@shared/api/baseApi";
import {
  ChangePasswordData,
  LoginData,
  ProfileFormData,
  RegistrationData,
  UserData,
} from "@shared/types/types";

// The session token lives in an httpOnly cookie managed by the server:
// login/register set it, logout clears it, the client never sees it.
export const authApi = baseApi.injectEndpoints({
  endpoints: (b) => ({
    login: b.mutation<UserData, LoginData>({
      query: (data) => ({ url: "/login", method: "POST", data }),
    }),
    register: b.mutation<UserData, RegistrationData>({
      query: (data) => ({ url: "/register", method: "POST", data }),
    }),
    logout: b.mutation<void, void>({
      query: () => ({ url: "/logout", method: "POST" }),
    }),
    getMe: b.query<UserData, void>({
      query: () => ({ url: "/auth/me" }),
      providesTags: ["Me"],
    }),

    // Profile mutations return the updated user; authSlice merges it into state.user
    updateMe: b.mutation<UserData, ProfileFormData>({
      query: (data) => ({ url: "/auth/me", method: "PATCH", data }),
    }),
    updateHiddenPages: b.mutation<UserData, string[]>({
      query: (hiddenPage) => ({ url: "/auth/me", method: "PATCH", data: { hiddenPage } }),
      // Navigation in the header shows only visible pages
      invalidatesTags: ["Pages"],
    }),
    uploadAvatar: b.mutation<UserData, File>({
      query: (file) => {
        const data = new FormData();
        data.append("avatar", file);
        return { url: "/auth/me/avatar", method: "POST", data };
      },
    }),
    changePassword: b.mutation<void, ChangePasswordData>({
      query: (data) => ({ url: "/auth/me/password", method: "PATCH", data }),
    }),
  }),
});

export const {
  useLoginMutation,
  useRegisterMutation,
  useLogoutMutation,
  useGetMeQuery,
  useUpdateMeMutation,
  useUpdateHiddenPagesMutation,
  useUploadAvatarMutation,
  useChangePasswordMutation,
} = authApi;
