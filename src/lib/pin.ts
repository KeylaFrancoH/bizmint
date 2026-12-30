import AsyncStorage from "@react-native-async-storage/async-storage";
import * as SecureStore from "expo-secure-store";
import { Platform } from "react-native";

// Llavero de iOS / Keystore de Android. En la vista web no existe y se usa el almacenamiento normal.
const CLAVE = "mifinanza_pin";
const web = Platform.OS === "web";

export const guardarPin = (pin: string) =>
  web ? AsyncStorage.setItem(CLAVE, pin) : SecureStore.setItemAsync(CLAVE, pin);

export const leerPin = () => (web ? AsyncStorage.getItem(CLAVE) : SecureStore.getItemAsync(CLAVE));

export const borrarPin = () =>
  web ? AsyncStorage.removeItem(CLAVE) : SecureStore.deleteItemAsync(CLAVE);
