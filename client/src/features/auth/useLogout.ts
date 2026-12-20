import { useNavigate } from "react-router-dom";
import { useAppDispatch } from "@app/store";
import { baseApi } from "@shared/api/baseApi";
import { DefaultUrls } from "@shared/types/enums";
import { useLogoutMutation } from "./authApi";
import { logout } from "./authSlice";

export const useLogout = () => {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const [logoutRequest] = useLogoutMutation();

  return async () => {
    try {
      // Only the server can clear the httpOnly cookie
      await logoutRequest().unwrap();
    } catch {
      // Log out locally anyway; at worst the cookie lives until it expires
    }
    dispatch(logout());
    // Drop every cached response so the next user never sees the previous one's data
    dispatch(baseApi.util.resetApiState());
    navigate(`/${DefaultUrls.auth}`);
  };
};
