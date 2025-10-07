import AsyncStorage from "@react-native-async-storage/async-storage";
import { Stack, useRouter } from "expo-router";
import { Alert, Button } from "react-native";

export default function Layout() {
  const router = useRouter();

  const handleLogout = async () => {
    Alert.alert(
      "ออกจากระบบ",
      "คุณต้องการออกจากระบบใช่หรือไม่?",
      [
        { text: "ยกเลิก", style: "cancel" },
        { text: "ตกลง", style: "destructive", onPress: async () => {
            await AsyncStorage.removeItem("token");
            router.replace("/");
        }}
      ]
    );
  };

  return (
    <Stack
      screenOptions={{
        headerStyle: { backgroundColor: "#4a90e2" },
        headerTintColor: "#fff",
      }}
    >
      <Stack.Screen name="index" options={{ headerShown: false }} />

      <Stack.Screen
        name="feed"
        options={{
          title: "ฟีด",
          headerRight: () => (
            <Button title="ออกจากระบบ" color="#FF0000FF" onPress={handleLogout} />
          ),
        }}
      />

      <Stack.Screen name="class" options={{ title: "สมาชิกชั้นปี" }} />
    </Stack>
  );
}
