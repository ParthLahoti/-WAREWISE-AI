// Mock data for the demo. Everything here is simulated.

export const ROWS = ["A", "B", "C", "D"];
export const RACKS = 6;
export const BIN_CAPACITY = 400; // units per bin
export const LEAD_TIME_DAYS = 7; // supplier lead time
export const SAFETY_DAYS = 3; // extra days of stock as buffer
export const STATUSES = ["Received", "Picked", "Packed", "Shipped"];

export const seedProducts = [
  { id: 1, sku: "ELC-1001", name: "Raspberry Pi 5 (8GB)", category: "Electronics", qty: 42, bin: "A1", daily: 6 },
  { id: 2, sku: "ELC-1002", name: "ESP32 Dev Board", category: "Electronics", qty: 310, bin: "A2", daily: 18 },
  { id: 3, sku: "ELC-1003", name: "LiPo Battery 5000mAh", category: "Electronics", qty: 25, bin: "A3", daily: 9 },
  { id: 4, sku: "ELC-1004", name: "Ultrasonic Sensor", category: "Electronics", qty: 280, bin: "A4", daily: 12 },
  { id: 5, sku: "MEC-2001", name: "Aluminium Profile 1m", category: "Mechanical", qty: 120, bin: "B1", daily: 5 },
  { id: 6, sku: "MEC-2002", name: "M3 Bolt Pack (100)", category: "Mechanical", qty: 360, bin: "B2", daily: 20 },
  { id: 7, sku: "MEC-2003", name: "Ball Bearing 608", category: "Mechanical", qty: 18, bin: "B3", daily: 7 },
  { id: 8, sku: "MEC-2004", name: "DC Gear Motor 12V", category: "Mechanical", qty: 64, bin: "B5", daily: 4 },
  { id: 9, sku: "PKG-3001", name: "Carton Box Medium", category: "Packaging", qty: 390, bin: "C1", daily: 35 },
  { id: 10, sku: "PKG-3002", name: "Bubble Wrap Roll", category: "Packaging", qty: 40, bin: "C2", daily: 8 },
  { id: 11, sku: "PKG-3003", name: "Packing Tape", category: "Packaging", qty: 220, bin: "C4", daily: 15 },
  { id: 12, sku: "AGR-4001", name: "Soil Moisture Sensor", category: "Agri-tech", qty: 75, bin: "C6", daily: 6 },
  { id: 13, sku: "AGR-4002", name: "Solenoid Valve 12V", category: "Agri-tech", qty: 12, bin: "D1", daily: 3 },
  { id: 14, sku: "AGR-4003", name: "Spray Nozzle Set", category: "Agri-tech", qty: 150, bin: "D2", daily: 5 },
  { id: 15, sku: "AGR-4004", name: "Peristaltic Pump", category: "Agri-tech", qty: 30, bin: "D4", daily: 2 },
  { id: 16, sku: "SAF-5001", name: "Safety Gloves (pair)", category: "Safety", qty: 260, bin: "D5", daily: 10 },
  { id: 17, sku: "SAF-5002", name: "Hi-Vis Vest", category: "Safety", qty: 9, bin: "D6", daily: 2 },
  { id: 18, sku: "ELC-1005", name: "CAN Transceiver Module", category: "Electronics", qty: 140, bin: "A6", daily: 8 },
];

export const seedOrders = [
  { id: "ORD-1041", customer: "AgroTech Pune", city: "Pune", status: "Received", items: [{ productId: 2, qty: 20 }, { productId: 12, qty: 10 }, { productId: 14, qty: 5 }] },
  { id: "ORD-1042", customer: "RoboLabs Bengaluru", city: "Bengaluru", status: "Received", items: [{ productId: 1, qty: 4 }, { productId: 8, qty: 6 }, { productId: 6, qty: 10 }, { productId: 18, qty: 4 }] },
  { id: "ORD-1043", customer: "Kisan Drones", city: "Nagpur", status: "Picked", items: [{ productId: 3, qty: 8 }, { productId: 13, qty: 4 }] },
  { id: "ORD-1044", customer: "MakerHub Delhi", city: "Delhi", status: "Packed", items: [{ productId: 4, qty: 15 }, { productId: 9, qty: 30 }] },
  { id: "ORD-1045", customer: "FarmSense Indore", city: "Indore", status: "Received", items: [{ productId: 15, qty: 3 }, { productId: 16, qty: 20 }, { productId: 10, qty: 5 }, { productId: 5, qty: 8 }] },
  { id: "ORD-1040", customer: "AutoParts Chennai", city: "Chennai", status: "Shipped", items: [{ productId: 7, qty: 10 }, { productId: 11, qty: 12 }] },
];

// Orders per day for the last 7 days (simulated history)
export const weeklyOrders = [18, 24, 21, 30, 27, 35, 31];
