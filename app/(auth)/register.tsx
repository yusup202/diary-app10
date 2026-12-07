import { Link } from "expo-router";
import { useEffect, useState } from "react";
import { StyleSheet, Text, View } from "react-native";
import { clearAuthError, registerUser } from "../../src/authSlice";
import { useAppDispatch, useAppSelector } from "../../src/store";
import {
    Card,
    ErrorBanner,
    FieldLabel,
    PrimaryButton,
    ScreenContainer,
    StyledInput,
} from "../../src/ui";

export default function RegisterScreen() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const { loading, error } = useAppSelector((state) => state.auth);
  const dispatch = useAppDispatch();

  useEffect(() => {
    dispatch(clearAuthError());
  }, [dispatch]);

  const handleRegister = () => {
    dispatch(
      registerUser({
        name: name.trim(),
        email: email.trim(),
        password,
      })
    );
  };

  return (
    <ScreenContainer style={styles.container}>
      <Card>
        <Text style={styles.title}>Buat Akun Baru</Text>
        <Text style={styles.subtitle}>Daftar untuk mulai menulis diary</Text>

        <ErrorBanner message={error} />

        <View style={styles.field}>
          <FieldLabel>Nama Lengkap</FieldLabel>
          <StyledInput
            value={name}
            onChangeText={setName}
            placeholder="Nama kamu"
          />
        </View>

        <View style={styles.field}>
          <FieldLabel>Email</FieldLabel>
          <StyledInput
            value={email}
            onChangeText={setEmail}
            placeholder="nama@email.com"
            keyboardType="email-address"
            autoCapitalize="none"
          />
        </View>

        <View style={styles.field}>
          <FieldLabel>Password</FieldLabel>
          <StyledInput
            value={password}
            onChangeText={setPassword}
            placeholder="Minimal 6 karakter"
            secureTextEntry
          />
        </View>

        <PrimaryButton
          title="Daftar"
          loading={loading}
          onPress={handleRegister}
          style={styles.button}
        />

        <View style={styles.footer}>
          <Text style={styles.footerText}>Sudah punya akun? </Text>
          <Link href="/(auth)/login" style={styles.link}>
            Masuk
          </Link>
        </View>
      </Card>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  container: {
    justifyContent: "center",
  },
  title: {
    fontSize: 24,
    fontWeight: "800",
    color: "#0F172A",
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 14,
    color: "#64748B",
    marginBottom: 16,
  },
  field: {
    marginBottom: 14,
  },
  button: {
    marginTop: 4,
  },
  footer: {
    flexDirection: "row",
    justifyContent: "center",
    marginTop: 16,
  },
  footerText: {
    color: "#475569",
    fontSize: 14,
  },
  link: {
    color: "#2563EB",
    fontWeight: "700",
    fontSize: 14,
  },
});