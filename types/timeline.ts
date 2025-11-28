export type LatLng = { lat: number; lng: number };

export type SemanticStop = {
  placeId?: string;
  name?: string;
  startTime?: string;
  endTime?: string;
  center?: LatLng;
};

export type SemanticPath = {
  startTime?: string;
  endTime?: string;
  points: LatLng[];
};

export type SemanticSegment = {
  id?: string;
  startTime?: string;
  endTime?: string;
  stop?: SemanticStop | null;
  path?: SemanticPath | null;
};

export type ParsedImport = {
  segments: SemanticSegment[];
  importedAt: string;
  sourceFileName: string;
};
