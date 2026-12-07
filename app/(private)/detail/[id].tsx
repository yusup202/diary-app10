import { useFocusEffect, useLocalSearchParams, useRouter } from "expo-router";
import { useCallback } from "react";
import { ActivityIndicator, Alert, StyleSheet, Text, View } from "react-native";
import { deleteDiary, fetchDiaryById } from "../../../src/diarySlice";
import { useAppDispatch, useAppSelector } from "../../../src/store";
import { Card, ErrorBanner, PrimaryButton, ScreenContainer } from "../../../src/ui";

export default function DiaryDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { current, loading, error } = useAppSelector((state) => state.diary);
  const dispatch = useAppDispatch();
  const router = useRouter();

  useFocusEffect(
    useCallback(() => {
      if (id) {
        dispatch(fetchDiaryById(id));
      }
    }, [dispatch, id])
  );

  const handleDelete = () => {
    if (!id) return;
    Alert.alert(
      "Hapus Catatan",
      "Yakin ingin menghapus catatan diary ini?",
      [
        { text: "Batal", style: "cancel" },
        {
          text: "Hapus",
          style: "destructive",
          onPress: async () => {
            const res = await dispatch(deleteDiary(id));
            if (deleteDiary.fulfilled.match(res)) {
              router.replace("/(private)");
            }
          },
        },
      ]
    );
  };

  if (loading && !current) {
    return (
      <ScreenContainer style={styles.center}>
        <ActivityIndicator size="large" color="#2563EB" />
      </ScreenContainer>
    );
  }

  return (
    <ScreenContainer>
      <ErrorBanner message={error} />

      {current ? (
        <Card>
          <Text style={styles.title}>{current.title}</Text>
          <Text style={styles.content}>{current.content}</Text>

          <View style={styles.actions}>
            <PrimaryButton
              title="Edit Catatan"
              variant="secondary"
              onPress={() => router.push(`/(private)/edit/${current.id}`)}
              style={styles.actionBtn}
            />
            <PrimaryButton
              title="Hapus"
              variant="danger"
              loading={loading}
              onPress={handleDelete}
              style={styles.actionBtn}
            />
          </View>
        </Card>
      ) : null}
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  center: {
    alignItems: "center",
    justifyContent: "center",
  },
  title: {
    fontSize: 22,
    fontWeight: "800",
    color: "#0F172A",
    marginBottom: 12,
  },
  content: {
    fontSize: 15,
    color: "#334155",
    lineHeight: 24,
    marginBottom: 20,
  },
  actions: {
    flexDirection: "row",
    gap: 10,
  },
  actionBtn: {
    flex: 1,
  },
});