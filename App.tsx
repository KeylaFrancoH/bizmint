import { NunitoSans_400Regular } from "@expo-google-fonts/nunito-sans/400Regular";
import { NunitoSans_600SemiBold } from "@expo-google-fonts/nunito-sans/600SemiBold";
import { NunitoSans_700Bold } from "@expo-google-fonts/nunito-sans/700Bold";
import { NunitoSans_800ExtraBold } from "@expo-google-fonts/nunito-sans/800ExtraBold";
import MaterialCommunityIcons from "@expo/vector-icons/MaterialCommunityIcons";
import { useFonts } from "expo-font";
import * as SplashScreen from "expo-splash-screen";
import { StatusBar } from "expo-status-bar";
import React, { useEffect } from "react";
import { SafeAreaProvider } from "react-native-safe-area-context";
import RootNavigator from "./src/navigation/RootNavigator";
import { AppProvider, useApp } from "./src/state/AppContext";

SplashScreen.preventAutoHideAsync().catch(() => {});

function Raiz() {
  const { listo } = useApp();
  const [fuentes, error] = useFonts({
    NunitoSans_400Regular, NunitoSans_600SemiBold, NunitoSans_700Bold, NunitoSans_800ExtraBold,
    ...MaterialCommunityIcons.font,
  });
  const preparado = listo && (fuentes || !!error);
  useEffect(() => {
    if (preparado) SplashScreen.hideAsync().catch(() => {});
  }, [preparado]);
  return preparado ? <RootNavigator /> : null;
}

export default function App() {
  return (
    <SafeAreaProvider>
      <AppProvider>
        <StatusBar style="dark" />
        <Raiz />
      </AppProvider>
    </SafeAreaProvider>
  );
}
