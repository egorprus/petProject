import { configureStore } from "@reduxjs/toolkit";
import type { Mock } from "vitest";
import axios from "@shared/api/axios";
import { baseApi } from "@shared/api/baseApi";
import { UserStatus } from "@shared/types/enums";
import { UserData } from "@shared/types/types";
import { authApi } from "./authApi";
import { logout, userReducer } from "./authSlice";

// baseQuery calls the shared axios instance as a function: axios({ url, method, data })
vi.mock("@shared/api/axios", () => ({ default: vi.fn() }));
const axiosMock = axios as unknown as Mock;

const USER: UserData = {
  _id: "u1",
  fullName: "Test User",
  login: "test",
  hiddenPage: [],
  createdAt: "2024-01-01",
  updatedAt: "2024-01-01",
  __v: 0,
};

const makeStore = () =>
  configureStore({
    reducer: { user: userReducer, [baseApi.reducerPath]: baseApi.reducer },
    middleware: (gdm) => gdm().concat(baseApi.middleware),
  });

const httpError = (status: number, data: unknown) =>
  Object.assign(new Error("Request failed"), { response: { status, data } });

beforeEach(() => {
  axiosMock.mockReset();
  localStorage.clear();
});

describe("auth flow", () => {
  it("starts in loading: the session is unknown until /auth/me answers", () => {
    expect(makeStore().getState().user.status).toBe(UserStatus.loading);
  });

  it("login success stores the user and keeps nothing in localStorage", async () => {
    axiosMock.mockResolvedValueOnce({ data: USER });
    const store = makeStore();

    await store.dispatch(authApi.endpoints.login.initiate({ login: "test", password: "secret" }));

    const { user } = store.getState();
    expect(user.status).toBe(UserStatus.success);
    expect(user.isAuthenticated).toBe(true);
    expect(user.data?.login).toBe("test");
    // The token is an httpOnly cookie now; nothing readable by scripts
    expect(localStorage.length).toBe(0);
    expect(axiosMock).toHaveBeenCalledWith(
      expect.objectContaining({ url: "/login", method: "POST" })
    );
  });

  it("login failure leaves the user logged out", async () => {
    axiosMock.mockRejectedValueOnce(httpError(404, { message: "Неверный логин или пароль" }));
    const store = makeStore();

    const result = await store.dispatch(
      authApi.endpoints.login.initiate({ login: "test", password: "wrong" })
    );

    expect("error" in result && result.error).toMatchObject({
      status: 404,
      data: { message: "Неверный логин или пароль" },
    });
    expect(store.getState().user.status).toBe(UserStatus.notAuth);
  });

  it("getMe without a valid cookie (401) ends up logged out", async () => {
    axiosMock.mockRejectedValueOnce(httpError(401, { message: "Нет доступа" }));
    const store = makeStore();

    await store.dispatch(authApi.endpoints.getMe.initiate());

    expect(store.getState().user.status).toBe(UserStatus.notAuth);
  });

  it("getMe with a valid cookie restores the session", async () => {
    axiosMock.mockResolvedValueOnce({ data: USER });
    const store = makeStore();

    await store.dispatch(authApi.endpoints.getMe.initiate());

    expect(store.getState().user).toMatchObject({
      status: UserStatus.success,
      isAuthenticated: true,
      data: { login: "test" },
    });
  });

  it("profile update merges the response into the current user", async () => {
    axiosMock.mockResolvedValueOnce({ data: USER });
    const store = makeStore();
    await store.dispatch(authApi.endpoints.login.initiate({ login: "test", password: "secret" }));

    axiosMock.mockResolvedValueOnce({ data: { ...USER, fullName: "New Name", hiddenPage: ["bank"] } });
    await store.dispatch(
      authApi.endpoints.updateMe.initiate({ fullName: "New Name", email: "" })
    );

    const { data } = store.getState().user;
    expect(data?.fullName).toBe("New Name");
    expect(data?.hiddenPage).toEqual(["bank"]);
    // Status is untouched: the profile update must not log anyone out or show a spinner
    expect(store.getState().user.status).toBe(UserStatus.success);
  });

  it("logout calls the server (it alone can clear the cookie) and resets the user", async () => {
    axiosMock.mockResolvedValueOnce({ data: USER });
    const store = makeStore();
    await store.dispatch(authApi.endpoints.login.initiate({ login: "test", password: "secret" }));

    axiosMock.mockResolvedValueOnce({ data: { success: true } });
    await store.dispatch(authApi.endpoints.logout.initiate());
    store.dispatch(logout());

    expect(axiosMock).toHaveBeenLastCalledWith(
      expect.objectContaining({ url: "/logout", method: "POST" })
    );
    expect(store.getState().user).toMatchObject({
      data: null,
      status: UserStatus.notAuth,
      isAuthenticated: false,
    });
  });
});
