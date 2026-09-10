// Mock data layer. Shapes mirror an eventual REST/websocket API so these
// arrays can be swapped for fetched data without touching the UI.

export type Bus = {
  id: string;
  serial: string;
  route: string;
  driver: string;
  conductor: string;
  location: string;
  speed: number;
  trip: number;
  tripsPlanned: number;
  tripsCompleted: number;
  fareToday: number;
  startTime: string;
  expectedEnd: string;
  camera: "Online" | "Offline";
  gps: "Online" | "Offline";
  /** normalized map coordinates, 0-100 */
  x: number;
  y: number;
};

export type EventCategory =
  | "Pothole"
  | "Damaged road"
  | "Missing divider"
  | "Missing zebra crossing"
  | "Damaged traffic sign"
  | "Waterlogging"
  | "Traffic congestion"
  | "Pedestrian safety"
  | "Other hazard";

export type Severity = "critical" | "high" | "moderate";

export type RoadEvent = {
  id: string;
  category: EventCategory;
  severity: Severity;
  detectedBy: string;
  detections: number;
  time: string;
  location: string;
  gps: string;
  confidence: number;
  verification: number;
  status: "Verified" | "Under review" | "Unverified";
  x: number;
  y: number;
};

export const areaName = "Chennai Metropolitan Area";

export const stats = [
  { label: "Active Buses", value: 100, note: "of 118 in service", tone: "primary" as const },
  { label: "Active Alerts", value: 24, note: "9 awaiting review", tone: "critical" as const },
  { label: "Road Issues", value: 18, note: "12 verified by 2+ buses", tone: "high" as const },
  { label: "Traffic Hotspots", value: 7, note: "3 worsening this hour", tone: "moderate" as const },
];

export const routes = [
  { id: "R-12", name: "R-12 · Central ⇄ Airport", color: "#3f7fbf" },
  { id: "R-07", name: "R-07 · Harbour ⇄ Ring Road", color: "#5aa27a" },
  { id: "R-21", name: "R-21 · North Depot ⇄ Tech Park", color: "#c08a3e" },
  { id: "R-33", name: "R-33 · Old Town Loop", color: "#9b6bb0" },
];

export const buses: Bus[] = [
  ["CN533", "R-12", "Raj Kumar", "Amit", "Anna Salai near Teynampet", 34, 3, 5, 2, 8420, "06:10", "14:30", 22, 46],
  ["CN321", "R-12", "Suresh Iyer", "Vikram", "Y Junction, Guindy", 12, 2, 5, 1, 5210, "06:40", "15:00", 38, 62],
  ["CN217", "R-07", "Mohan Das", "Praveen", "Z Road, Kotturpuram", 41, 4, 6, 3, 11250, "05:50", "13:50", 55, 34],
  ["CN148", "R-07", "Arun Selvam", "Naveen", "Harbour Gate 3", 0, 1, 6, 0, 1980, "08:20", "16:40", 68, 71],
  ["CN402", "R-21", "Bala Murugan", "Kiran", "North Depot exit ramp", 27, 3, 5, 2, 7640, "06:00", "14:20", 47, 18],
  ["CN455", "R-21", "Hari Prasad", "Sathish", "Outer Ring Road km 14", 52, 2, 5, 1, 4390, "07:10", "15:30", 76, 27],
  ["CN109", "R-33", "Dinesh Raja", "Manoj", "Old Town Market Street", 8, 5, 6, 4, 13120, "05:30", "13:10", 30, 78],
  ["CN276", "R-33", "Ganesh V", "Ravi", "Fort Circle", 19, 3, 6, 2, 8090, "06:25", "14:45", 18, 66],
  ["CN311", "R-12", "Karthik S", "Sanjay", "Mount Road flyover", 44, 4, 5, 3, 9870, "05:45", "14:05", 62, 52],
  ["CN364", "R-07", "Vijay Anand", "Deepak", "Adyar Bridge", 31, 2, 6, 1, 4720, "07:35", "16:00", 44, 84],
  ["CN190", "R-21", "Prakash M", "Ajith", "Tech Park Gate 1", 15, 4, 5, 3, 10240, "06:05", "14:25", 85, 44],
  ["CN228", "R-33", "Senthil K", "Rahul", "Temple Road crossing", 23, 1, 6, 0, 2140, "08:50", "17:10", 26, 30],
  ["CN507", "R-12", "Nithin Roy", "Charan", "Airport approach road", 58, 5, 5, 4, 14380, "05:20", "13:00", 88, 66],
  ["CN061", "R-07", "Elango R", "Surya", "Ring Road toll plaza", 37, 3, 6, 2, 8630, "06:15", "14:35", 72, 56],
  ["CN482", "R-21", "Ashok Pillai", "Yuvan", "Industrial Estate loop", 21, 2, 5, 1, 5480, "07:00", "15:20", 60, 12],
  ["CN173", "R-33", "Ramesh Babu", "Gokul", "Old Town Bus Stand", 0, 6, 6, 5, 15960, "05:10", "12:40", 12, 84],
].map(
  ([serial, route, driver, conductor, location, speed, trip, tripsPlanned, tripsCompleted, fareToday, startTime, expectedEnd, x, y]) =>
    ({
      id: serial as string,
      serial: serial as string,
      route: route as string,
      driver: driver as string,
      conductor: conductor as string,
      location: location as string,
      speed: speed as number,
      trip: trip as number,
      tripsPlanned: tripsPlanned as number,
      tripsCompleted: tripsCompleted as number,
      fareToday: fareToday as number,
      startTime: startTime as string,
      expectedEnd: expectedEnd as string,
      camera: (speed as number) === 0 && (serial as string) === "CN148" ? "Offline" : "Online",
      gps: "Online",
      x: x as number,
      y: y as number,
    }) satisfies Bus,
);

export const events: RoadEvent[] = [
  {
    id: "P102",
    category: "Pothole",
    severity: "critical",
    detectedBy: "CN533",
    detections: 6,
    time: "10:42 AM",
    location: "Road X, Teynampet",
    gps: "13.0392° N, 80.2489° E",
    confidence: 87,
    verification: 93,
    status: "Verified",
    x: 24,
    y: 44,
  },
  {
    id: "T318",
    category: "Traffic congestion",
    severity: "high",
    detectedBy: "CN321",
    detections: 4,
    time: "10:47 AM",
    location: "Y Junction, Guindy",
    gps: "13.0067° N, 80.2206° E",
    confidence: 91,
    verification: 88,
    status: "Verified",
    x: 40,
    y: 60,
  },
  {
    id: "W044",
    category: "Waterlogging",
    severity: "moderate",
    detectedBy: "CN217",
    detections: 2,
    time: "11:02 AM",
    location: "Z Road, Kotturpuram",
    gps: "13.0169° N, 80.2431° E",
    confidence: 78,
    verification: 61,
    status: "Under review",
    x: 53,
    y: 32,
  },
  {
    id: "D211",
    category: "Damaged road",
    severity: "high",
    detectedBy: "CN402",
    detections: 3,
    time: "09:58 AM",
    location: "North Depot ramp",
    gps: "13.1102° N, 80.2018° E",
    confidence: 84,
    verification: 74,
    status: "Under review",
    x: 46,
    y: 20,
  },
  {
    id: "Z077",
    category: "Missing zebra crossing",
    severity: "moderate",
    detectedBy: "CN109",
    detections: 1,
    time: "10:15 AM",
    location: "Old Town Market Street",
    gps: "13.0821° N, 80.2740° E",
    confidence: 69,
    verification: 34,
    status: "Unverified",
    x: 31,
    y: 76,
  },
  {
    id: "M019",
    category: "Missing divider",
    severity: "high",
    detectedBy: "CN455",
    detections: 3,
    time: "08:41 AM",
    location: "Outer Ring Road km 14",
    gps: "13.0955° N, 80.1502° E",
    confidence: 82,
    verification: 79,
    status: "Verified",
    x: 78,
    y: 25,
  },
  {
    id: "S140",
    category: "Damaged traffic sign",
    severity: "moderate",
    detectedBy: "CN190",
    detections: 2,
    time: "09:22 AM",
    location: "Tech Park Gate 1",
    gps: "12.9812° N, 80.2401° E",
    confidence: 74,
    verification: 58,
    status: "Under review",
    x: 84,
    y: 42,
  },
  {
    id: "PS023",
    category: "Pedestrian safety",
    severity: "critical",
    detectedBy: "CN276",
    detections: 5,
    time: "11:14 AM",
    location: "Fort Circle crossing",
    gps: "13.0788° N, 80.2872° E",
    confidence: 89,
    verification: 90,
    status: "Verified",
    x: 17,
    y: 64,
  },
  {
    id: "O009",
    category: "Other hazard",
    severity: "moderate",
    detectedBy: "CN364",
    detections: 1,
    time: "11:20 AM",
    location: "Adyar Bridge shoulder",
    gps: "13.0072° N, 80.2565° E",
    confidence: 63,
    verification: 29,
    status: "Unverified",
    x: 43,
    y: 82,
  },
  {
    id: "T402",
    category: "Traffic congestion",
    severity: "critical",
    detectedBy: "CN507",
    detections: 7,
    time: "11:26 AM",
    location: "Airport approach road",
    gps: "12.9899° N, 80.1693° E",
    confidence: 94,
    verification: 96,
    status: "Verified",
    x: 87,
    y: 64,
  },
];

export const eventMeta: Record<EventCategory, { color: string; glyph: string }> = {
  Pothole: { color: "#d1493f", glyph: "◍" },
  "Damaged road": { color: "#b5562c", glyph: "▲" },
  "Missing divider": { color: "#9b6bb0", glyph: "▮" },
  "Missing zebra crossing": { color: "#4a7fb5", glyph: "▤" },
  "Damaged traffic sign": { color: "#c08a3e", glyph: "⬟" },
  Waterlogging: { color: "#3d94a8", glyph: "≈" },
  "Traffic congestion": { color: "#d97b2b", glyph: "❰" },
  "Pedestrian safety": { color: "#c33f6d", glyph: "✚" },
  "Other hazard": { color: "#6b7280", glyph: "✱" },
};

export const severityLabel: Record<Severity, string> = {
  critical: "Critical",
  high: "High",
  moderate: "Moderate",
};
