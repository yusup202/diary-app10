import { Link } from "expo-router";
import { useEffect, useState } from "react";
import { StyleSheet, Text, View } from "react-native";
import { clearAuthError, loginUser } from "../../src/authSlice";
import { useAppDispatch, useAppSelector } from "../../src/store";
import {
    Card,
    ErrorBanner,
    FieldLabel,
    PrimaryButton,
    ScreenContainer,
    StyledInput,
} from "../../src/ui";

export default function LoginScreen() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const { loading, error } = useAppSelector((state) => state.auth);
  const dispatch = useAppDispatch();

  useEffect(() => {
    dispatch(clearAuthError());
  }, [dispatch]);

  const handleLogin = () => {
    dispatch(loginUser({ email: email.trim(), password }));
  };

  return (
    <ScreenContainer style={styles.container}>
      <Card>
        <Text style={styles.title}>Diary App</Text>
        <Text style={styles.subtitle}>Masuk untuk mengakses catatan pribadimu</Text>

        <ErrorBanner message={error} />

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
            placeholder="Masukkan password"
            secureTextEntry
          />
        </View>

        <PrimaryButton
          title="Masuk"
          loading={loading}
          onPress={handleLogin}
          style={styles.button}
        />

        <View style={styles.footer}>
          <Text style={styles.footerText}>Belum punya akun? </Text>
          <Link href="/(auth)/register" style={styles.link}>
            Daftar di sini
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