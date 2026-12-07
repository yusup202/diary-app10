import { useFocusEffect, useRouter } from "expo-router";
import { useCallback } from "react";
import {
    FlatList,
    RefreshControl,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from "react-native";
import { logoutUser } from "../../src/authSlice";
import { fetchDiaries } from "../../src/diarySlice";
import { useAppDispatch, useAppSelector } from "../../src/store";
import { Card, ErrorBanner, PrimaryButton, ScreenContainer } from "../../src/ui";

export default function DiaryListScreen() {
  const { user } = useAppSelector((state) => state.auth);
  const { items, loading, error } = useAppSelector((state) => state.diary);
  const dispatch = useAppDispatch();
  const router = useRouter();

  useFocusEffect(
    useCallback(() => {
      dispatch(fetchDiaries());
    }, [dispatch])
  );

  const handleLogout = () => {
    dispatch(logoutUser());
  };

  return (
    <ScreenContainer>
      <View style={styles.header}>
        <View style={styles.userInfo}>
          <Text style={styles.greeting} numberOfLines={1}>
            Halo, {user?.name || "Pengguna"}!
          </Text>
          <Text style={styles.sub}>{user?.email}</Text>
        </View>
        <TouchableOpacity onPress={handleLogout} style={styles.logoutBtn}>
          <Text style={styles.logoutText}>Keluar</Text>
        </TouchableOpacity>
      </View>

      <PrimaryButton
        title="+ Tulis Diary Baru"
        onPress={() => router.push("/(private)/create")}
        style={styles.createBtn}
      />

      <ErrorBanner message={error} />

      <FlatList
        data={items}
        keyExtractor={(item) => String(item.id)}
        contentContainerStyle={styles.listContent}
        refreshControl={
          <RefreshControl
            refreshing={loading}
            onRefresh={() => {
              dispatch(fetchDiaries());
            }}
          />
        }
        ListEmptyComponent={
          !loading ? (
            <Card style={styles.emptyCard}>
              <Text style={styles.emptyTitle}>Belum ada catatan diary</Text>
              <Text style={styles.emptySub}>
                Tekan tombol di atas untuk mulai menulis ceritamu.
              </Text>
            </Card>
          ) : undefined
        }
        renderItem={({ item }) => (
          <TouchableOpacity
            onPress={() => router.push(`/(private)/detail/${item.id}`)}
          >
            <Card style={styles.itemCard}>
              <Text style={styles.itemTitle} numberOfLines={1}>
                {item.title}
              </Text>
              <Text style={styles.itemContent} numberOfLines={2}>
                {item.content}
              </Text>
            </Card>
          </TouchableOpacity>
        )}
      />
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingTop: 18,
    paddingRight: 56,
    marginBottom: 14,
  },
  userInfo: {
    flex: 1,
    marginRight: 10,
  },
  greeting: {
    fontSize: 19,
    fontWeight: "800",
    color: "#0F172A",
  },
  sub: {
    fontSize: 13,
    color: "#64748B",
    marginTop: 2,
  },
  logoutBtn: {
    backgroundColor: "#FEE2E2",
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
  },
  logoutText: {
    color: "#DC2626",
    fontWeight: "700",
    fontSize: 13,
  },
  createBtn: {
    marginBottom: 14,
  },
  listContent: {
    paddingBottom: 24,
  },
  itemCard: {
    marginBottom: 10,
  },
  itemTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: "#0F172A",
    marginBottom: 4,
  },
  itemContent: {
    fontSize: 14,
    color: "#475569",
    lineHeight: 20,
  },
  emptyCard: {
    alignItems: "center",
    paddingVertical: 28,
  },
  emptyTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: "#334155",
    marginBottom: 4,
  },
  emptySub: {
    fontSize: 13,
    color: "#64748B",
    textAlign: "center",
  },
});