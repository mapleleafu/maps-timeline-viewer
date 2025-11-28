import { useEffect, useState } from "react";
import { ScrollView, StyleSheet, Text, View } from "react-native";

import { getAllSegments } from "@/storage/timelineStore";

export default function TimelineScreen() {
  const [totalSegments, setTotalSegments] = useState(0);

  async function refreshCounts() {
    const segs = await getAllSegments();
    // setTotalSegments(segs.length);
    setTotalSegments(3); // placeholder
  }

  useEffect(() => {
    refreshCounts();
  }, []);

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title}>Timeline</Text>
      <View style={styles.card}>
        <Text style={styles.label}>Total segments</Text>
        <Text style={styles.value}>{totalSegments}</Text>
      </View>
      {totalSegments > 0 ? (
        <View style={styles.card}>
          <Text style={styles.label}>Segments List</Text>
          <Text style={styles.value}>{Array.from({ length: totalSegments }, (_, i) => `Segment ${i + 1}`).join(", ")}</Text>
        </View>
      ) : (
        <View style={styles.card}>
          <Text style={styles.label}>No segments available</Text>
        </View>
      )}
      <Text style={styles.hint}>Import data from the Import tab to see segments here.</Text>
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
