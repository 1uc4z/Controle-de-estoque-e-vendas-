import { useRouter } from "expo-router";
import { Image, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { useConfig } from "../context/configContext";

export default function Home() {
  const router = useRouter();
  const { config, themeStyles } = useConfig();

  return (
    <View style={[styles.container, { backgroundColor: themeStyles.background }]}>
      <Image
        source={config.logoUri ? { uri: config.logoUri } : require("../assets/logo.png")}
        style={{ width: 120, height: 120, marginBottom: 20 }}
        resizeMode="contain"
      />
      <Text style={[styles.title, { color: themeStyles.text }]}>Menu Principal</Text>

      <TouchableOpacity style={[styles.button, { backgroundColor: themeStyles.button }]} onPress={() => router.push("/estoque")}>
        <Text style={styles.buttonText}>📦 Estoque</Text>
      </TouchableOpacity>

      <TouchableOpacity style={[styles.button, { backgroundColor: themeStyles.button }]} onPress={() => router.push("/cadastro")}>
        <Text style={styles.buttonText}>➕ Cadastrar Produto</Text>
      </TouchableOpacity>

      <TouchableOpacity style={[styles.button, { backgroundColor: themeStyles.button }]} onPress={() => router.push("/vendas")}>
        <Text style={styles.buttonText}>💰 Vendas</Text>
      </TouchableOpacity>

      <TouchableOpacity style={[styles.button, { backgroundColor: themeStyles.button }]} onPress={() => router.push("/relatorios")}>
        <Text style={styles.buttonText}>📊 Relatórios</Text>
      </TouchableOpacity>

      <TouchableOpacity style={[styles.button, { backgroundColor: themeStyles.button }]} onPress={() => router.push("/configuracoes")}>
        <Text style={styles.buttonText}>⚙️ Configurações</Text>
      </TouchableOpacity>

    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: "center", justifyContent: "center", padding: 20 },
  title: { fontSize: 22, marginBottom: 20, fontWeight: "bold" },
  button: { padding: 12, borderRadius: 8, width: "80%", marginBottom: 10, alignItems: "center" },
  buttonText: { color: "#fff", fontSize: 16, fontWeight: "bold" },
});