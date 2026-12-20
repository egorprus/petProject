import { useSelector } from "react-redux";
import { Navigate, Outlet, useLocation } from "react-router-dom";
import { RootState } from "@app/store";
import { DefaultUrls, UserStatus } from "@shared/types/enums";

// Layout route for pages that need a logged-in user.
// While the session is being restored, App shows a spinner, so we never redirect too early.
export const RequireAuth = () => {
  const status = useSelector((state: RootState) => state.user.status);
  const location = useLocation();

  if (status !== UserStatus.success) {
    return <Navigate to={`/${DefaultUrls.auth}`} replace state={{ from: location }} />;
  }

  return <Outlet />;
};
