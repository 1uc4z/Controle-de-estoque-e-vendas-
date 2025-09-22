import { useState } from "react";
import { Alert, FlatList, Modal, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from "react-native";
import { useProdutos } from "../context/ProdutosContext";
import { useConfig } from "../context/configContext";

export default function Vendas() {
  const { produtos, carrinho, adicionarAoCarrinho, removerDoCarrinho, finalizarCompra } = useProdutos();
  const { themeStyles } = useConfig();
  const [quantidade, setQuantidade] = useState("1");
  const [modalVisible, setModalVisible] = useState(false);
  const [valorPago, setValorPago] = useState("");
  const [search, setSearch] = useState(""); // 🔹 estado da pesquisa

  const adicionar = (index: number) => {
    const qtd = parseInt(quantidade);
    if (isNaN(qtd) || qtd <= 0) {
      Alert.alert("Erro", "Digite uma quantidade válida");
      return;
    }
    if (produtos[index].quantidade < qtd) {
      Alert.alert("Erro", "Estoque insuficiente");
      return;
    }
    adicionarAoCarrinho(index, qtd);
    setQuantidade("1");
  };

  const totalCarrinho = carrinho.reduce(
    (acc, item) => acc + produtos[item.index].preco * item.quantidade,
    0
  );

  const confirmarPagamento = () => {
    const valor = parseFloat(valorPago);
    if (isNaN(valor) || valor <= 0) {
      Alert.alert("Erro", "Digite um valor válido.");
      return;
    }
    if (valor < totalCarrinho) {
      Alert.alert("Erro", "O valor pago é menor que o total da compra.");
      return;
    }

    const troco = valor - totalCarrinho;
    finalizarCompra();
    setModalVisible(false);
    setValorPago("");

    Alert.alert(
      "Venda concluída",
      `Total: R$${totalCarrinho.toFixed(2)}\nPago: R$${valor.toFixed(2)}\nTroco: R$${troco.toFixed(2)}`
    );
  };

  // 🔹 Filtra produtos pela pesquisa
  const produtosFiltrados = produtos.filter((p) =>
    p.nome.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <ScrollView style={{ flex: 1, backgroundColor: themeStyles.background }} contentContainerStyle={styles.scrollContainer}>
      <View style={styles.container}>
        <Text style={[styles.title, { color: themeStyles.text }]}>🛒 Vendas</Text>

        {/* 🔹 Barra de Pesquisa */}
        <TextInput
          style={[styles.input, { borderColor: themeStyles.button, color: themeStyles.text }]}
          placeholder="Pesquisar produto..."
          placeholderTextColor={themeStyles.text}
          value={search}
          onChangeText={setSearch}
        />

        <TextInput
          style={[styles.input, { borderColor: themeStyles.button, color: themeStyles.text }]}
          placeholder="Quantidade"
          placeholderTextColor={themeStyles.text}
          value={quantidade}
          onChangeText={setQuantidade}
          keyboardType="numeric"
        />

        <FlatList
          data={produtosFiltrados}
          keyExtractor={(_, i) => i.toString()}
          renderItem={({ item, index }) => (
            <View style={styles.item}>
              <Text style={[styles.text, { color: themeStyles.text }]}>
                {item.nome} - {item.quantidade} un - R${item.preco}
              </Text>
              <TouchableOpacity style={[styles.button, { backgroundColor: themeStyles.button }]} onPress={() => adicionar(index)}>
                <Text style={styles.buttonText}>Adicionar</Text>
              </TouchableOpacity>
            </View>
          )}
          scrollEnabled={false}
          ListEmptyComponent={
            <Text style={[styles.text, { color: themeStyles.text, textAlign: "center", marginTop: 10 }]}>
              Nenhum produto encontrado.
            </Text>
          }
        />

        <Text style={[styles.subtitle, { color: themeStyles.text }]}>Carrinho:</Text>
        {carrinho.length === 0 ? (
          <Text style={[styles.text, { color: themeStyles.text }]}>Nenhum produto no carrinho.</Text>
        ) : (
          <FlatList
            data={carrinho}
            keyExtractor={(_, i) => i.toString()}
            renderItem={({ item }) => (
              <View style={styles.item}>
                <Text style={[styles.text, { color: themeStyles.text }]}>
                  {produtos[item.index].nome} - {item.quantidade} un
                </Text>
                <TouchableOpacity style={[styles.deleteButton, { backgroundColor: "#e74c3c" }]} onPress={() => removerDoCarrinho(item.index)}>
                  <Text style={styles.deleteText}>Remover</Text>
                </TouchableOpacity>
              </View>
            )}
            scrollEnabled={false}
          />
        )}

        <Text style={[styles.total, { color: themeStyles.text }]}>Total: R${totalCarrinho.toFixed(2)}</Text>

        <TouchableOpacity
          style={[styles.button, styles.finalizarButton, { backgroundColor: themeStyles.button }]}
          onPress={() => {
            if (carrinho.length === 0) {
              Alert.alert("Carrinho vazio", "Adicione produtos antes de finalizar.");
              return;
            }
            setModalVisible(true);
          }}
        >
          <Text style={styles.buttonText}>Finalizar Compra</Text>
        </TouchableOpacity>
      </View>

      {/* Modal para inserir valor pago */}
      <Modal
        visible={modalVisible}
        transparent
        animationType="slide"
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.modalContainer}>
          <View style={[styles.modalContent, { backgroundColor: themeStyles.background }]}>
            <Text style={[styles.subtitle, { color: themeStyles.text }]}>Informe o valor pago:</Text>
            <TextInput
              style={[styles.input, { borderColor: themeStyles.button, color: themeStyles.text }]}
              placeholder="R$"
              placeholderTextColor={themeStyles.text}
              value={valorPago}
              onChangeText={setValorPago}
              keyboardType="numeric"
            />
            <View style={styles.modalButtons}>
              <TouchableOpacity style={[styles.button, { backgroundColor: themeStyles.button }]} onPress={confirmarPagamento}>
                <Text style={styles.buttonText}>Confirmar</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.deleteButton, { marginLeft: 10 }]}
                onPress={() => setModalVisible(false)}
              >
                <Text style={styles.deleteText}>Cancelar</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scrollContainer: {
    paddingBottom: 80,
  },
  container: { flex: 1, padding: 20 },
  title: { fontSize: 22, fontWeight: "bold", marginBottom: 20, textAlign: "center" },
  subtitle: { fontSize: 18, marginTop: 20, marginBottom: 10, fontWeight: "bold" },
  text: { fontSize: 16 },
  item: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: "#ddd",
  },
  button: { paddingVertical: 6, paddingHorizontal: 12, borderRadius: 6 },
  buttonText: { color: "#fff", fontWeight: "bold" },
  deleteButton: { padding: 6, borderRadius: 6 },
  deleteText: { color: "#fff" },
  total: { fontSize: 18, fontWeight: "bold", marginTop: 15, textAlign: "right" },
  input: { borderWidth: 1, padding: 10, marginBottom: 15, borderRadius: 5 },
  finalizarButton: { marginTop: 20, alignSelf: "center", paddingHorizontal: 30 },

  // Estilos do modal
  modalContainer: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.5)",
    justifyContent: "center",
    alignItems: "center",
  },
  modalContent: {
    padding: 20,
    borderRadius: 10,
    width: "80%",
  },
  modalButtons: {
    flexDirection: "row",
    justifyContent: "flex-end",
    marginTop: 15,
  },
});
