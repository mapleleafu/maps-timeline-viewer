import type { LatLng, ParsedImport, SemanticSegment } from "@/types/timeline";

type AnyObj = Record<string, any>;

function toLatLng(p: AnyObj): LatLng | null {
  if (!p) return null;
  // Accept either {latitudeE7, longitudeE7} or {lat, lng}
  if (typeof p.latitudeE7 === "number" && typeof p.longitudeE7 === "number") {
    return { lat: p.latitudeE7 / 1e7, lng: p.longitudeE7 / 1e7 };
  }
  if (typeof p.lat === "number" && typeof p.lng === "number") {
    return { lat: p.lat, lng: p.lng };
  }
  return null;
}

export function parseSemanticSegments(json: AnyObj, sourceFileName: string): ParsedImport {
  const out: SemanticSegment[] = [];

  // Prefer new format: Semantic Location History -> Records.json -> semanticSegments
  const segments = Array.isArray(json.semanticSegments) ? json.semanticSegments : [];

  for (let i = 0; i < segments.length; i++) {
    const s = segments[i] || {};

    const id = typeof s.segmentId === "string" ? s.segmentId : undefined;
    const startTime = s.startTime || (s.startTimestamp ? s.startTimestamp : undefined);
    const endTime = s.endTime || (s.endTimestamp ? s.endTimestamp : undefined);

    // Stop block
    let stop = null;
    if (s.placeVisit && typeof s.placeVisit === "object") {
      const pv = s.placeVisit;
      const center = toLatLng(pv.centerLatE7 != null ? { latitudeE7: pv.centerLatE7, longitudeE7: pv.centerLngE7 } : pv.center);
      stop = {
        placeId: pv.placeId,
        name: pv.name || (pv.location && pv.location.name) || undefined,
        startTime: pv.startTime || pv.startTimestamp,
        endTime: pv.endTime || pv.endTimestamp,
        center: center || undefined,
      };
    }
    
    // path/polyline block
    let path = null;
    const pathObj = s.activitySegment || s.path || null;
    if (pathObj && typeof pathObj === "object") {
      const pts: LatLng[] = [];
      const rawPts = pathObj.points || pathObj.waypoints || pathObj.simplifiedPolyline || [];
      if (Array.isArray(rawPts)) {
        for (let j = 0; j < rawPts.length; j++) {
          const p = toLatLng(rawPts[j]);
          if (p) pts.push(p);
        }
      }
      path = {
        startTime: pathObj.startTime || pathObj.startTimestamp || startTime,
        endTime: pathObj.endTime || pathObj.endTimestamp || endTime,
        points: pts,
      };
    }

    out.push({ id, startTime, endTime, stop, path });
  }

  return {
    segments: out,
    importedAt: new Date().toISOString(),
    sourceFileName,
  };
}
