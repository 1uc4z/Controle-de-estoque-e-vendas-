import { useRouter } from "expo-router";
import { FlatList, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { useProdutos } from "../context/ProdutosContext";
import { useConfig } from "../context/configContext";

export default function Relatorios() {
  const { vendas, excluirVenda } = useProdutos();
  const router = useRouter();
  const { themeStyles } = useConfig();

  const hoje = new Date();
  const hojeDia = hoje.getDate();
  const hojeMes = hoje.getMonth();
  const hojeAno = hoje.getFullYear();

  // Filtrar vendas do dia usando data local
  const vendasHoje = vendas.filter((v) => {
    const dataVenda = new Date(v.data);
    return (
      dataVenda.getDate() === hojeDia &&
      dataVenda.getMonth() === hojeMes &&
      dataVenda.getFullYear() === hojeAno
    );
  });
  const totalHoje = vendasHoje.reduce((acc, v) => acc + v.total, 0);

  // Filtrar vendas do mês usando data local
  const vendasMes = vendas.filter((v) => {
    const dataVenda = new Date(v.data);
    return dataVenda.getMonth() === hojeMes && dataVenda.getFullYear() === hojeAno;
  });
  const totalMes = vendasMes.reduce((acc, v) => acc + v.total, 0);

  return (
    <View style={[styles.container, { backgroundColor: themeStyles.background }]}>
      <Text style={[styles.title, { color: themeStyles.text }]}>📊 Relatórios</Text>

      <Text style={[styles.subtitle, { color: themeStyles.text }]}>Resumo:</Text>
      <Text style={[styles.text, { color: themeStyles.text }]}>Total de hoje: R$ {totalHoje.toFixed(2)}</Text>
      <Text style={[styles.text, { color: themeStyles.text }]}>Total do mês: R$ {totalMes.toFixed(2)}</Text>

      {/* Botão para análise de dados */}
      <TouchableOpacity
        style={[styles.button, { backgroundColor: themeStyles.button }]}
        onPress={() => router.push("/analise")}
      >
        <Text style={styles.buttonText}>Ir para Análise de Dados</Text>
      </TouchableOpacity>

      <Text style={[styles.subtitle, { marginTop: 20, color: themeStyles.text }]}>Todas as vendas:</Text>
      {vendas.length === 0 ? (
        <Text style={[styles.text, { color: themeStyles.text }]}>Nenhuma venda registrada.</Text>
      ) : (
        <FlatList
          data={vendas}
          keyExtractor={(_, i) => i.toString()}
          renderItem={({ item, index }) => (
            <View style={styles.vendaItem}>
              <View style={{ flex: 1 }}>
                <Text style={[styles.text, { color: themeStyles.text }]}>📅 {new Date(item.data).toLocaleString("pt-BR")}</Text>
                {item.itens.map((p, i) => (
                  <Text key={i} style={[styles.itemText, { color: themeStyles.text }]}>
                    {p.nome} - {p.quantidade} un - R${p.preco}
                  </Text>
                ))}
                <Text style={[styles.totalVenda, { color: themeStyles.text }]}>💰 Total: R${item.total.toFixed(2)}</Text>
              </View>

              <TouchableOpacity
                style={styles.deleteButton}
                onPress={() => excluirVenda(index)}
              >
                <Text style={styles.deleteText}>Excluir</Text>
              </TouchableOpacity>
            </View>
          )}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20 },
  title: {
    fontSize: 22,
    fontWeight: "bold",
    marginBottom: 20,
    textAlign: "center",
  },
  subtitle: { fontSize: 18, fontWeight: "bold", marginTop: 10, marginBottom: 5 },
  text: { fontSize: 16, marginBottom: 5 },
  vendaItem: {
    flexDirection: "row",
    justifyContent: "space-between",
    padding: 10,
    borderBottomWidth: 1,
    borderBottomColor: "#ddd",
    marginBottom: 10,
  },
  itemText: { fontSize: 14 },
  totalVenda: { fontSize: 16, fontWeight: "bold", marginTop: 5 },
  deleteButton: {
    backgroundColor: "#e74c3c",
    padding: 8,
    borderRadius: 6,
    alignSelf: "center",
    marginLeft: 10,
  },
  deleteText: { color: "#fff", fontWeight: "bold" },
  button: {
    paddingVertical: 12,
    borderRadius: 6,
    alignItems: "center",
    marginTop: 10,
  },
  buttonText: {
    color: "#fff",
    fontWeight: "bold",
    fontSize: 16,
  },
});
