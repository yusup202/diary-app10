import { useLocalSearchParams, useRouter } from "expo-router";
import { useEffect, useState } from "react";
import { StyleSheet, View } from "react-native";
import {
    clearDiaryError,
    fetchDiaryById,
    updateDiary,
} from "../../../src/diarySlice";
import { useAppDispatch, useAppSelector } from "../../../src/store";
import {
    Card,
    ErrorBanner,
    FieldLabel,
    PrimaryButton,
    ScreenContainer,
    StyledInput,
} from "../../../src/ui";

export default function EditDiaryScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { current, loading, error } = useAppSelector((state) => state.diary);
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const dispatch = useAppDispatch();
  const router = useRouter();

  useEffect(() => {
    dispatch(clearDiaryError());
    if (id && (!current || String(current.id) !== String(id))) {
      dispatch(fetchDiaryById(id));
    }
  }, [dispatch, id]);

  useEffect(() => {
    if (current && String(current.id) === String(id)) {
      setTitle(current.title);
      setContent(current.content);
    }
  }, [current, id]);

  const handleUpdate = async () => {
    if (!id) return;
    const result = await dispatch(
      updateDiary({
        id,
        title: title.trim(),
        content: content.trim(),
      })
    );
    if (updateDiary.fulfilled.match(result)) {
      router.back();
    }
  };

  return (
    <ScreenContainer>
      <Card>
        <ErrorBanner message={error} />

        <View style={styles.field}>
          <FieldLabel>Judul</FieldLabel>
          <StyledInput
            value={title}
            onChangeText={setTitle}
            placeholder="Judul catatan"
          />
        </View>

        <View style={styles.field}>
          <FieldLabel>Isi Catatan</FieldLabel>
          <StyledInput
            value={content}
            onChangeText={setContent}
            placeholder="Isi catatan..."
            multiline
            numberOfLines={6}
            style={styles.textArea}
            textAlignVertical="top"
          />
        </View>

        <PrimaryButton
          title="Perbarui Catatan"
          loading={loading}
          onPress={handleUpdate}
        />
      </Card>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  field: {
    marginBottom: 14,
  },
  textArea: {
    minHeight: 140,
  },
});