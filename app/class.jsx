import AsyncStorage from "@react-native-async-storage/async-storage";
import { Picker } from "@react-native-picker/picker";
import { useEffect, useState } from "react";
import { Alert, FlatList, Text, View } from "react-native";
import { apiFetch } from "../utils/api";

export default function ClassInfo() {
  const [year, setYear] = useState("2565");
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(false);

  const years = Array.from({ length: 2565 - 2553 + 1 }, (_, i) => (2554 + i).toString());

  const loadMembers = async (selectedYear) => {
    try {
      setLoading(true);
      const token = await AsyncStorage.getItem("token");
      if (!token) return Alert.alert("Token ไม่ถูกเก็บ กรุณา login ใหม่");

      const data = await apiFetch(`/class/${selectedYear}`, {
        headers: { Authorization: `Bearer ${token}` }
      });

      const list = Array.isArray(data.data) ? data.data : [];
      setMembers(list);

    } catch (e) {
      console.error("Load members error:", e);
      Alert.alert("Error", e.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadMembers(year);
  }, [year]);

  return (
    <View style={{ flex: 1, padding: 16 }}>
      <Text style={{ fontSize: 22, fontWeight: "bold", marginBottom: 12 }}>
        สมาชิกตามปีที่เลือก
      </Text>

      <Picker
        selectedValue={year}
        onValueChange={(v) => setYear(v)}
        style={{ height: 50, width: 150, marginBottom: 16 }}
      >
        {years.map((y) => (
          <Picker.Item key={y} label={y} value={y} />
        ))}
      </Picker>

      <FlatList
        data={members}
        keyExtractor={(item) => item.education?.studentId || item.email || Math.random().toString()}
        renderItem={({ item }) => (
          <View style={{ borderWidth: 1, padding: 8, marginVertical: 4, borderRadius: 6 }}>
            <Text>ชื่อ: {item.firstname} {item.lastname}</Text>
            <Text>รหัสนักศึกษา: {item.education?.studentId}</Text>
            <Text>สาขา: {item.education?.major}</Text>
          </View>
        )}
        ListEmptyComponent={() => !loading && <Text>ไม่มีสมาชิก</Text>}
      />
    </View>
  );
}
