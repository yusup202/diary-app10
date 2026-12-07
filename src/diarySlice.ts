import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { apiFetch } from "./api";

export interface DiaryItem {
  id: number;
  user_id: number;
  title: string;
  content: string;
  diary_date?: string;
  mood?: string;
  created_at: string;
  updated_at: string;
}

function normalizeDiary(raw: any): DiaryItem {
  return {
    ...raw,
    content: raw.content ?? raw.body ?? "",
    created_at: raw.created_at ?? raw.diary_date ?? new Date().toISOString(),
    updated_at: raw.updated_at ?? raw.diary_date ?? new Date().toISOString(),
  };
}

function todayDateString() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

interface DiaryState {
  items: DiaryItem[];
  current: DiaryItem | null;
  loading: boolean;
  error: string | null;
}

const initialState: DiaryState = {
  items: [],
  current: null,
  loading: false,
  error: null,
};

export const fetchDiaries = createAsyncThunk(
  "diary/fetchAll",
  async (_, { rejectWithValue }) => {
    try {
      const data = await apiFetch("/api/diaries", { auth: true });
      const list = Array.isArray(data) ? data : data.diaries || [];
      return list.map(normalizeDiary);
    } catch (e: any) {
      return rejectWithValue(e.message || "Gagal memuat diary");
    }
  }
);

export const fetchDiaryById = createAsyncThunk(
  "diary/fetchById",
  async (id: number | string, { rejectWithValue }) => {
    try {
      const data = await apiFetch(`/api/diaries/${id}`, { auth: true });
      return normalizeDiary(data.diary || data);
    } catch (e: any) {
      return rejectWithValue(e.message || "Gagal memuat detail diary");
    }
  }
);

export const createDiary = createAsyncThunk(
  "diary/create",
  async (
    payload: { title: string; content: string; diary_date?: string; mood?: string },
    { rejectWithValue }
  ) => {
    try {
      const data = await apiFetch("/api/diaries", {
        method: "POST",
        auth: true,
        body: JSON.stringify({
          title: payload.title,
          diary_date: payload.diary_date || todayDateString(),
          body: payload.content,
          mood: payload.mood ?? "",
        }),
      });
      return normalizeDiary(data.diary || data);
    } catch (e: any) {
      return rejectWithValue(e.message || "Gagal membuat diary");
    }
  }
);

export const updateDiary = createAsyncThunk(
  "diary/update",
  async (
    payload: {
      id: number | string;
      title: string;
      content: string;
      diary_date?: string;
      mood?: string;
    },
    { rejectWithValue }
  ) => {
    try {
      const data = await apiFetch(`/api/diaries/${payload.id}`, {
        method: "PUT",
        auth: true,
        body: JSON.stringify({
          title: payload.title,
          diary_date: payload.diary_date || todayDateString(),
          body: payload.content,
          mood: payload.mood ?? "",
        }),
      });
      return normalizeDiary(data.diary || data);
    } catch (e: any) {
      return rejectWithValue(e.message || "Gagal memperbarui diary");
    }
  }
);

export const deleteDiary = createAsyncThunk(
  "diary/delete",
  async (id: number | string, { rejectWithValue }) => {
    try {
      await apiFetch(`/api/diaries/${id}`, {
        method: "DELETE",
        auth: true,
      });
      return Number(id);
    } catch (e: any) {
      return rejectWithValue(e.message || "Gagal menghapus diary");
    }
  }
);

const diarySlice = createSlice({
  name: "diary",
  initialState,
  reducers: {
    clearDiaryError(state) {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchDiaries.fulfilled, (state, action) => {
        state.loading = false;
        state.items = action.payload;
      })
      .addCase(fetchDiaryById.fulfilled, (state, action) => {
        state.loading = false;
        state.current = action.payload;
      })
      .addCase(createDiary.fulfilled, (state, action) => {
        state.loading = false;
        if (action.payload?.id) {
          state.items.unshift(action.payload);
        }
      })
      .addCase(updateDiary.fulfilled, (state, action) => {
        state.loading = false;
        if (action.payload?.id) {
          const idx = state.items.findIndex((i) => i.id === action.payload.id);
          if (idx !== -1) state.items[idx] = action.payload;
          state.current = action.payload;
        }
      })
      .addCase(deleteDiary.fulfilled, (state, action) => {
        state.loading = false;
        state.items = state.items.filter((i) => i.id !== action.payload);
        if (state.current?.id === action.payload) {
          state.current = null;
        }
      })
      .addMatcher(
        (action) =>
          action.type.startsWith("diary/") && action.type.endsWith("/pending"),
        (state) => {
          state.loading = true;
          state.error = null;
        }
      )
      .addMatcher(
        (action) =>
          action.type.startsWith("diary/") && action.type.endsWith("/rejected"),
        (state, action: any) => {
          state.loading = false;
          state.error =
            action.payload || action.error?.message || "Terjadi kesalahan";
        }
      );
  },
});

export const { clearDiaryError } = diarySlice.actions;
export default diarySlice.reducer;