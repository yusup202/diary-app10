import { Stack } from "expo-router";

export default function PrivateLayout() {
  return (
    <Stack>
      <Stack.Screen name="index" options={{ title: "Catatan Diary" }} />
      <Stack.Screen name="create" options={{ title: "Tulis Diary Baru" }} />
      <Stack.Screen name="detail/[id]" options={{ title: "Detail Diary" }} />
      <Stack.Screen name="edit/[id]" options={{ title: "Edit Diary" }} />
    </Stack>
  );
}