/**
 * Authoritative corridor-constrained indoor & outdoor navigation geometry for
 * Sahyadri College of Engineering and Management (Main Building Floors 0–5 +
 * Outdoor Campus Master Plan).
 *
 * Coordinate System:
 * - Each floor plan uses the EXACT natural pixel dimensions (mapWidth x mapHeight)
 *   of its perspective-cropped photograph under /public/campus/floors/.
 * - Room map markers (markerX/Y) may sit inside rooms for legibility.
 * - Every navigation node (routing endpoints, junctions, turns, staircase landings)
 *   sits strictly inside a verified walkable grey corridor/lobby rectangle.
 * - Zero edges cross courtyards, walls, or classroom/lab interiors.
 * - Multi-floor transitions occur ONLY at physically stacked staircase cores
 *   visible in the architectural floor plans (no fabricated lifts or exits).
 */

export const FLOOR_GEOMETRY = {
  f_main_0: {
    floorId: "f_main_0",
    level: 0,
    name: "Ground Floor",
    mapImageUrl: "/campus/floors/ground-floor.jpg",
    width: 1400,
    height: 1891,
    hasWorkshopInset: true,
    workshopLabel: "Workshop Ground Floor (Rooms 45–47)",
    // [x1, y1, x2, y2] grey corridor / foyer / public study spaces
    walkableRegions: [
      { id: "g_north", x1: 255, y1: 418, x2: 1295, y2: 478, label: "North Main Corridor" },
      { id: "g_west", x1: 255, y1: 418, x2: 315, y2: 1245, label: "West Corridor" },
      { id: "g_west_low_pad", x1: 255, y1: 1125, x2: 475, y2: 1245, label: "Study Space 43" },
      { id: "g_sw_corr", x1: 400, y1: 1125, x2: 475, y2: 1625, label: "South-West Corridor" },
      { id: "g_entry_foyer", x1: 265, y1: 1465, x2: 475, y2: 1625, label: "Main Entrance Foyer" },
      { id: "g_south_lab_corr", x1: 350, y1: 1560, x2: 1295, y2: 1625, label: "South CSE Lab Corridor" },
      { id: "g_mid_north_ew", x1: 255, y1: 745, x2: 865, y2: 815, label: "North-Mid Corridor" },
      { id: "g_east_mid_ew", x1: 800, y1: 755, x2: 1295, y2: 815, label: "East-Mid Corridor" },
      { id: "g_center_ns", x1: 800, y1: 418, x2: 865, y2: 1235, label: "Central Corridor" },
      { id: "g_east_ns", x1: 1110, y1: 418, x2: 1170, y2: 815, label: "East Corridor" },
      { id: "g_lower_mid_ew", x1: 255, y1: 1125, x2: 895, y2: 1235, label: "Lower-Mid Corridor" },
      { id: "g_study_21", x1: 710, y1: 1080, x2: 895, y2: 1235, label: "Study Space 21" },
      { id: "g_cse_north_ew", x1: 800, y1: 1185, x2: 1195, y2: 1245, label: "CSE Dept Corridor" },
      { id: "g_south_center_ns", x1: 815, y1: 1165, x2: 880, y2: 1625, label: "South-Central Corridor" },
      { id: "g_east_lab5_ns", x1: 1130, y1: 1165, x2: 1195, y2: 1625, label: "East Lab-5 Corridor" },
    ],
    // Non-walkable courtyard voids & major restricted interiors (must never be crossed)
    blockedRegions: [
      { id: "g_cy1", x1: 935, y1: 1285, x2: 1110, y2: 1510, label: "Courtyard 1 Void" },
      { id: "g_cy2", x1: 350, y1: 970, x2: 660, y2: 1105, label: "Courtyard 2 Void" },
      { id: "g_cy3", x1: 350, y1: 510, x2: 665, y2: 710, label: "Courtyard 3 Void" },
      { id: "g_cy4", x1: 895, y1: 500, x2: 1095, y2: 710, label: "Courtyard 4 Void" },
      { id: "g_guest_lounge", x1: 495, y1: 1385, x2: 635, y2: 1535, label: "Guest Lounge & Rest Area" },
      { id: "g_center_exc", x1: 695, y1: 1390, x2: 805, y2: 1545, label: "Room 31 Center for Excellence" },
    ],
  },

  f_main_1: {
    floorId: "f_main_1",
    level: 1,
    name: "First Floor",
    mapImageUrl: "/campus/floors/first-floor.jpg",
    width: 1400,
    height: 1844,
    hasWorkshopInset: true,
    workshopLabel: "Workshop First Floor (Rooms 138–139)",
    walkableRegions: [
      { id: "f1_north", x1: 205, y1: 420, x2: 1290, y2: 478, label: "North Corridor" },
      { id: "f1_west", x1: 215, y1: 420, x2: 278, y2: 1235, label: "West Corridor" },
      { id: "f1_mid_west_ew", x1: 205, y1: 750, x2: 795, y2: 812, label: "Mid-West Corridor" },
      { id: "f1_mid_east_ew", x1: 735, y1: 760, x2: 1280, y2: 818, label: "Mid-East Corridor" },
      { id: "f1_center_ns", x1: 735, y1: 420, x2: 795, y2: 818, label: "Central Corridor" },
      { id: "f1_east_ns", x1: 1055, y1: 420, x2: 1118, y2: 818, label: "East Corridor" },
      { id: "f1_lower_mid_ew", x1: 205, y1: 1140, x2: 785, y2: 1212, label: "Lower-Mid Corridor" },
      { id: "f1_lib_entry", x1: 265, y1: 1140, x2: 350, y2: 1400, label: "Library Entry Corridor" },
      { id: "f1_study_119", x1: 645, y1: 1035, x2: 785, y2: 1215, label: "Study Space 119" },
      { id: "f1_ece_mid_ew", x1: 725, y1: 1230, x2: 1135, y2: 1290, label: "ECE Dept Corridor" },
      { id: "f1_south_center_ns", x1: 725, y1: 1150, x2: 785, y2: 1580, label: "South-Central Corridor" },
      { id: "f1_east_ece_ns", x1: 1075, y1: 1150, x2: 1135, y2: 1580, label: "East ECE Corridor" },
      { id: "f1_south_ew", x1: 475, y1: 1515, x2: 1135, y2: 1580, label: "South ECE Lab Corridor" },
    ],
    blockedRegions: [
      { id: "f1_cy_nw", x1: 295, y1: 505, x2: 590, y2: 715, label: "NW Courtyard Void" },
      { id: "f1_cy_ne", x1: 815, y1: 505, x2: 1035, y2: 715, label: "NE Courtyard Void" },
      { id: "f1_seminar", x1: 300, y1: 840, x2: 585, y2: 970, label: "Seminar Hall Interior" },
      { id: "f1_cy_mid", x1: 300, y1: 1005, x2: 595, y2: 1125, label: "Mid Courtyard Void" },
      { id: "f1_cy_se", x1: 825, y1: 1270, x2: 1045, y2: 1495, label: "SE Courtyard Void" },
    ],
  },

  f_main_2: {
    floorId: "f_main_2",
    level: 2,
    name: "Second Floor",
    mapImageUrl: "/campus/floors/second-floor.jpg",
    width: 1400,
    height: 1866,
    hasWorkshopInset: true,
    workshopLabel: "Workshop Second Floor (Rooms 241–243)",
    walkableRegions: [
      { id: "f2_north", x1: 220, y1: 425, x2: 1295, y2: 482, label: "North Corridor" },
      { id: "f2_west", x1: 220, y1: 425, x2: 282, y2: 1200, label: "West Science Lab Corridor" },
      { id: "f2_mid_ew", x1: 220, y1: 760, x2: 1285, y2: 830, label: "Main Mid Corridor" },
      { id: "f2_center_ns", x1: 745, y1: 425, x2: 808, y2: 830, label: "Central Corridor" },
      { id: "f2_mid_center_ns", x1: 745, y1: 760, x2: 808, y2: 1190, label: "Intel Lab Central Corridor" },
      { id: "f2_east_ns", x1: 1065, y1: 425, x2: 1128, y2: 830, label: "East Corridor" },
      { id: "f2_lower_mid_ew", x1: 220, y1: 1120, x2: 808, y2: 1190, label: "Lower-Mid Corridor" },
      { id: "f2_lib_entry", x1: 290, y1: 1120, x2: 385, y2: 1390, label: "Library (SF) Entry Corridor" },
      { id: "f2_study_221", x1: 685, y1: 1050, x2: 808, y2: 1205, label: "Study Space 221" },
      { id: "f2_ise_ew", x1: 745, y1: 1225, x2: 1155, y2: 1285, label: "ISE Dept Corridor" },
      { id: "f2_south_center_ns", x1: 745, y1: 1150, x2: 808, y2: 1580, label: "South-Central Corridor" },
      { id: "f2_east_ise_ns", x1: 1090, y1: 1150, x2: 1155, y2: 1580, label: "East ISE Corridor" },
      { id: "f2_south_ew", x1: 475, y1: 1515, x2: 1155, y2: 1580, label: "South IS Lab Corridor" },
    ],
    blockedRegions: [
      { id: "f2_cy_nw", x1: 315, y1: 515, x2: 605, y2: 720, label: "Courtyard 4 Void" },
      { id: "f2_cy_ne", x1: 830, y1: 515, x2: 1045, y2: 725, label: "NE Courtyard Void" },
      { id: "f2_drawing", x1: 315, y1: 850, x2: 605, y2: 965, label: "Drawing Room Interior" },
      { id: "f2_cy_mid", x1: 315, y1: 995, x2: 610, y2: 1105, label: "Mid Courtyard Void" },
      { id: "f2_cy_se", x1: 835, y1: 1275, x2: 1065, y2: 1495, label: "SE Courtyard Void" },
    ],
  },

  f_main_3: {
    floorId: "f_main_3",
    level: 3,
    name: "Third Floor",
    mapImageUrl: "/campus/floors/third-floor.jpg",
    width: 1400,
    height: 1851,
    hasWorkshopInset: true,
    workshopLabel: "Workshop Third Floor (Rooms 347–349)",
    walkableRegions: [
      { id: "f3_north", x1: 205, y1: 368, x2: 1290, y2: 428, label: "North Corridor" },
      { id: "f3_west", x1: 245, y1: 368, x2: 305, y2: 1165, label: "West Corridor" },
      { id: "f3_mid_ew", x1: 205, y1: 690, x2: 1270, y2: 758, label: "Main Mid Corridor" },
      { id: "f3_center_ns", x1: 738, y1: 368, x2: 800, y2: 758, label: "Central Corridor" },
      { id: "f3_east_ns", x1: 1042, y1: 368, x2: 1105, y2: 758, label: "East Corridor" },
      { id: "f3_lower_mid_ew", x1: 205, y1: 1082, x2: 798, y2: 1142, label: "Lower-Mid Corridor" },
      { id: "f3_east_mid_ew", x1: 738, y1: 1095, x2: 1160, y2: 1152, label: "East Study Corridor" },
      { id: "f3_south_center_ns", x1: 735, y1: 1082, x2: 798, y2: 1538, label: "South-Central Corridor" },
      { id: "f3_east_low_ns", x1: 1095, y1: 1095, x2: 1160, y2: 1538, label: "East Lower Corridor" },
      { id: "f3_south_ew", x1: 468, y1: 1475, x2: 1160, y2: 1538, label: "South Classroom Corridor" },
    ],
    blockedRegions: [
      { id: "f3_cy_nw", x1: 300, y1: 460, x2: 590, y2: 660, label: "Courtyard 4 Void" },
      { id: "f3_cy_ne", x1: 815, y1: 460, x2: 1020, y2: 660, label: "NE Courtyard Void" },
      { id: "f3_cy_mid", x1: 295, y1: 930, x2: 595, y2: 1055, label: "Mid Courtyard Void" },
      { id: "f3_cy_se", x1: 825, y1: 1225, x2: 1060, y2: 1445, label: "SE Courtyard Void" },
    ],
  },

  f_main_4: {
    floorId: "f_main_4",
    level: 4,
    name: "Fourth Floor",
    mapImageUrl: "/campus/floors/fourth-floor.jpg",
    width: 1400,
    height: 1904,
    hasWorkshopInset: true,
    workshopLabel: "Workshop Fourth Floor (Guest House & Stair)",
    walkableRegions: [
      { id: "f4_north", x1: 205, y1: 388, x2: 1290, y2: 448, label: "North Corridor" },
      { id: "f4_west", x1: 205, y1: 388, x2: 268, y2: 778, label: "West Corridor" },
      { id: "f4_south_ew", x1: 205, y1: 710, x2: 1280, y2: 778, label: "South Corridor" },
      { id: "f4_center_ns", x1: 735, y1: 388, x2: 798, y2: 778, label: "Central Corridor" },
      { id: "f4_east_ns", x1: 1052, y1: 388, x2: 1118, y2: 778, label: "East Corridor" },
    ],
    blockedRegions: [
      { id: "f4_cy_nw", x1: 295, y1: 480, x2: 590, y2: 685, label: "West Courtyard Void" },
      { id: "f4_cy_ne", x1: 815, y1: 480, x2: 1028, y2: 685, label: "East Courtyard Void" },
    ],
  },

  f_main_5: {
    floorId: "f_main_5",
    level: 5,
    name: "Fifth Floor",
    mapImageUrl: "/campus/floors/fifth-floor.jpg",
    width: 1400,
    height: 1983,
    hasWorkshopInset: false,
    workshopLabel: null,
    walkableRegions: [
      { id: "f5_north", x1: 735, y1: 392, x2: 1290, y2: 448, label: "North Corridor" },
      { id: "f5_west", x1: 735, y1: 392, x2: 798, y2: 795, label: "West Corridor" },
      { id: "f5_east", x1: 1068, y1: 392, x2: 1130, y2: 795, label: "East Corridor" },
      { id: "f5_south", x1: 735, y1: 732, x2: 1290, y2: 795, label: "South Corridor" },
    ],
    blockedRegions: [
      { id: "f5_cy_main", x1: 825, y1: 480, x2: 1045, y2: 705, label: "Central Courtyard Void" },
    ],
  },
};

/**
 * Helper to create a navigation node cleanly.
 */
function n(id, code, label, floorId, nodeType, x, y, roomId = null) {
  const f = FLOOR_GEOMETRY[floorId];
  return {
    id,
    code,
    label,
    floorId,
    floorLevel: f.level,
    floorName: f.name,
    nodeType,
    x,
    y,
    roomId,
  };
}

/**
 * Helper to create bidirectional corridor edges with exact Euclidean distance
 * computed from waypoint polylines (or explicit stair cost for floor changes).
 */
function biEdge(list, idBase, fromId, toId, nodeMap, instructionFwd, instructionRev, opts = {}) {
  const a = nodeMap.get(fromId);
  const b = nodeMap.get(toId);
  if (!a || !b) throw new Error(`Missing nav node for edge ${idBase}: ${fromId} <-> ${toId}`);
  const waypoints = opts.waypoints || [];
  let dist = opts.distance;
  if (typeof dist !== "number") {
    const pts = [{ x: a.x, y: a.y }, ...waypoints, { x: b.x, y: b.y }];
    dist = 0;
    for (let i = 1; i < pts.length; i++) {
      dist += Math.hypot(pts[i].x - pts[i - 1].x, pts[i].y - pts[i - 1].y);
    }
    dist = Math.round(dist);
  }
  const revWaypoints = [...waypoints].reverse();
  const floorChange = Boolean(opts.floorChange);
  list.push({
    id: `${idBase}_fwd`,
    fromNodeId: fromId,
    toNodeId: toId,
    distance: dist,
    instruction: instructionFwd,
    floorChange,
    waypoints,
  });
  list.push({
    id: `${idBase}_rev`,
    fromNodeId: toId,
    toNodeId: fromId,
    distance: dist,
    instruction: instructionRev,
    floorChange,
    waypoints: revWaypoints,
  });
}

export const CORRIDOR_NAV_NODES = [
  // ================= GROUND FLOOR (f_main_0) =================
  n("gn_entry_main", "G-ENT", "Main Building Entrance (South-West Foyer)", "f_main_0", "ENTRANCE", 355, 1555, "MAIN_0_038"),
  n("gn_sw_corner", "G-J01", "SW Foyer–Corridor Corner", "f_main_0", "CORRIDOR", 435, 1590),
  n("gn_adm_030", "030", "Admission Section Doorway (Wall Plan 37)", "f_main_0", "ROOM", 525, 1590, "MAIN_0_030"),
  n("gn_stair_sw", "G-ST-SW", "South-West Staircase Landing", "f_main_0", "STAIRCASE", 605, 1590),
  n("gn_lab1_031", "031", "CSE Computer Lab - 1 / Wall Plan 30 Door", "f_main_0", "ROOM", 725, 1590, "MAIN_0_031"),
  n("gn_sc_jct", "G-J02", "South-Central Lab Corridor Junction", "f_main_0", "CORRIDOR", 845, 1590),
  n("gn_lab2_032", "032", "CSE Computer Lab - 2 / Wall Plan 29 Door", "f_main_0", "ROOM", 900, 1590, "MAIN_0_032"),
  n("gn_lab3_033", "033", "CSE Computer Lab - 3 / Wall Plan 28 Door", "f_main_0", "ROOM", 1020, 1590, "MAIN_0_033"),
  n("gn_east_lab_jct", "G-J03", "South-East Lab Corridor Junction", "f_main_0", "CORRIDOR", 1160, 1590),
  n("gn_lab4_034", "034", "CSE Computer Lab - 4 / Wall Plan 27 Door", "f_main_0", "ROOM", 1230, 1590, "MAIN_0_034"),

  n("gn_sw_mid", "G-J04", "South-West Corridor (near Store 35 / Guest Lounge 36)", "f_main_0", "CORRIDOR", 435, 1380),
  n("gn_study_43", "G-43", "Study Space 43 Junction", "f_main_0", "CORRIDOR", 435, 1180),
  n("gn_west_023", "023", "Stationery & Co-op Society (023) Door", "f_main_0", "ROOM", 290, 1180, "MAIN_0_023"),
  n("gn_west_022", "022", "Board Room (022) Corridor", "f_main_0", "ROOM", 285, 1020, "MAIN_0_022"),
  n("gn_west_mid_ew", "G-J05", "West Corridor — Mid Junction (Seminar Hall 021)", "f_main_0", "CORRIDOR", 285, 780),
  n("gn_sem_021", "021", "Ground Floor Seminar Hall (021) Entrance", "f_main_0", "ROOM", 450, 780, "MAIN_0_021"),
  n("gn_stair_cw", "G-ST-CW", "Center-West Staircase Landing", "f_main_0", "STAIRCASE", 640, 780),
  n("gn_west_020", "020", "Training & Placement Office (020) Corridor", "f_main_0", "ROOM", 285, 600, "MAIN_0_020"),
  n("gn_nw_jct", "G-J06", "North-West Corridor Corner", "f_main_0", "CORRIDOR", 285, 448),

  n("gn_north_012", "012", "Health & Counseling Centre (012) Entrance", "f_main_0", "ROOM", 830, 448, "MAIN_0_012"),
  n("gn_north_011", "011", "Vice Principal's Office (011) Corridor", "f_main_0", "ROOM", 905, 448, "MAIN_0_011"),
  n("gn_north_010", "010", "Director's Chamber (010) Corridor", "f_main_0", "ROOM", 975, 448, "MAIN_0_010"),
  n("gn_east_top_jct", "G-J07", "North-East Corridor Junction", "f_main_0", "CORRIDOR", 1140, 448),
  n("gn_ne_001", "001", "Bhandary Foundation Office (001) Entrance", "f_main_0", "ROOM", 1230, 448, "MAIN_0_001"),
  n("gn_east_002", "002", "Principal's Chamber (002) Entrance", "f_main_0", "ROOM", 1140, 565, "MAIN_0_002"),
  n("gn_east_003", "003", "Academic Section (003) Entrance", "f_main_0", "ROOM", 1140, 695, "MAIN_0_003"),
  n("gn_east_mid_jct", "G-J08", "East-Mid Corridor Junction", "f_main_0", "CORRIDOR", 1140, 785),
  n("gn_stair_ce", "G-ST-CE", "Center-East Courtyard Staircase Landing", "f_main_0", "STAIRCASE", 975, 785),
  n("gn_center_mid_jct", "G-J09", "Central Corridor Mid Junction (Exam 008 / Est 007)", "f_main_0", "CORRIDOR", 832, 780),
  n("gn_center_007", "007", "Establishment & Exam Section (007/008) Access", "f_main_0", "ROOM", 832, 610, "MAIN_0_007"),

  n("gn_study_21", "G-21", "Study Space 21 / Maintenance Hub", "f_main_0", "CORRIDOR", 832, 1185),
  n("gn_cse_040", "040", "Computer Maintenance Room (040) Entrance", "f_main_0", "ROOM", 880, 1215, "MAIN_0_040"),
  n("gn_nain_037", "037", "NAIN / Innovation Lab (037) Corridor", "f_main_0", "ROOM", 845, 1345, "MAIN_0_037"),
  n("gn_cse_039", "039", "CSE Department (039) Entrance", "f_main_0", "ROOM", 1045, 1215, "MAIN_0_039"),
  n("gn_cse_east_jct", "G-J10", "East Lab-5 Corridor Corner", "f_main_0", "CORRIDOR", 1162, 1215),
  n("gn_lab5_door", "G-L5", "CSE Computer Lab 5 (Plan 24) Doorway", "f_main_0", "ROOM", 1162, 1380),

  // ================= FIRST FLOOR (f_main_1) =================
  n("f1n_nw", "1-J01", "1F North-West Corridor Corner", "f_main_1", "CORRIDOR", 250, 448),
  n("f1n_105", "105", "Ladies Common Room (105 / Plan 113) Door", "f_main_1", "ROOM", 335, 448, "MAIN_1_105"),
  n("f1n_111", "111", "CAED / Language Lab (111 / Plan 112) Door", "f_main_1", "ROOM", 535, 448, "MAIN_1_111"),
  n("f1n_n_mid", "1-J02", "1F North-Central Corridor Junction", "f_main_1", "CORRIDOR", 765, 448),
  n("f1n_110", "110", "Programming Learning Centre / MBA Class Door", "f_main_1", "ROOM", 920, 448, "MAIN_1_110"),
  n("f1n_e_top", "1-J03", "1F North-East Corridor Junction", "f_main_1", "CORRIDOR", 1085, 448),
  n("f1n_stair_ne", "1-ST-NE", "1F North-East Staircase Landing", "f_main_1", "STAIRCASE", 1210, 448),
  n("f1n_101", "101", "MBA Dept & Director's Chamber (101) Door", "f_main_1", "ROOM", 1150, 448, "MAIN_1_101"),
  n("f1n_102", "102", "MBA Lecture Hall (102) Door", "f_main_1", "ROOM", 1085, 575, "MAIN_1_102"),
  n("f1n_103", "103", "MBA Lecture Hall (103) Door", "f_main_1", "ROOM", 1085, 700, "MAIN_1_103"),
  n("f1n_e_mid", "1-J04", "1F East-Mid Corridor Junction", "f_main_1", "CORRIDOR", 1085, 788),
  n("f1n_stair_ce", "1-ST-CE", "1F Center-East Staircase Landing", "f_main_1", "STAIRCASE", 910, 788),
  n("f1n_c_mid", "1-J05", "1F Central Corridor Junction", "f_main_1", "CORRIDOR", 765, 788),
  n("f1n_107", "107", "MBA Dept Library (107 / Plan 108) Corridor", "f_main_1", "ROOM", 765, 625, "MAIN_1_107"),
  n("f1n_stair_cw", "1-ST-CW", "1F Center-West Staircase Landing", "f_main_1", "STAIRCASE", 535, 780),
  n("f1n_w_mid", "1-J06", "1F West Corridor — Mid Junction", "f_main_1", "CORRIDOR", 250, 780),
  n("f1n_114", "114", "Aptitude Learning Centre (114) Corridor", "f_main_1", "ROOM", 250, 610, "MAIN_1_114"),
  n("f1n_116", "116", "First Floor Seminar Hall (116) Access", "f_main_1", "ROOM", 250, 910, "MAIN_1_116"),
  n("f1n_w_low", "1-J07", "1F Lower-West Corridor Corner", "f_main_1", "CORRIDOR", 250, 1175),
  n("f1n_lib_jct", "1-J08", "1F Library Entry Junction", "f_main_1", "CORRIDOR", 315, 1175),
  n("f1n_lib_119", "119", "Main Central Library (119 / Plan 135) Entrance", "f_main_1", "ROOM", 315, 1365, "MAIN_1_119"),
  n("f1n_s_mid", "1-J09", "1F Lower-Mid Study Space Junction", "f_main_1", "CORRIDOR", 755, 1178),
  n("f1n_ece_131", "131", "ECE Department (131) Corridor", "f_main_1", "ROOM", 910, 1260, "MAIN_1_131"),
  n("f1n_ece_e_jct", "1-J10", "1F East ECE Corridor Corner", "f_main_1", "CORRIDOR", 1105, 1260),
  n("f1n_120", "120", "Analog & Digital Electronics Lab (120) Access", "f_main_1", "ROOM", 755, 1365, "MAIN_1_120"),
  n("f1n_sc_jct", "1-J11", "1F South-Central ECE Lab Junction", "f_main_1", "CORRIDOR", 755, 1548),
  n("f1n_stair_sw", "1-ST-SW", "1F South-West Staircase Landing", "f_main_1", "STAIRCASE", 505, 1548),
  n("f1n_124", "124", "DSP & CN Lab (124) Corridor", "f_main_1", "ROOM", 640, 1548, "MAIN_1_124"),
  n("f1n_123", "123", "Micro Controller & HDL Lab (123) Corridor", "f_main_1", "ROOM", 925, 1548, "MAIN_1_123"),
  n("f1n_ece_se_jct", "1-J12", "1F South-East ECE Lab Corner", "f_main_1", "CORRIDOR", 1105, 1548),
  n("f1n_121", "121", "Embedded Systems Lab (121) Corridor", "f_main_1", "ROOM", 1105, 1365, "MAIN_1_121"),

  // ================= SECOND FLOOR (f_main_2) =================
  n("f2n_nw", "2-J01", "2F North-West Corridor Corner", "f_main_2", "CORRIDOR", 252, 454),
  n("f2n_n_mid", "2-J02", "2F North-Central Corridor Junction", "f_main_2", "CORRIDOR", 775, 454),
  n("f2n_213", "213", "Mathematics Dept / Physics Lab Sign Corridor", "f_main_2", "ROOM", 685, 454, "MAIN_2_213"),
  n("f2n_e_top", "2-J03", "2F North-East Corridor Junction", "f_main_2", "CORRIDOR", 1095, 454),
  n("f2n_stair_ne", "2-ST-NE", "2F North-East Staircase Landing", "f_main_2", "STAIRCASE", 1220, 454),
  n("f2n_202", "202", "MBA Classroom (202) Door", "f_main_2", "ROOM", 1095, 585, "MAIN_2_202"),
  n("f2n_203", "203", "MBA Classroom (203) Door", "f_main_2", "ROOM", 1095, 710, "MAIN_2_203"),
  n("f2n_e_mid", "2-J04", "2F East-Mid Corridor Junction", "f_main_2", "CORRIDOR", 1095, 795),
  n("f2n_stair_ce", "2-ST-CE", "2F Center-East Staircase Landing", "f_main_2", "STAIRCASE", 915, 795),
  n("f2n_c_mid", "2-J05", "2F Central Corridor Junction", "f_main_2", "CORRIDOR", 775, 795),
  n("f2n_230", "230", "Intel Lab (230 / Plan 220) Access", "f_main_2", "ROOM", 775, 920, "MAIN_2_230"),
  n("f2n_stair_cw", "2-ST-CW", "2F Center-West Staircase Landing", "f_main_2", "STAIRCASE", 570, 795),
  n("f2n_draw_219", "219", "Drawing Room / Plan 219 Access", "f_main_2", "ROOM", 450, 795),
  n("f2n_w_mid", "2-J06", "2F West Science Corridor Junction", "f_main_2", "CORRIDOR", 252, 795),
  n("f2n_phy_218", "218", "Physics Lab (Plan 218 / Door 213) Corridor", "f_main_2", "ROOM", 252, 625),
  n("f2n_chem_240", "240", "Chemistry Lab (Plan 240 / Door 215) Corridor", "f_main_2", "ROOM", 252, 1020, "MAIN_2_215"),
  n("f2n_w_low", "2-J07", "2F Lower-West Corridor Corner", "f_main_2", "CORRIDOR", 252, 1155),
  n("f2n_lib_jct", "2-J08", "2F Library (SF) Entry Junction", "f_main_2", "CORRIDOR", 335, 1155),
  n("f2n_lib_239", "239", "Library Second Floor (239) Entrance", "f_main_2", "ROOM", 335, 1365),
  n("f2n_s_mid", "2-J09", "2F Study Space 221 Junction", "f_main_2", "CORRIDOR", 775, 1155),
  n("f2n_ise_227", "227", "ISE Department (227) Entrance", "f_main_2", "ROOM", 965, 1255, "MAIN_2_227"),
  n("f2n_ise_e_jct", "2-J10", "2F East ISE Corridor Corner", "f_main_2", "CORRIDOR", 1122, 1255),
  n("f2n_226", "226", "CSE/ISE Lab Corridor (226)", "f_main_2", "ROOM", 1122, 1390, "MAIN_2_226"),
  n("f2n_sc_jct", "2-J11", "2F South-Central IS Lab Junction", "f_main_2", "CORRIDOR", 775, 1548),
  n("f2n_stair_sw", "2-ST-SW", "2F South-West Staircase Landing", "f_main_2", "STAIRCASE", 505, 1548),
  n("f2n_is_lab5", "222", "IS Lab-5 / ISE Lab Corridor (222/233)", "f_main_2", "ROOM", 640, 1548, "MAIN_2_222"),
  n("f2n_is_lab3", "220", "IS Lab-3 / Server Corridor (220/230)", "f_main_2", "ROOM", 935, 1548, "MAIN_2_220"),
  n("f2n_ise_se_jct", "2-J12", "2F South-East IS Lab Corner", "f_main_2", "CORRIDOR", 1122, 1548),

  // ================= THIRD FLOOR (f_main_3) =================
  n("f3n_nw", "3-J01", "3F North-West Corridor Corner", "f_main_3", "CORRIDOR", 275, 398),
  n("f3n_315", "315", "1st Yr-K / L Classrooms (314/315)", "f_main_3", "ROOM", 450, 398),
  n("f3n_n_mid", "3-J02", "3F North-Central Corridor Junction", "f_main_3", "CORRIDOR", 768, 398),
  n("f3n_311", "311", "Civil Staff Room & Library (311)", "f_main_3", "ROOM", 935, 398),
  n("f3n_e_top", "3-J03", "3F North-East Corridor Junction", "f_main_3", "CORRIDOR", 1075, 398),
  n("f3n_stair_ne", "3-ST-NE", "3F North-East Staircase Landing", "f_main_3", "STAIRCASE", 1215, 398),
  n("f3n_302", "302", "Civil CR (302) Door", "f_main_3", "ROOM", 1075, 515),
  n("f3n_303", "303", "Civil CR (303) Door", "f_main_3", "ROOM", 1075, 650),
  n("f3n_e_mid", "3-J04", "3F East-Mid Corridor Junction", "f_main_3", "CORRIDOR", 1075, 725),
  n("f3n_stair_ce", "3-ST-CE", "3F Center-East Staircase Landing", "f_main_3", "STAIRCASE", 915, 725),
  n("f3n_c_mid", "3-J05", "3F Central Corridor Junction", "f_main_3", "CORRIDOR", 768, 725),
  n("f3n_308", "308", "Civil CR (308/309) Corridor", "f_main_3", "ROOM", 768, 560, "MAIN_3_308"),
  n("f3n_stair_cw", "3-ST-CW", "3F Center-West Staircase Landing", "f_main_3", "STAIRCASE", 555, 720),
  n("f3n_env_321", "321", "ENV LAB 321 Entrance Corridor", "f_main_3", "ROOM", 415, 725),
  n("f3n_w_mid", "3-J06", "3F West Corridor — Mid Junction", "f_main_3", "CORRIDOR", 275, 725),
  n("f3n_319", "319", "1st Yr-I CR (Plan 319) / CoE ML-AI Zone", "f_main_3", "ROOM", 275, 560, "MAIN_3_319"),
  n("f3n_w_low", "3-J07", "3F Lower-West Corridor Corner", "f_main_3", "CORRIDOR", 275, 1112),
  n("f3n_s_mid", "3-J08", "3F South-Mid Corridor Junction", "f_main_3", "CORRIDOR", 765, 1112),
  n("f3n_342", "342", "Study Space / 1st Yr-e Corridor (342)", "f_main_3", "ROOM", 930, 1122, "MAIN_3_342"),
  n("f3n_arm_341", "341", "ARM Lab / EC CR (340/341) Corridor", "f_main_3", "ROOM", 765, 1280),
  n("f3n_329", "329", "CS CR (339) / Lecture Hall Zone", "f_main_3", "ROOM", 765, 1410, "MAIN_3_329"),
  n("f3n_sc_jct", "3-J09", "3F South-Central Classroom Junction", "f_main_3", "CORRIDOR", 765, 1506),
  n("f3n_stair_sw", "3-ST-SW", "3F South-West Staircase Landing", "f_main_3", "STAIRCASE", 495, 1506),
  n("f3n_se_jct", "3-J10", "3F South-East Corridor Corner", "f_main_3", "CORRIDOR", 1125, 1506),
  n("f3n_e_low_jct", "3-J11", "3F East Lower Corridor Corner", "f_main_3", "CORRIDOR", 1125, 1122),

  // ================= FOURTH FLOOR (f_main_4) =================
  n("f4n_nw", "4-J01", "4F North-West Corridor Corner", "f_main_4", "CORRIDOR", 236, 418),
  n("f4n_414", "414", "Girls Common Room (Plan 414) / SOSC Zone", "f_main_4", "ROOM", 360, 418, "MAIN_4_414"),
  n("f4n_413", "413", "E&C Class Room (Plan 413) Corridor", "f_main_4", "ROOM", 535, 418, "MAIN_4_413"),
  n("f4n_n_mid", "4-J02", "4F North-Central Corridor Junction", "f_main_4", "CORRIDOR", 765, 418),
  n("f4n_410", "410", "CV Lab (410) & Green Cell Entrance", "f_main_4", "ROOM", 925, 418),
  n("f4n_409", "409", "SPSS Room (409) Entrance", "f_main_4", "ROOM", 1025, 418),
  n("f4n_e_top", "4-J03", "4F North-East Corridor Junction", "f_main_4", "CORRIDOR", 1085, 418),
  n("f4n_stair_ne", "4-ST-NE", "4F North-East Staircase Landing", "f_main_4", "STAIRCASE", 1215, 418),
  n("f4n_401", "401", "Sahyadri Research Office (401) Door", "f_main_4", "ROOM", 1155, 418, "MAIN_4_401"),
  n("f4n_402", "402", "E&C Engineering (402) Corridor", "f_main_4", "ROOM", 1085, 595, "MAIN_4_402"),
  n("f4n_e_mid", "4-J04", "4F South-East Corridor Junction", "f_main_4", "CORRIDOR", 1085, 745),
  n("f4n_406", "406", "Study Space / CoE Cyber Security (406)", "f_main_4", "ROOM", 850, 745, "MAIN_4_406"),
  n("f4n_stair_ce", "4-ST-CE", "4F Center-East Staircase Landing", "f_main_4", "STAIRCASE", 905, 745),
  n("f4n_c_mid", "4-J05", "4F South-Central Corridor Junction", "f_main_4", "CORRIDOR", 765, 745),
  n("f4n_stair_cw", "4-ST-CW", "4F Center-West Staircase Landing", "f_main_4", "STAIRCASE", 560, 742),
  n("f4n_420", "420", "CS Class Room (420/421) Corridor", "f_main_4", "ROOM", 430, 745),
  n("f4n_w_mid", "4-J06", "4F South-West Corridor Corner", "f_main_4", "CORRIDOR", 236, 745),
  n("f4n_417", "417", "West Wing Classrooms (417/418)", "f_main_4", "ROOM", 236, 580),

  // ================= FIFTH FLOOR (f_main_5) =================
  n("f5n_nw", "5-J01", "5F North-West Corridor Corner", "f_main_5", "CORRIDOR", 765, 420),
  n("f5n_510", "510", "Incubation Centre (510) Entrance", "f_main_5", "ROOM", 925, 420, "MAIN_5_510"),
  n("f5n_511", "511", "Entrepreneurship Cell (511) Entrance", "f_main_5", "ROOM", 1045, 420, "MAIN_5_511"),
  n("f5n_ne", "5-J02", "5F North-East Corridor Corner", "f_main_5", "CORRIDOR", 1098, 420),
  n("f5n_501", "501", "Chairman's Cabin (501) Corridor", "f_main_5", "ROOM", 1170, 420, "MAIN_5_501"),
  n("f5n_stair_ne", "5-ST-NE", "5F North-East Staircase Landing", "f_main_5", "STAIRCASE", 1235, 420),
  n("f5n_509", "509", "APTRA (509) Door", "f_main_5", "ROOM", 765, 520, "MAIN_5_509"),
  n("f5n_508", "508", "IT Start Up / COE PCB Fab (508) Door", "f_main_5", "ROOM", 765, 650, "MAIN_5_508"),
  n("f5n_sw", "5-J03", "5F South-West Corridor Corner", "f_main_5", "CORRIDOR", 765, 762),
  n("f5n_506", "506", "Fifth Floor Study Space (506)", "f_main_5", "ROOM", 860, 762, "MAIN_5_506"),
  n("f5n_stair_ce", "5-ST-CE", "5F Center-East Staircase Landing", "f_main_5", "STAIRCASE", 920, 762),
  n("f5n_505", "505", "Room 505 (Conflicting Label) Entrance", "f_main_5", "ROOM", 1020, 762, "MAIN_5_505"),
  n("f5n_se", "5-J04", "5F South-East Corridor Corner", "f_main_5", "CORRIDOR", 1098, 762),
  n("f5n_502", "502", "Room 502 (Dreamers R&D / Conflict) Entrance", "f_main_5", "ROOM", 1098, 595, "MAIN_5_502"),
];

function buildEdges() {
  const map = new Map(CORRIDOR_NAV_NODES.map((node) => [node.id, node]));
  const e = [];

  // ----- GROUND FLOOR -----
  biEdge(e, "ge_ent_sw", "gn_entry_main", "gn_sw_corner", map, "Walk from the entrance foyer into the south corridor.", "Walk back into the Main Entrance Foyer.", { waypoints: [{ x: 355, y: 1590 }] });
  biEdge(e, "ge_sw_030", "gn_sw_corner", "gn_adm_030", map, "Walk east along the south corridor past the Admission Section.", "Walk west toward the Main Entrance Foyer.");
  biEdge(e, "ge_030_stsw", "gn_adm_030", "gn_stair_sw", map, "Continue east to the South-West staircase landing.", "Walk west to the Admission Section.");
  biEdge(e, "ge_stsw_031", "gn_stair_sw", "gn_lab1_031", map, "Continue east along the south lab corridor to Lab 1 (031).", "Walk west to the South-West staircase landing.");
  biEdge(e, "ge_031_sc", "gn_lab1_031", "gn_sc_jct", map, "Continue east to the South-Central corridor junction.", "Walk west to CSE Computer Lab 1 (031).");
  biEdge(e, "ge_sc_032", "gn_sc_jct", "gn_lab2_032", map, "Walk east to CSE Computer Lab 2 (032).", "Walk west to the South-Central junction.");
  biEdge(e, "ge_032_033", "gn_lab2_032", "gn_lab3_033", map, "Continue east to CSE Computer Lab 3 (033).", "Walk west to CSE Computer Lab 2 (032).");
  biEdge(e, "ge_033_se", "gn_lab3_033", "gn_east_lab_jct", map, "Continue east to the South-East corridor corner.", "Walk west to CSE Computer Lab 3 (033).");
  biEdge(e, "ge_se_034", "gn_east_lab_jct", "gn_lab4_034", map, "Walk east to CSE Computer Lab 4 (034).", "Walk west to the South-East corner.");

  biEdge(e, "ge_sw_mid", "gn_sw_corner", "gn_sw_mid", map, "Walk north along the west corridor past Guest's Lounge.", "Walk south toward the Main Entrance Foyer.");
  biEdge(e, "ge_mid_43", "gn_sw_mid", "gn_study_43", map, "Continue north into Study Space 43.", "Walk south past Store Room 35 and Guest's Lounge.");
  biEdge(e, "ge_43_023", "gn_study_43", "gn_west_023", map, "Walk west to Stationery & Co-op Society (023).", "Walk east to Study Space 43.");
  biEdge(e, "ge_023_022", "gn_west_023", "gn_west_022", map, "Walk north along the west wing past Board Room (022).", "Walk south toward Stationery (023).");
  biEdge(e, "ge_022_wmid", "gn_west_022", "gn_west_mid_ew", map, "Continue north to the West-Mid corridor junction.", "Walk south past Board Room (022).");
  biEdge(e, "ge_wmid_021", "gn_west_mid_ew", "gn_sem_021", map, "Turn east toward Seminar Hall (021).", "Walk west to the West-Mid junction.");
  biEdge(e, "ge_021_stcw", "gn_sem_021", "gn_stair_cw", map, "Continue east to the Center-West staircase landing.", "Walk west past Seminar Hall (021).");
  biEdge(e, "ge_stcw_cmid", "gn_stair_cw", "gn_center_mid_jct", map, "Continue east to the Central Corridor junction.", "Walk west to the Center-West staircase.");
  biEdge(e, "ge_wmid_020", "gn_west_mid_ew", "gn_west_020", map, "Walk north along the Placement Office corridor (020).", "Walk south to the West-Mid junction.");
  biEdge(e, "ge_020_nw", "gn_west_020", "gn_nw_jct", map, "Continue north to the North-West corner.", "Walk south along Placement Office (020).");
  biEdge(e, "ge_nw_012", "gn_nw_jct", "gn_north_012", map, "Walk east along the north corridor to Health Centre (012).", "Walk west to the North-West corner.");
  biEdge(e, "ge_012_011", "gn_north_012", "gn_north_011", map, "Continue east to Vice Principal's Office (011).", "Walk west to Health Centre (012).");
  biEdge(e, "ge_011_010", "gn_north_011", "gn_north_010", map, "Continue east to Director's Chamber (010).", "Walk west to Vice Principal's Office (011).");
  biEdge(e, "ge_010_etop", "gn_north_010", "gn_east_top_jct", map, "Continue east to the North-East corridor junction.", "Walk west to Director's Chamber (010).");
  biEdge(e, "ge_etop_001", "gn_east_top_jct", "gn_ne_001", map, "Continue east to Bhandary Foundation Office (001).", "Walk west to the North-East junction.");
  biEdge(e, "ge_etop_002", "gn_east_top_jct", "gn_east_002", map, "Walk south along the east corridor to Principal's Chamber (002).", "Walk north to the North-East junction.");
  biEdge(e, "ge_002_003", "gn_east_002", "gn_east_003", map, "Continue south to Academic Section (003).", "Walk north to Principal's Chamber (002).");
  biEdge(e, "ge_003_emid", "gn_east_003", "gn_east_mid_jct", map, "Continue south to the East-Mid junction.", "Walk north to Academic Section (003).");
  biEdge(e, "ge_emid_stce", "gn_east_mid_jct", "gn_stair_ce", map, "Walk west to the Center-East courtyard staircase.", "Walk east to the East-Mid junction.");
  biEdge(e, "ge_stce_cmid", "gn_stair_ce", "gn_center_mid_jct", map, "Walk west to the Central Corridor junction.", "Walk east to the Center-East staircase.");
  biEdge(e, "ge_cmid_007", "gn_center_mid_jct", "gn_center_007", map, "Walk north along the central corridor past Exam/Est Sections.", "Walk south to the Central junction.");
  biEdge(e, "ge_007_012", "gn_center_007", "gn_north_012", map, "Continue north to the Health Centre (012) junction.", "Walk south past Exam/Est Sections.");
  biEdge(e, "ge_cmid_21", "gn_center_mid_jct", "gn_study_21", map, "Walk south along the central corridor to Study Space 21.", "Walk north to the Central junction.");
  biEdge(e, "ge_43_21", "gn_study_43", "gn_study_21", map, "Walk east past Courtyard 2 to Study Space 21.", "Walk west past Courtyard 2 to Study Space 43.");
  biEdge(e, "ge_21_040", "gn_study_21", "gn_cse_040", map, "Walk east to Computer Maintenance Room (040).", "Walk west to Study Space 21.");
  biEdge(e, "ge_040_039", "gn_cse_040", "gn_cse_039", map, "Continue east to CSE Department (039).", "Walk west to Computer Maintenance (040).");
  biEdge(e, "ge_039_ejct", "gn_cse_039", "gn_cse_east_jct", map, "Continue east to the Lab-5 corridor corner.", "Walk west to CSE Department (039).");
  biEdge(e, "ge_ejct_l5", "gn_cse_east_jct", "gn_lab5_door", map, "Walk south along the east corridor to Computer Lab 5.", "Walk north to the CSE corner.");
  biEdge(e, "ge_l5_se", "gn_lab5_door", "gn_east_lab_jct", map, "Continue south to the South-East lab corridor corner.", "Walk north past Computer Lab 5.");
  biEdge(e, "ge_21_037", "gn_study_21", "gn_nain_037", map, "Walk south past Study Space 33 to Innovation Lab / NAIN (037).", "Walk north to Study Space 21.", { waypoints: [{ x: 845, y: 1200 }] });
  biEdge(e, "ge_037_sc", "gn_nain_037", "gn_sc_jct", map, "Continue south along the central-south corridor to CSE Labs.", "Walk north past Innovation Lab (037).");

  // ----- FIRST FLOOR -----
  biEdge(e, "f1e_nw_105", "f1n_nw", "f1n_105", map, "Walk east past Ladies Common Room (105).", "Walk west to NW corner.");
  biEdge(e, "f1e_105_111", "f1n_105", "f1n_111", map, "Continue east to CAED / Language Lab (111).", "Walk west to Ladies Room (105).");
  biEdge(e, "f1e_111_nmid", "f1n_111", "f1n_n_mid", map, "Continue east to the north-central junction.", "Walk west to CAED Lab (111).");
  biEdge(e, "f1e_nmid_110", "f1n_n_mid", "f1n_110", map, "Continue east past MBA Class / PLC (110).", "Walk west to north-central junction.");
  biEdge(e, "f1e_110_etop", "f1n_110", "f1n_e_top", map, "Continue east to the north-east junction.", "Walk west to PLC (110).");
  biEdge(e, "f1e_etop_101", "f1n_e_top", "f1n_101", map, "Walk east toward MBA Dept & Director's Chamber (101).", "Walk west to NE junction.");
  biEdge(e, "f1e_101_stne", "f1n_101", "f1n_stair_ne", map, "Continue east to the NE staircase landing.", "Walk west past MBA Chamber (101).");
  biEdge(e, "f1e_etop_102", "f1n_e_top", "f1n_102", map, "Walk south to MBA Lecture Hall (102).", "Walk north to NE junction.");
  biEdge(e, "f1e_102_103", "f1n_102", "f1n_103", map, "Continue south to MBA Lecture Hall (103).", "Walk north to Room 102.");
  biEdge(e, "f1e_103_emid", "f1n_103", "f1n_e_mid", map, "Continue south to East-Mid junction.", "Walk north to Room 103.");
  biEdge(e, "f1e_emid_stce", "f1n_e_mid", "f1n_stair_ce", map, "Walk west to the Center-East staircase.", "Walk east to East-Mid junction.");
  biEdge(e, "f1e_stce_cmid", "f1n_stair_ce", "f1n_c_mid", map, "Walk west to the Central junction.", "Walk east to Center-East staircase.");
  biEdge(e, "f1e_cmid_107", "f1n_c_mid", "f1n_107", map, "Walk north past MBA Library (107).", "Walk south to Central junction.");
  biEdge(e, "f1e_107_nmid", "f1n_107", "f1n_n_mid", map, "Continue north to the north-central junction.", "Walk south past MBA Library (107).");
  biEdge(e, "f1e_cmid_stcw", "f1n_c_mid", "f1n_stair_cw", map, "Walk west to the Center-West staircase.", "Walk east to Central junction.");
  biEdge(e, "f1e_stcw_wmid", "f1n_stair_cw", "f1n_w_mid", map, "Walk west to the West-Mid junction.", "Walk east to Center-West staircase.");
  biEdge(e, "f1e_nw_114", "f1n_nw", "f1n_114", map, "Walk south past Aptitude Lab (114).", "Walk north to NW corner.");
  biEdge(e, "f1e_114_wmid", "f1n_114", "f1n_w_mid", map, "Continue south to West-Mid junction.", "Walk north past Aptitude Lab (114).");
  biEdge(e, "f1e_wmid_116", "f1n_w_mid", "f1n_116", map, "Walk south past First Floor Seminar Hall (116).", "Walk north to West-Mid junction.");
  biEdge(e, "f1e_116_wlow", "f1n_116", "f1n_w_low", map, "Continue south to the lower-west junction.", "Walk north past Seminar Hall (116).");
  biEdge(e, "f1e_wlow_libj", "f1n_w_low", "f1n_lib_jct", map, "Walk east to the Library Entry corridor.", "Walk west to lower-west corner.");
  biEdge(e, "f1e_libj_119", "f1n_lib_jct", "f1n_lib_119", map, "Turn south into the Main Central Library (119) entrance.", "Exit north to the main corridor.");
  biEdge(e, "f1e_libj_smid", "f1n_lib_jct", "f1n_s_mid", map, "Walk east past the courtyard to Study Space 119.", "Walk west to the Library Entry.");
  biEdge(e, "f1e_smid_131", "f1n_s_mid", "f1n_ece_131", map, "Walk south then east to ECE Department (131).", "Walk west then north to Study Space 119.", { waypoints: [{ x: 755, y: 1260 }] });
  biEdge(e, "f1e_131_ee", "f1n_ece_131", "f1n_ece_e_jct", map, "Continue east to East ECE corridor corner.", "Walk west to ECE Dept (131).");
  biEdge(e, "f1e_ee_121", "f1n_ece_e_jct", "f1n_121", map, "Walk south to Embedded Systems Lab (121).", "Walk north to East ECE corner.");
  biEdge(e, "f1e_121_se", "f1n_121", "f1n_ece_se_jct", map, "Continue south to SE ECE lab corner.", "Walk north past Lab 121.");
  biEdge(e, "f1e_smid_120", "f1n_s_mid", "f1n_120", map, "Walk south past ECE Lab 7 / 6 (120).", "Walk north to Study Space 119.");
  biEdge(e, "f1e_120_sc", "f1n_120", "f1n_sc_jct", map, "Continue south to South-Central ECE junction.", "Walk north past Lab 120.");
  biEdge(e, "f1e_sc_124", "f1n_sc_jct", "f1n_124", map, "Walk west past DSP/CN Lab (124).", "Walk east to South-Central ECE junction.");
  biEdge(e, "f1e_124_stsw", "f1n_124", "f1n_stair_sw", map, "Continue west to South-West staircase landing.", "Walk east to DSP/CN Lab (124).");
  biEdge(e, "f1e_sc_123", "f1n_sc_jct", "f1n_123", map, "Walk east past Micro Controller & HDL Lab (123).", "Walk west to South-Central junction.");
  biEdge(e, "f1e_123_se", "f1n_123", "f1n_ece_se_jct", map, "Continue east to SE ECE lab corner.", "Walk west to Lab 123.");

  // ----- SECOND FLOOR -----
  biEdge(e, "f2e_nw_213", "f2n_nw", "f2n_213", map, "Walk east along the north corridor to Room 213.", "Walk west to NW corner.");
  biEdge(e, "f2e_213_nmid", "f2n_213", "f2n_n_mid", map, "Continue east to north-central junction.", "Walk west to Room 213.");
  biEdge(e, "f2e_nmid_etop", "f2n_n_mid", "f2n_e_top", map, "Continue east to north-east junction.", "Walk west to north-central junction.");
  biEdge(e, "f2e_etop_stne", "f2n_e_top", "f2n_stair_ne", map, "Walk east to the NE staircase landing.", "Walk west to NE junction.");
  biEdge(e, "f2e_etop_202", "f2n_e_top", "f2n_202", map, "Walk south to MBA Classroom (202).", "Walk north to NE junction.");
  biEdge(e, "f2e_202_203", "f2n_202", "f2n_203", map, "Continue south to MBA Classroom (203).", "Walk north to Room 202.");
  biEdge(e, "f2e_203_emid", "f2n_203", "f2n_e_mid", map, "Continue south to East-Mid junction.", "Walk north to Room 203.");
  biEdge(e, "f2e_emid_stce", "f2n_e_mid", "f2n_stair_ce", map, "Walk west to Center-East staircase landing.", "Walk east to East-Mid junction.");
  biEdge(e, "f2e_stce_cmid", "f2n_stair_ce", "f2n_c_mid", map, "Walk west to Central junction.", "Walk east to Center-East staircase.");
  biEdge(e, "f2e_cmid_nmid", "f2n_c_mid", "f2n_n_mid", map, "Walk north along the central corridor.", "Walk south along the central corridor.");
  biEdge(e, "f2e_cmid_230", "f2n_c_mid", "f2n_230", map, "Walk south into the Intel Lab (230) corridor.", "Walk north to Central junction.");
  biEdge(e, "f2e_230_smid", "f2n_230", "f2n_s_mid", map, "Continue south past Study Space 221.", "Walk north to Intel Lab (230).");
  biEdge(e, "f2e_cmid_stcw", "f2n_c_mid", "f2n_stair_cw", map, "Walk west to Center-West staircase landing.", "Walk east to Central junction.");
  biEdge(e, "f2e_stcw_219", "f2n_stair_cw", "f2n_draw_219", map, "Walk west past Drawing Room (Plan 219).", "Walk east to Center-West staircase.");
  biEdge(e, "f2e_219_wmid", "f2n_draw_219", "f2n_w_mid", map, "Walk west to West Science corridor.", "Walk east past Drawing Room.");
  biEdge(e, "f2e_nw_phy", "f2n_nw", "f2n_phy_218", map, "Walk south along Physics Lab corridor.", "Walk north to NW corner.");
  biEdge(e, "f2e_phy_wmid", "f2n_phy_218", "f2n_w_mid", map, "Continue south to West-Mid junction.", "Walk north along Physics Lab corridor.");
  biEdge(e, "f2e_wmid_chem", "f2n_w_mid", "f2n_chem_240", map, "Walk south along Chemistry Lab corridor.", "Walk north to West-Mid junction.");
  biEdge(e, "f2e_chem_wlow", "f2n_chem_240", "f2n_w_low", map, "Continue south to lower-west corner.", "Walk north along Chemistry Lab corridor.");
  biEdge(e, "f2e_wlow_libj", "f2n_w_low", "f2n_lib_jct", map, "Walk east to Library (SF) Entry corridor.", "Walk west to lower-west corner.");
  biEdge(e, "f2e_libj_239", "f2n_lib_jct", "f2n_lib_239", map, "Turn south to Library Second Floor (239).", "Exit north to main corridor.");
  biEdge(e, "f2e_libj_smid", "f2n_lib_jct", "f2n_s_mid", map, "Walk east to Study Space 221 junction.", "Walk west to Library Entry.");
  biEdge(e, "f2e_smid_ise", "f2n_s_mid", "f2n_ise_227", map, "Walk south then east to ISE Department (227).", "Walk west then north to Study Space 221.", { waypoints: [{ x: 775, y: 1255 }] });
  biEdge(e, "f2e_ise_ejct", "f2n_ise_227", "f2n_ise_e_jct", map, "Continue east to East ISE corner.", "Walk west to ISE Dept (227).");
  biEdge(e, "f2e_ejct_226", "f2n_ise_e_jct", "f2n_226", map, "Walk south past Lab 226 / CS CR.", "Walk north to East ISE corner.");
  biEdge(e, "f2e_226_se", "f2n_226", "f2n_ise_se_jct", map, "Continue south to SE IS Lab corner.", "Walk north past Lab 226.");
  biEdge(e, "f2e_smid_sc", "f2n_s_mid", "f2n_sc_jct", map, "Walk south along the central-south corridor to IS Labs.", "Walk north to Study Space 221.");
  biEdge(e, "f2e_sc_l5", "f2n_sc_jct", "f2n_is_lab5", map, "Walk west past IS Lab-5 (222/233).", "Walk east to South-Central junction.");
  biEdge(e, "f2e_l5_stsw", "f2n_is_lab5", "f2n_stair_sw", map, "Continue west to South-West staircase landing.", "Walk east to IS Lab-5.");
  biEdge(e, "f2e_sc_l3", "f2n_sc_jct", "f2n_is_lab3", map, "Walk east past IS Lab-3 / Server (220/230).", "Walk west to South-Central junction.");
  biEdge(e, "f2e_l3_se", "f2n_is_lab3", "f2n_ise_se_jct", map, "Continue east to SE IS Lab corner.", "Walk west to IS Lab-3.");

  // ----- THIRD FLOOR -----
  biEdge(e, "f3e_nw_315", "f3n_nw", "f3n_315", map, "Walk east past 1st Yr-K & L classrooms.", "Walk west to NW corner.");
  biEdge(e, "f3e_315_nmid", "f3n_315", "f3n_n_mid", map, "Continue east to north-central junction.", "Walk west past 1st Yr classrooms.");
  biEdge(e, "f3e_nmid_311", "f3n_n_mid", "f3n_311", map, "Continue east past Civil Staff Room & Library.", "Walk west to north-central junction.");
  biEdge(e, "f3e_311_etop", "f3n_311", "f3n_e_top", map, "Continue east to NE junction.", "Walk west past Civil Staff Room.");
  biEdge(e, "f3e_etop_stne", "f3n_e_top", "f3n_stair_ne", map, "Walk east to 3F NE staircase landing.", "Walk west to NE junction.");
  biEdge(e, "f3e_etop_302", "f3n_e_top", "f3n_302", map, "Walk south to Civil CR (302).", "Walk north to NE junction.");
  biEdge(e, "f3e_302_303", "f3n_302", "f3n_303", map, "Continue south to Civil CR (303).", "Walk north to Civil CR (302).");
  biEdge(e, "f3e_303_emid", "f3n_303", "f3n_e_mid", map, "Continue south to East-Mid junction.", "Walk north to Civil CR (303).");
  biEdge(e, "f3e_emid_stce", "f3n_e_mid", "f3n_stair_ce", map, "Walk west to 3F Center-East staircase landing.", "Walk east to East-Mid junction.");
  biEdge(e, "f3e_stce_cmid", "f3n_stair_ce", "f3n_c_mid", map, "Walk west to Central junction.", "Walk east to Center-East staircase.");
  biEdge(e, "f3e_cmid_308", "f3n_c_mid", "f3n_308", map, "Walk north past Civil CR (308/309).", "Walk south to Central junction.");
  biEdge(e, "f3e_308_nmid", "f3n_308", "f3n_n_mid", map, "Continue north to north-central junction.", "Walk south past Civil CR (308/309).");
  biEdge(e, "f3e_cmid_stcw", "f3n_c_mid", "f3n_stair_cw", map, "Walk west to 3F Center-West staircase landing.", "Walk east to Central junction.");
  biEdge(e, "f3e_stcw_env", "f3n_stair_cw", "f3n_env_321", map, "Walk west past ENV LAB 321.", "Walk east to Center-West staircase.");
  biEdge(e, "f3e_env_wmid", "f3n_env_321", "f3n_w_mid", map, "Continue west to West-Mid junction.", "Walk east past ENV LAB 321.");
  biEdge(e, "f3e_nw_319", "f3n_nw", "f3n_319", map, "Walk south past 1st Yr-I CR (Plan 319).", "Walk north to NW corner.");
  biEdge(e, "f3e_319_wmid", "f3n_319", "f3n_w_mid", map, "Continue south to West-Mid junction.", "Walk north past Room 319.");
  biEdge(e, "f3e_wmid_wlow", "f3n_w_mid", "f3n_w_low", map, "Walk south past 1st Yr-H / 347 / 346 / 345.", "Walk north to West-Mid junction.");
  biEdge(e, "f3e_wlow_smid", "f3n_w_low", "f3n_s_mid", map, "Walk east along the lower-mid corridor past 344 / 1st Yr-F.", "Walk west to lower-west corner.");
  biEdge(e, "f3e_smid_342", "f3n_s_mid", "f3n_342", map, "Walk east toward Study Space 342.", "Walk west to south-mid junction.", { waypoints: [{ x: 765, y: 1122 }] });
  biEdge(e, "f3e_342_elow", "f3n_342", "f3n_e_low_jct", map, "Continue east to East Lower corridor corner.", "Walk west to Study Space 342.");
  biEdge(e, "f3e_elow_se", "f3n_e_low_jct", "f3n_se_jct", map, "Walk south past 1st Yr-c / 1st Yr-b classrooms.", "Walk north to East Lower corner.");
  biEdge(e, "f3e_smid_341", "f3n_s_mid", "f3n_arm_341", map, "Walk south past ARM Lab (341) & EC CR (340).", "Walk north to south-mid junction.");
  biEdge(e, "f3e_341_329", "f3n_arm_341", "f3n_329", map, "Continue south past CS CR (339).", "Walk north to ARM Lab (341).");
  biEdge(e, "f3e_329_sc", "f3n_329", "f3n_sc_jct", map, "Continue south to South-Central classroom junction.", "Walk north to CS CR (339).");
  biEdge(e, "f3e_sc_stsw", "f3n_sc_jct", "f3n_stair_sw", map, "Walk west past 335/336/337 to the SW staircase landing.", "Walk east to South-Central junction.");
  biEdge(e, "f3e_sc_se", "f3n_sc_jct", "f3n_se_jct", map, "Walk east past 334/333 classrooms.", "Walk west to South-Central junction.");

  // ----- FOURTH FLOOR -----
  biEdge(e, "f4e_nw_414", "f4n_nw", "f4n_414", map, "Walk east past Girls Common Room / SOSC (414).", "Walk west to NW corner.");
  biEdge(e, "f4e_414_413", "f4n_414", "f4n_413", map, "Continue east past E&C Class Room (413).", "Walk west to Room 414.");
  biEdge(e, "f4e_413_nmid", "f4n_413", "f4n_n_mid", map, "Continue east to north-central junction.", "Walk west to Room 413.");
  biEdge(e, "f4e_nmid_410", "f4n_n_mid", "f4n_410", map, "Continue east past CV Lab (410).", "Walk west to north-central junction.");
  biEdge(e, "f4e_410_409", "f4n_410", "f4n_409", map, "Continue east past SPSS Room (409).", "Walk west to CV Lab (410).");
  biEdge(e, "f4e_409_etop", "f4n_409", "f4n_e_top", map, "Continue east to NE junction.", "Walk west to SPSS (409).");
  biEdge(e, "f4e_etop_401", "f4n_e_top", "f4n_401", map, "Walk east past Research Office (401).", "Walk west to NE junction.");
  biEdge(e, "f4e_401_stne", "f4n_401", "f4n_stair_ne", map, "Continue east to 4F NE staircase landing.", "Walk west past Research Office (401).");
  biEdge(e, "f4e_etop_402", "f4n_e_top", "f4n_402", map, "Walk south along E&C Engineering (402).", "Walk north to NE junction.");
  biEdge(e, "f4e_402_emid", "f4n_402", "f4n_e_mid", map, "Continue south to SE junction.", "Walk north to E&C Engineering (402).");
  biEdge(e, "f4e_emid_stce", "f4n_e_mid", "f4n_stair_ce", map, "Walk west to 4F Center-East staircase landing.", "Walk east to SE junction.");
  biEdge(e, "f4e_stce_406", "f4n_stair_ce", "f4n_406", map, "Walk west to Study Space / CoE Cyber Security (406).", "Walk east to Center-East staircase.");
  biEdge(e, "f4e_406_cmid", "f4n_406", "f4n_c_mid", map, "Walk west to south-central junction.", "Walk east to Study Space (406).");
  biEdge(e, "f4e_cmid_nmid", "f4n_c_mid", "f4n_n_mid", map, "Walk north along the central corridor.", "Walk south along the central corridor.");
  biEdge(e, "f4e_cmid_stcw", "f4n_c_mid", "f4n_stair_cw", map, "Walk west to 4F Center-West staircase landing.", "Walk east to south-central junction.");
  biEdge(e, "f4e_stcw_420", "f4n_stair_cw", "f4n_420", map, "Walk west past CS Class Rooms (420/421).", "Walk east to Center-West staircase.");
  biEdge(e, "f4e_420_wmid", "f4n_420", "f4n_w_mid", map, "Continue west to SW corner.", "Walk east to CS Class Rooms.");
  biEdge(e, "f4e_wmid_417", "f4n_w_mid", "f4n_417", map, "Walk north past classrooms 417/418.", "Walk south to SW corner.");
  biEdge(e, "f4e_417_nw", "f4n_417", "f4n_nw", map, "Continue north to NW corner.", "Walk south past classrooms 417/418.");

  // ----- FIFTH FLOOR -----
  biEdge(e, "f5e_nw_510", "f5n_nw", "f5n_510", map, "Walk east past Incubation Centre (510).", "Walk west to NW corner.");
  biEdge(e, "f5e_510_511", "f5n_510", "f5n_511", map, "Continue east past Entrepreneurship Cell (511).", "Walk west to Incubation Centre (510).");
  biEdge(e, "f5e_511_ne", "f5n_511", "f5n_ne", map, "Continue east to NE corner.", "Walk west to E-Cell (511).");
  biEdge(e, "f5e_ne_501", "f5n_ne", "f5n_501", map, "Walk east past Chairman's Cabin (501).", "Walk west to NE corner.");
  biEdge(e, "f5e_501_stne", "f5n_501", "f5n_stair_ne", map, "Continue east to 5F NE staircase landing.", "Walk west past Chairman's Cabin (501).");
  biEdge(e, "f5e_ne_502", "f5n_ne", "f5n_502", map, "Walk south past Room 502 (Dreamers R&D / Conflict).", "Walk north to NE corner.");
  biEdge(e, "f5e_502_se", "f5n_502", "f5n_se", map, "Continue south to SE corner.", "Walk north past Room 502.");
  biEdge(e, "f5e_se_505", "f5n_se", "f5n_505", map, "Walk west past Room 505.", "Walk east to SE corner.");
  biEdge(e, "f5e_505_stce", "f5n_505", "f5n_stair_ce", map, "Continue west to 5F Center-East staircase landing.", "Walk east to Room 505.");
  biEdge(e, "f5e_stce_506", "f5n_stair_ce", "f5n_506", map, "Walk west to Fifth Floor Study Space (506).", "Walk east to Center-East staircase.");
  biEdge(e, "f5e_506_sw", "f5n_506", "f5n_sw", map, "Continue west to SW corner.", "Walk east to Study Space (506).");
  biEdge(e, "f5e_sw_508", "f5n_sw", "f5n_508", map, "Walk north past IT Start Up / COE PCB Fab (508).", "Walk south to SW corner.");
  biEdge(e, "f5e_508_509", "f5n_508", "f5n_509", map, "Continue north past APTRA (509).", "Walk south to Room 508.");
  biEdge(e, "f5e_509_nw", "f5n_509", "f5n_nw", map, "Continue north to NW corner.", "Walk south to APTRA (509).");

  // ----- VERIFIED VERTICAL STAIRCASE STACKS (NO FABRICATED LIFTS) -----
  // Stack 1: Center-East Courtyard Staircase (0F <-> 1F <-> 2F <-> 3F <-> 4F <-> 5F)
  biEdge(e, "st_ce_0_1", "gn_stair_ce", "f1n_stair_ce", map, "Take the Center-East courtyard staircase up to First Floor.", "Take the Center-East staircase down to Ground Floor.", { floorChange: true, distance: 120 });
  biEdge(e, "st_ce_1_2", "f1n_stair_ce", "f2n_stair_ce", map, "Take the Center-East staircase up to Second Floor.", "Take the Center-East staircase down to First Floor.", { floorChange: true, distance: 120 });
  biEdge(e, "st_ce_2_3", "f2n_stair_ce", "f3n_stair_ce", map, "Take the Center-East staircase up to Third Floor.", "Take the Center-East staircase down to Second Floor.", { floorChange: true, distance: 120 });
  biEdge(e, "st_ce_3_4", "f3n_stair_ce", "f4n_stair_ce", map, "Take the Center-East staircase up to Fourth Floor.", "Take the Center-East staircase down to Third Floor.", { floorChange: true, distance: 120 });
  biEdge(e, "st_ce_4_5", "f4n_stair_ce", "f5n_stair_ce", map, "Take the Center-East staircase up to Fifth Floor.", "Take the Center-East staircase down to Fourth Floor.", { floorChange: true, distance: 120 });

  // Stack 2: Center-West Courtyard Staircase (0F <-> 1F <-> 2F <-> 3F <-> 4F)
  biEdge(e, "st_cw_0_1", "gn_stair_cw", "f1n_stair_cw", map, "Take the Center-West courtyard staircase up to First Floor.", "Take the Center-West staircase down to Ground Floor.", { floorChange: true, distance: 120 });
  biEdge(e, "st_cw_1_2", "f1n_stair_cw", "f2n_stair_cw", map, "Take the Center-West staircase up to Second Floor.", "Take the Center-West staircase down to First Floor.", { floorChange: true, distance: 120 });
  biEdge(e, "st_cw_2_3", "f2n_stair_cw", "f3n_stair_cw", map, "Take the Center-West staircase up to Third Floor.", "Take the Center-West staircase down to Second Floor.", { floorChange: true, distance: 120 });
  biEdge(e, "st_cw_3_4", "f3n_stair_cw", "f4n_stair_cw", map, "Take the Center-West staircase up to Fourth Floor.", "Take the Center-West staircase down to Third Floor.", { floorChange: true, distance: 120 });

  // Stack 3: North-East Staircase (1F <-> 2F <-> 3F <-> 4F <-> 5F)
  biEdge(e, "st_ne_1_2", "f1n_stair_ne", "f2n_stair_ne", map, "Take the North-East staircase up to Second Floor.", "Take the North-East staircase down to First Floor.", { floorChange: true, distance: 120 });
  biEdge(e, "st_ne_2_3", "f2n_stair_ne", "f3n_stair_ne", map, "Take the North-East staircase up to Third Floor.", "Take the North-East staircase down to Second Floor.", { floorChange: true, distance: 120 });
  biEdge(e, "st_ne_3_4", "f3n_stair_ne", "f4n_stair_ne", map, "Take the North-East staircase up to Fourth Floor.", "Take the North-East staircase down to Third Floor.", { floorChange: true, distance: 120 });
  biEdge(e, "st_ne_4_5", "f4n_stair_ne", "f5n_stair_ne", map, "Take the North-East staircase up to Fifth Floor.", "Take the North-East staircase down to Fourth Floor.", { floorChange: true, distance: 120 });

  // Stack 4: South-West Staircase (0F <-> 1F <-> 2F <-> 3F)
  biEdge(e, "st_sw_0_1", "gn_stair_sw", "f1n_stair_sw", map, "Take the South-West staircase up to First Floor.", "Take the South-West staircase down to Ground Floor.", { floorChange: true, distance: 120 });
  biEdge(e, "st_sw_1_2", "f1n_stair_sw", "f2n_stair_sw", map, "Take the South-West staircase up to Second Floor.", "Take the South-West staircase down to First Floor.", { floorChange: true, distance: 120 });
  biEdge(e, "st_sw_2_3", "f2n_stair_sw", "f3n_stair_sw", map, "Take the South-West staircase up to Third Floor.", "Take the South-West staircase down to Second Floor.", { floorChange: true, distance: 120 });

  return e;
}

export const CORRIDOR_NAV_EDGES = buildEdges();

/**
 * Mapping from existing room IDs (in REAL_ROOMS_LIST) to accurate room marker
 * pixel coordinates (markerX/Y inside the room) and verified corridor doorway
 * entrance nodes (navNodeId strictly inside a walkable corridor).
 */
export const ROOM_COORDINATE_MAP = {
  // Ground Floor
  MAIN_0_001: { x: 1230, y: 370, navNodeId: "gn_ne_001" },
  MAIN_0_002: { x: 1230, y: 555, navNodeId: "gn_east_002" },
  MAIN_0_003: { x: 1230, y: 700, navNodeId: "gn_east_003" },
  MAIN_0_007: { x: 740, y: 690, navNodeId: "gn_center_007" },
  MAIN_0_008: { x: 740, y: 555, navNodeId: "gn_center_007" },
  MAIN_0_010: { x: 1030, y: 365, navNodeId: "gn_north_010" },
  MAIN_0_011: { x: 900, y: 365, navNodeId: "gn_north_011" },
  MAIN_0_012: { x: 830, y: 365, navNodeId: "gn_north_012" },
  MAIN_0_020: { x: 215, y: 680, navNodeId: "gn_west_020" },
  MAIN_0_021: { x: 485, y: 890, navNodeId: "gn_sem_021" },
  MAIN_0_022: { x: 215, y: 1020, navNodeId: "gn_west_022" },
  MAIN_0_023: { x: 220, y: 1285, navNodeId: "gn_west_023" },
  MAIN_0_030: { x: 525, y: 1665, navNodeId: "gn_adm_030" },
  MAIN_0_031: { x: 725, y: 1665, navNodeId: "gn_lab1_031" },
  MAIN_0_032: { x: 865, y: 1665, navNodeId: "gn_lab2_032" },
  MAIN_0_033: { x: 1010, y: 1665, navNodeId: "gn_lab3_033" },
  MAIN_0_034: { x: 1215, y: 1665, navNodeId: "gn_lab4_034" },
  MAIN_0_037: { x: 745, y: 1320, navNodeId: "gn_nain_037" },
  MAIN_0_038: { x: 335, y: 1665, navNodeId: "gn_entry_main" },
  MAIN_0_039: { x: 1045, y: 1155, navNodeId: "gn_cse_039" },
  MAIN_0_040: { x: 880, y: 1150, navNodeId: "gn_cse_040" },

  // First Floor
  MAIN_1_101: { x: 1190, y: 375, navNodeId: "f1n_101" },
  MAIN_1_102: { x: 1165, y: 580, navNodeId: "f1n_102" },
  MAIN_1_103: { x: 1165, y: 705, navNodeId: "f1n_103" },
  MAIN_1_105: { x: 335, y: 370, navNodeId: "f1n_105" },
  MAIN_1_107: { x: 670, y: 630, navNodeId: "f1n_107" },
  MAIN_1_108: { x: 1055, y: 375, navNodeId: "f1n_e_top" },
  MAIN_1_109: { x: 1040, y: 900, navNodeId: "f1n_e_mid" },
  MAIN_1_110: { x: 920, y: 375, navNodeId: "f1n_110" },
  MAIN_1_111: { x: 535, y: 375, navNodeId: "f1n_111" },
  MAIN_1_114: { x: 170, y: 650, navNodeId: "f1n_114" },
  MAIN_1_116: { x: 430, y: 905, navNodeId: "f1n_116" },
  MAIN_1_118: { x: 205, y: 1275, navNodeId: "f1n_lib_jct" },
  MAIN_1_119: { x: 280, y: 1510, navNodeId: "f1n_lib_119" },
  MAIN_1_120: { x: 660, y: 1320, navNodeId: "f1n_120" },
  MAIN_1_121: { x: 1190, y: 1350, navNodeId: "f1n_121" },
  MAIN_1_122: { x: 1190, y: 1620, navNodeId: "f1n_ece_se_jct" },
  MAIN_1_123: { x: 995, y: 1625, navNodeId: "f1n_123" },
  MAIN_1_124: { x: 765, y: 1625, navNodeId: "f1n_124" },
  MAIN_1_125: { x: 620, y: 1625, navNodeId: "f1n_124" },
  MAIN_1_126: { x: 665, y: 1470, navNodeId: "f1n_120" },
  MAIN_1_127: { x: 540, y: 1270, navNodeId: "f1n_s_mid" },
  MAIN_1_128: { x: 430, y: 1270, navNodeId: "f1n_lib_jct" },
  MAIN_1_129: { x: 560, y: 1625, navNodeId: "f1n_stair_sw" },
  MAIN_1_131: { x: 945, y: 1120, navNodeId: "f1n_ece_131" },

  // Second Floor
  MAIN_2_202: { x: 1185, y: 585, navNodeId: "f2n_202" },
  MAIN_2_203: { x: 1185, y: 710, navNodeId: "f2n_203" },
  MAIN_2_213: { x: 685, y: 375, navNodeId: "f2n_213" },
  MAIN_2_214: { x: 530, y: 375, navNodeId: "f2n_213" },
  MAIN_2_215: { x: 185, y: 1020, navNodeId: "f2n_chem_240" },
  MAIN_2_217: { x: 1185, y: 1625, navNodeId: "f2n_ise_se_jct" },
  MAIN_2_218: { x: 1005, y: 1625, navNodeId: "f2n_is_lab3" },
  MAIN_2_219: { x: 1005, y: 1625, navNodeId: "f2n_is_lab3" },
  MAIN_2_220: { x: 935, y: 1625, navNodeId: "f2n_is_lab3" },
  MAIN_2_221: { x: 785, y: 1625, navNodeId: "f2n_is_lab5" },
  MAIN_2_222: { x: 640, y: 1625, navNodeId: "f2n_is_lab5" },
  MAIN_2_226: { x: 1190, y: 1385, navNodeId: "f2n_226" },
  MAIN_2_227: { x: 1015, y: 1140, navNodeId: "f2n_ise_227" },
  MAIN_2_229: { x: 875, y: 1140, navNodeId: "f2n_ise_227" },
  MAIN_2_230: { x: 720, y: 925, navNodeId: "f2n_230" },

  // Third Floor
  MAIN_3_307: { x: 845, y: 805, navNodeId: "f3n_stair_ce" },
  MAIN_3_308: { x: 660, y: 615, navNodeId: "f3n_308" },
  MAIN_3_319: { x: 175, y: 645, navNodeId: "f3n_319" },
  MAIN_3_320: { x: 175, y: 790, navNodeId: "f3n_w_mid" },
  MAIN_3_324: { x: 705, y: 985, navNodeId: "f3n_s_mid" },
  MAIN_3_329: { x: 695, y: 1410, navNodeId: "f3n_329" },
  MAIN_3_342: { x: 855, y: 1170, navNodeId: "f3n_342" },

  // Fourth Floor
  MAIN_4_401: { x: 1185, y: 360, navNodeId: "f4n_401" },
  MAIN_4_401A: { x: 1185, y: 360, navNodeId: "f4n_401" },
  MAIN_4_402: { x: 1180, y: 600, navNodeId: "f4n_402" },
  MAIN_4_403: { x: 1215, y: 825, navNodeId: "f4n_e_mid" },
  MAIN_4_404: { x: 1165, y: 825, navNodeId: "f4n_e_mid" },
  MAIN_4_405: { x: 1055, y: 825, navNodeId: "f4n_stair_ce" },
  MAIN_4_406: { x: 840, y: 825, navNodeId: "f4n_406" },
  MAIN_4_412: { x: 645, y: 360, navNodeId: "f4n_413" },
  MAIN_4_413: { x: 520, y: 360, navNodeId: "f4n_413" },
  MAIN_4_414: { x: 350, y: 360, navNodeId: "f4n_414" },

  // Fifth Floor
  MAIN_5_501: { x: 1190, y: 345, navNodeId: "f5n_501" },
  MAIN_5_502: { x: 1185, y: 590, navNodeId: "f5n_502" },
  MAIN_5_505: { x: 1065, y: 830, navNodeId: "f5n_505" },
  MAIN_5_506: { x: 845, y: 835, navNodeId: "f5n_506" },
  MAIN_5_508: { x: 675, y: 660, navNodeId: "f5n_508" },
  MAIN_5_509: { x: 675, y: 515, navNodeId: "f5n_509" },
  MAIN_5_510: { x: 925, y: 345, navNodeId: "f5n_510" },
  MAIN_5_511: { x: 1055, y: 345, navNodeId: "f5n_511" },
};

/**
 * Outdoor Master Plan pedestrian walkway graph (1800 x 877 coordinate space).
 * Follows the actual paved roads and plazas visible on master-plan.jpg.
 */
export const OUTDOOR_MASTER_PLAN = {
  width: 1800,
  height: 877,
  mapImageUrl: "/campus/master-plan.jpg",
  nodes: [
    { id: "out_gate", label: "North Main Road Entry", x: 998, y: 120, buildingId: null },
    { id: "out_parking", label: "2 & 4 Wheeler Parking Area (10)", x: 1415, y: 210, buildingId: "b_parking" },
    { id: "out_security", label: "Security & Open Auditorium Plaza (11/9)", x: 1320, y: 210, buildingId: "b_open_aud" },
    { id: "out_lounge_13", label: "Student Lounge - 1 (13)", x: 1320, y: 270, buildingId: "b_lounge_1" },
    { id: "out_north_jct", label: "Main Building North Road Junction", x: 998, y: 210, buildingId: null },
    { id: "out_main_n", label: "Main Building North Entry (1)", x: 1120, y: 210, buildingId: "b_main" },
    { id: "out_east_plaza", label: "East Plaza (Gazebo)", x: 1255, y: 390, buildingId: null },
    { id: "out_workshop", label: "Workshop Block Entrance (5)", x: 1175, y: 515, buildingId: "b_workshop" },
    { id: "out_spine_mid", label: "Central Spine Road (between Main & Mech/Civil)", x: 995, y: 400, buildingId: null },
    { id: "out_mech_tech", label: "Mech-Tech Garage (6)", x: 985, y: 295, buildingId: "b_mech_tech" },
    { id: "out_mech_civil", label: "Mech & Civil Block / Student Lounge (2/14)", x: 995, y: 465, buildingId: "b_mech_civil" },
    { id: "out_food_court", label: "Food Court Plaza (3)", x: 995, y: 550, buildingId: "b_food_court" },
    { id: "out_auditorium", label: "Netravathi Auditorium Entry (4)", x: 998, y: 720, buildingId: "b_auditorium" },
    { id: "out_bball", label: "Basketball Court South Walkway", x: 785, y: 665, buildingId: "b_basketball" },
    { id: "out_west_turn", label: "West Road Junction", x: 530, y: 665, buildingId: null },
    { id: "out_guest_house", label: "Guest House (7)", x: 605, y: 665, buildingId: "b_guest_house" },
    { id: "out_open_gym", label: "Open Gym & Track Entry (12)", x: 720, y: 665, buildingId: "b_open_gym" },
    { id: "out_hostel_road", label: "Hostel Access Road (Boys / Mess / Girls)", x: 350, y: 665, buildingId: "b_hostel" },
  ],
  edges: [
    ["out_gate", "out_north_jct", "Follow the main campus road south from the gate."],
    ["out_north_jct", "out_main_n", "Turn east along the north walkway toward Main Building."],
    ["out_main_n", "out_security", "Continue east along the plaza toward Security & Open Auditorium."],
    ["out_security", "out_parking", "Walk east to the 2 & 4 Wheeler Parking Area."],
    ["out_security", "out_lounge_13", "Walk south to Student Lounge - 1."],
    ["out_main_n", "out_east_plaza", "Walk along the east plaza past the Gazebo.", [{ x: 1255, y: 210 }]],
    ["out_east_plaza", "out_workshop", "Continue south to the Workshop Block entrance.", [{ x: 1255, y: 515 }]],
    ["out_north_jct", "out_mech_tech", "Walk south past Mech-Tech Garage.", [{ x: 998, y: 295 }]],
    ["out_mech_tech", "out_spine_mid", "Continue south along the central spine road.", [{ x: 995, y: 295 }]],
    ["out_spine_mid", "out_mech_civil", "Continue south to Mechanical & Civil Block / Lounge 2."],
    ["out_mech_civil", "out_food_court", "Walk south to the Food Court plaza."],
    ["out_food_court", "out_auditorium", "Continue south along the road to Netravathi Auditorium.", [{ x: 998, y: 620 }]],
    ["out_food_court", "out_workshop", "Walk east along the south face of Main Building to Workshop.", [{ x: 998, y: 515 }]],
    ["out_food_court", "out_bball", "Walk south along the road and turn west along the paved path below Food Court.", [{ x: 995, y: 665 }]],
    ["out_bball", "out_open_gym", "Walk west to Open Gym & Track entry."],
    ["out_open_gym", "out_guest_house", "Walk west past Guest House (7)."],
    ["out_guest_house", "out_west_turn", "Continue west to the Hostel road junction."],
    ["out_west_turn", "out_hostel_road", "Walk west to Boys/Girls Hostels and Mess entrance."],
  ],
};
