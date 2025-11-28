import type { ParsedImport, SemanticSegment } from "@/types/timeline";
import AsyncStorage from "@react-native-async-storage/async-storage";

const KEY = "timeline_imports_v1";

export type TimelineStore = {
  imports: ParsedImport[];
};

export async function loadStore(): Promise<TimelineStore> {
  const raw = await AsyncStorage.getItem(KEY);
  if (!raw) return { imports: [] };
  try {
    const parsed = JSON.parse(raw);
    if (parsed && Array.isArray(parsed.imports)) return parsed as TimelineStore;
  } catch (e) {}
  return { imports: [] };
}

export async function saveStore(s: TimelineStore): Promise<void> {
  await AsyncStorage.setItem(KEY, JSON.stringify(s));
}

export async function addImport(pi: ParsedImport): Promise<void> {
  const s = await loadStore();
  s.imports.push(pi);
  await saveStore(s);
}

export async function getAllSegments(): Promise<SemanticSegment[]> {
  const s = await loadStore();
  const out: SemanticSegment[] = [];
  for (let i = 0; i < s.imports.length; i++) {
    const imp = s.imports[i];
    if (imp && Array.isArray(imp.segments)) {
      for (let j = 0; j < imp.segments.length; j++) {
        out.push(imp.segments[j]);
      }
    }
  }
  return out;
}
