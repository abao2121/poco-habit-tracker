import { Stack } from "expo-router";
import { Colors } from "@/constants/colors";

export default function RootLayout() {
  return (
    <Stack
      screenOptions={{ contentStyle: { backgroundColor: Colors.background } }}
    >
      <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
      <Stack.Screen name="habit/[title]" options={{ headerShown: false }} />
      <Stack.Screen name="habit/add" options={{ headerShown: false }} />
      <Stack.Screen name="settings" options ={{headerShown: false}}/>
    </Stack>
  );
}
