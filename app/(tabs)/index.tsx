import { useState, useEffect } from "react";
import { StyleSheet, View, Button, Text, Alert, ScrollView } from "react-native";
import * as DocumentPicker from "expo-document-picker";
import * as FileSystem from "expo-file-system";

import { parseSemanticSegments } from "@/utils/parseTimeline";
import { addImport, getAllSegments, loadStore } from "@/storage/timelineStore";

export default function HomeScreen() {
  const [totalSegments, setTotalSegments] = useState(0);
  const [importsCount, setImportsCount] = useState(0);

  async function refreshCounts() {
    const segs = await getAllSegments();
    setTotalSegments(segs.length);
    const s = await loadStore();
    setImportsCount(s.imports.length);
  }

  useEffect(() => {
    refreshCounts();
  }, []);

  async function onPickFile() {
    try {
      const res = await DocumentPicker.getDocumentAsync({
        type: ["application/json", "text/plain"],
        multiple: false,
        copyToCacheDirectory: true,
      });

      if (res.canceled) return;

      const f = res.assets[0];
      const content = await FileSystem.readAsStringAsync(f.uri, { encoding: "utf8" });

      let json: any = null;
      try {
        json = JSON.parse(content);
      } catch (e) {
        Alert.alert("Invalid JSON", "Could not parse the selected file.");
        return;
      }

      const parsed = parseSemanticSegments(json, f.name || "timeline.json");
      await addImport(parsed);
      await refreshCounts();
      Alert.alert("Imported", `Segments added: ${parsed.segments.length}`);
    } catch (e: any) {
      Alert.alert("Error", e && e.message ? e.message : "Unknown error");
    }
  }

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title}>Maps Timeline Viewer</Text>
      <View style={styles.card}>
        <Text style={styles.label}>Imports</Text>
        <Text style={styles.value}>{importsCount}</Text>
      </View>
      <View style={styles.card}>
        <Text style={styles.label}>Total segments</Text>
        <Text style={styles.value}>{totalSegments}</Text>
      </View>
      <View style={{ height: 16 }} />
      <Button title="Import Google Timeline JSON" onPress={onPickFile} />
      <View style={{ height: 12 }} />
      <Text style={styles.hint}>
        Export from Google Takeout → “Semantic Location History” → pick a Records.json (or similar).
      </Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 16, gap: 12 },
  title: { fontSize: 22, fontWeight: "700" },
  card: { padding: 12, borderRadius: 12, backgroundColor: "#1f2937" },
  label: { color: "#9ca3af", fontSize: 12 },
  value: { color: "white", fontSize: 18, fontWeight: "600" },
  hint: { color: "#9ca3af", fontSize: 12 },
});
