import React from "react";
import { Dimensions, ScrollView, StyleSheet, Text } from "react-native";
import { BarChart } from "react-native-chart-kit";
import { useProdutos } from "../context/ProdutosContext";
import { useConfig } from "../context/configContext";

export default function Analise() {
  const { vendas } = useProdutos();
  const { themeStyles } = useConfig();

  const produtosVendidos: Record<string, number> = {};

  vendas.forEach((venda) => {
    venda.itens.forEach((item) => {
      produtosVendidos[item.nome] =
        (produtosVendidos[item.nome] || 0) + item.quantidade;
    });
  });

  const produtosOrdenados = Object.entries(produtosVendidos).sort(
    (a, b) => b[1] - a[1]
  );

  const labels = produtosOrdenados.map(([nome]) =>
    nome.length > 8 ? nome.slice(0, 8) + "…" : nome
  );

  const data = produtosOrdenados.map(([_, qtd]) => qtd);

  const maisVendido = produtosOrdenados[0];
  const menosVendido = produtosOrdenados[produtosOrdenados.length - 1];

  return (
    <ScrollView style={{ flex: 1, backgroundColor: themeStyles.background }} contentContainerStyle={styles.container}>
      <Text style={[styles.title, { color: themeStyles.text }]}>📊 Análise de Vendas</Text>

      {maisVendido && (
        <Text style={[styles.subtitle, { color: themeStyles.text }]}>
          Mais vendido: {maisVendido[0]} ({maisVendido[1]} un)
        </Text>
      )}
      {menosVendido && (
        <Text style={[styles.subtitle, { color: themeStyles.text }]}>
          Menos vendido: {menosVendido[0]} ({menosVendido[1]} un)
        </Text>
      )}

      {labels.length > 0 && data.length > 0 && (
        <>
          <Text style={[styles.subtitle, { marginTop: 20, color: themeStyles.text }]}>Gráfico de vendas:</Text>

          <BarChart
            data={{
              labels: labels,
              datasets: [{ data: data }],
            }}
            width={Dimensions.get("window").width - 40}
            height={220}
            fromZero
            yAxisLabel=""
            yAxisSuffix=""
            chartConfig={{
              backgroundColor: themeStyles.background,
              backgroundGradientFrom: themeStyles.background,
              backgroundGradientTo: themeStyles.background,
              decimalPlaces: 0,
              color: (opacity = 1) => themeStyles.button,
              labelColor: (opacity = 1) => themeStyles.text,
              style: {
                borderRadius: 16,
              },
            }}
            style={{
              marginVertical: 8,
              borderRadius: 16,
            }}
          />

          <Text style={[styles.subtitle, { marginTop: 15, color: themeStyles.text }]}>Legenda:</Text>
          {produtosOrdenados.map(([nome]) => (
            <Text key={nome} style={[styles.text, { color: themeStyles.text }]}>• {nome}</Text>
          ))}
        </>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 20,
  },
  title: {
    fontSize: 22,
    fontWeight: "bold",
    textAlign: "center",
    marginBottom: 15,
  },
  subtitle: {
    fontSize: 16,
    marginBottom: 10,
  },
  text: {
    fontSize: 14,
  },
});
