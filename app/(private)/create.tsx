import { useRouter } from "expo-router";
import { useEffect, useState } from "react";
import {
    Alert,
    KeyboardAvoidingView,
    Platform,
    ScrollView,
    StyleSheet,
    View,
} from "react-native";
import { clearDiaryError, createDiary } from "../../src/diarySlice";
import { useAppDispatch, useAppSelector } from "../../src/store";
import {
    Card,
    ErrorBanner,
    FieldLabel,
    PrimaryButton,
    ScreenContainer,
    StyledInput,
} from "../../src/ui";

export default function CreateDiaryScreen() {
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const { loading, error } = useAppSelector((state) => state.diary);
  const dispatch = useAppDispatch();
  const router = useRouter();

  useEffect(() => {
    dispatch(clearDiaryError());
  }, [dispatch]);

  const handleSave = async () => {
    const trimmedTitle = title.trim();
    const trimmedContent = content.trim();

    if (!trimmedTitle || !trimmedContent) {
      Alert.alert("Peringatan", "Judul dan isi catatan wajib diisi.");
      return;
    }

    const result = await dispatch(
      createDiary({ title: trimmedTitle, content: trimmedContent })
    );

    if (createDiary.fulfilled.match(result)) {
      router.back();
    } else {
      const msg =
        (result.payload as string) ||
        result.error?.message ||
        "Gagal menyimpan catatan";
      Alert.alert("Gagal Menyimpan", msg);
    }
  };

  return (
    <ScreenContainer>
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : undefined}
        style={styles.flex}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
        >
          <Card style={styles.card}>
            <View style={styles.bannerWrapper}>
              <ErrorBanner message={error} />
            </View>

            <View style={styles.field}>
              <FieldLabel>Judul</FieldLabel>
              <StyledInput
                value={title}
                onChangeText={setTitle}
                placeholder="Judul catatan hari ini"
              />
            </View>

            <View style={styles.field}>
              <FieldLabel>Isi Catatan</FieldLabel>
              <StyledInput
                value={content}
                onChangeText={setContent}
                placeholder="Tuliskan ceritamu di sini..."
                multiline
                numberOfLines={6}
                style={styles.textArea}
                textAlignVertical="top"
              />
            </View>

            <PrimaryButton
              title="Simpan Catatan"
              loading={loading}
              onPress={handleSave}
            />
          </Card>
        </ScrollView>
      </KeyboardAvoidingView>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
  scrollContent: {
    paddingTop: 14,
    paddingBottom: 28,
  },
  card: {
    marginTop: 6,
  },
  bannerWrapper: {
    marginBottom: 8,
  },
  field: {
    marginBottom: 14,
  },
  textArea: {
    minHeight: 140,
  },
});