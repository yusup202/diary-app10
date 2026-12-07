import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { apiFetch } from "./api";
import { clearToken, getToken, setToken } from "./session";

export interface User {
  id: number;
  name: string;
  email: string;
}

interface AuthState {
  user: User | null;
  token: string | null;
  bootstrapped: boolean;
  loading: boolean;
  error: string | null;
}

const initialState: AuthState = {
  user: null,
  token: null,
  bootstrapped: false,
  loading: false,
  error: null,
};

export const bootstrapAuth = createAsyncThunk("auth/bootstrap", async () => {
  const token = await getToken();
  if (!token) return { token: null, user: null };
  try {
    const me = await apiFetch("/api/auth/me", { auth: true });
    return { token, user: me.user as User };
  } catch {
    await clearToken();
    return { token: null, user: null };
  }
});

export const registerUser = createAsyncThunk(
  "auth/register",
  async (
    payload: { name: string; email: string; password: string },
    { rejectWithValue }
  ) => {
    try {
      const data = await apiFetch("/api/auth/register", {
        method: "POST",
        body: JSON.stringify(payload),
      });
      await setToken(data.token);
      return { token: data.token as string, user: data.user as User };
    } catch (e: any) {
      return rejectWithValue(e.message || "Registrasi gagal");
    }
  }
);

export const loginUser = createAsyncThunk(
  "auth/login",
  async (
    payload: { email: string; password: string },
    { rejectWithValue }
  ) => {
    try {
      const data = await apiFetch("/api/auth/login", {
        method: "POST",
        body: JSON.stringify(payload),
      });
      await setToken(data.token);
      return { token: data.token as string, user: data.user as User };
    } catch (e: any) {
      return rejectWithValue(e.message || "Login gagal");
    }
  }
);

export const logoutUser = createAsyncThunk("auth/logout", async () => {
  await clearToken();
});

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    clearAuthError(state) {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(bootstrapAuth.fulfilled, (state, action) => {
        state.token = action.payload.token;
        state.user = action.payload.user;
        state.bootstrapped = true;
      })
      .addMatcher(
        (action) =>
          action.type.startsWith("auth/") && action.type.endsWith("/pending"),
        (state) => {
          state.loading = true;
          state.error = null;
        }
      )
      .addMatcher(
        (action) =>
          action.type.startsWith("auth/") && action.type.endsWith("/fulfilled"),
        (state, action: any) => {
          state.loading = false;
          if (action.type === logoutUser.fulfilled.type) {
            state.user = null;
            state.token = null;
          } else if (action.payload && "user" in action.payload) {
            state.user = action.payload.user;
            state.token = action.payload.token;
          }
        }
      )
      .addMatcher(
        (action) =>
          action.type.startsWith("auth/") && action.type.endsWith("/rejected"),
        (state, action: any) => {
          state.loading = false;
          state.error = action.payload || action.error?.message || "Terjadi kesalahan";
        }
      );
  },
});

export const { clearAuthError } = authSlice.actions;
export default authSlice.reducer;