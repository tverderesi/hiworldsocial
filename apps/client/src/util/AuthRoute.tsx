import { useContext, type ReactNode } from "react";
import { Navigate, useLocation } from "react-router-dom";
import { AuthContext } from "../context/auth";

function AuthRoute({ children }: { children: ReactNode }) {
  const { authLoading, user } = useContext(AuthContext);
  const { pathname, state } = useLocation();

  if (authLoading) {
    return null;
  }

  const destination = pathname === "/login" && state?.fromEditProfile === true
    ? "/profile/editprofile"
    : "/";
  return user ? <Navigate to={destination} replace /> : children;
}

export default AuthRoute;
