import { configureStore } from "@reduxjs/toolkit";
import { render, screen } from "@testing-library/react";
import { Provider } from "react-redux";
import { MemoryRouter, Route, Routes, useLocation } from "react-router-dom";
import { userReducer } from "@features/auth/authSlice";
import { UserStatus } from "@shared/types/enums";
import { UserData } from "@shared/types/types";
import { RequireAuth } from "./RequireAuth";

const LoginStub = () => {
  const location = useLocation();
  const from = (location.state as { from?: { pathname: string } } | null)?.from?.pathname;
  return <p>login page, from: {from}</p>;
};

const renderAt = (path: string, user: UserData | null) => {
  const store = configureStore({
    reducer: { user: userReducer },
    preloadedState: {
      user: user
        ? { data: user, status: UserStatus.success, isAuthenticated: true }
        : { data: null, status: UserStatus.notAuth, isAuthenticated: false },
    },
  });
  render(
    <Provider store={store}>
      <MemoryRouter initialEntries={[path]}>
        <Routes>
          <Route path="/auth" element={<LoginStub />} />
          <Route element={<RequireAuth />}>
            <Route path="/bank" element={<p>bank page</p>} />
          </Route>
        </Routes>
      </MemoryRouter>
    </Provider>
  );
};

describe("RequireAuth", () => {
  it("redirects a guest to the login page and remembers where they came from", () => {
    renderAt("/bank", null);
    expect(screen.getByText("login page, from: /bank")).toBeInTheDocument();
    expect(screen.queryByText("bank page")).not.toBeInTheDocument();
  });

  it("renders the private page for a logged-in user", () => {
    renderAt("/bank", {
      _id: "u1",
      fullName: "Test",
      login: "test",
      hiddenPage: [],
      createdAt: "",
      updatedAt: "",
      __v: 0,
    });
    expect(screen.getByText("bank page")).toBeInTheDocument();
  });
});
