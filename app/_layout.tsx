import { Stack } from "expo-router";
import { ProdutosProvider } from "../context/ProdutosContext";
import { ConfigProvider } from "../context/configContext"; // importa o provider de config


export default function RootLayout() {
  return (
    <ConfigProvider>
    <ProdutosProvider>
    <Stack
  screenOptions={{
    headerShown: false, // mantém seu comportamento atual
  }}
/>
  </ProdutosProvider>
  </ConfigProvider>
  );
}
