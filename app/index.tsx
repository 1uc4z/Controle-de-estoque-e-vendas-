import { useRouter } from "expo-router";
import { Image, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { useConfig } from "../context/configContext";

export default function Login() {
  const router = useRouter();
  const { config, themeStyles } = useConfig();

  // garante logo default sem crash
  let logoSource: any;
  try {
    logoSource = config.logoUri
      ? { uri: config.logoUri }
      : require("../assets/logo.png"); // precisa estar em app/assets/logo.png
  } catch (e) {
    logoSource = { uri: "https://via.placeholder.com/180" }; // fallback online
  }

  return (
    <View style={[styles.container, { backgroundColor: themeStyles.background }]}>
      <Image
        source={logoSource}
        style={styles.logo}
        resizeMode="contain"
      />
      <Text style={[styles.title, { color: themeStyles.text }]}>
        Bem-vindo Empreendedor
      </Text>
      <TouchableOpacity
        style={[styles.button, { backgroundColor: themeStyles.button }]}
        onPress={() => router.replace("/home")}
      >
        <Text style={styles.buttonText}>Entrar</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: "center", justifyContent: "center" },
  logo: { width: 180, height: 180, marginBottom: 20 },
  title: { fontSize: 22, fontWeight: "bold", marginBottom: 20 },
  button: { padding: 12, borderRadius: 8, width: "80%", alignItems: "center" },
  buttonText: { color: "#fff", fontSize: 16, fontWeight: "bold" },
});
