"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import {
  AlertCircle,
  AlertTriangle,
  ArrowLeftRight,
  Building2,
  Compass,
  FlaskConical,
  Footprints,
  Info,
  Layers,
  MapPin,
  Maximize2,
  Minimize2,
  Navigation,
  RotateCcw,
  Search,
  Sparkles,
  Target,
  X,
  ZoomIn,
  ZoomOut,
} from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { CorrectionModal } from "@/components/CorrectionModal";
import { useAuth } from "@/context/AuthContext";
import {
  FLOOR_GEOMETRY,
  CORRIDOR_NAV_NODES,
  CORRIDOR_NAV_EDGES,
  ROOM_COORDINATE_MAP,
  OUTDOOR_MASTER_PLAN,
} from "@/lib/campus-nav-data";
import {
  computeOutdoorRoute,
  computeShortestIndoorRoute,
  UNVERIFIED_ROUTE_MESSAGE,
} from "@/lib/navigation-graph";
import { fetchCampusCatalog, formatRtdbError } from "@/lib/rtdb-service";

const ROOM_COLOR = {
  LABORATORY: "#0d9488",
  ADMIN_OFFICE: "#dc2626",
  DEPARTMENT: "#1d4ed8",
  LIBRARY: "#0284c7",
  FACILITY: "#d97706",
  CLASSROOM: "#0f274a",
  STAFF_ROOM: "#7c3aed",
  STUDY_SPACE: "#059669",
};

const QUICK_ACCESS_DESTS = [
  { label: "Library (119)", nodeId: "f1n_lib_119" },
  { label: "CSE Dept (039)", nodeId: "gn_cse_039" },
  { label: "CSE Lab 1 (031)", nodeId: "gn_lab1_031" },
  { label: "Physics Lab", nodeId: "f2n_phy_218" },
  { label: "ISE Dept (227)", nodeId: "f2n_ise_227" },
  { label: "ENV Lab (321)", nodeId: "f3n_env_321" },
  { label: "Cyber Sec (406)", nodeId: "f4n_406" },
  { label: "Principal (002)", nodeId: "gn_east_002" },
  { label: "Chairman (501)", nodeId: "f5n_501" },
];

/**
 * Builds an SVG polyline points string for the portion of a route that lies
 * on a specific floor, following every intermediate corridor waypoint.
 */
function buildFloorRoutePolylines(routeResult, floorId) {
  if (!routeResult?.reachable || !routeResult.steps?.length) return [];
  const lines = [];
  let current = [];
  for (let i = 0; i < routeResult.steps.length; i++) {
    const step = routeResult.steps[i];
    if (step.floorId === floorId) {
      const prev = routeResult.steps[i - 1];
      if (!prev || prev.floorId !== floorId || step.floorChange) {
        if (current.length > 1) lines.push(current);
        current = [{ x: step.x, y: step.y }];
      } else {
        for (const wp of step.waypointsFromPrev || []) {
          current.push({ x: wp.x, y: wp.y });
        }
        current.push({ x: step.x, y: step.y });
      }
    } else if (current.length > 1) {
      lines.push(current);
      current = [];
    } else {
      current = [];
    }
  }
  if (current.length > 1) lines.push(current);
  return lines;
}

export function NavigationClient({ user }) {
  const searchParams = useSearchParams();
  const initialRoomParam = searchParams.get("room") || "";
  const initialQueryParam = searchParams.get("q") || "";
  const initialTabParam = searchParams.get("tab") || "";
  const { profile: authProfile } = useAuth();
  const uid = authProfile?.uid || user.id;
  const activeName = authProfile?.fullName || user.fullName;

  const [catalog, setCatalog] = useState(null);
  const [loading, setLoading] = useState(true);
  const [dbError, setDbError] = useState(null);
  const [viewMode, setViewMode] = useState(
    initialTabParam === "LABS" ? "LABS" : initialTabParam === "MASTER" ? "MASTER" : "FLOOR"
  );
  const [selectedFloorId, setSelectedFloorId] = useState("f_main_0");
  const [selectedBuilding, setSelectedBuilding] = useState(null);
  const [selectedRoom, setSelectedRoom] = useState(null);
  const [q, setQ] = useState(initialQueryParam || initialRoomParam);
  const [labDeptFilter, setLabDeptFilter] = useState("ALL");
  const [labFloorFilter, setLabFloorFilter] = useState("ALL");
  const [labBuildingFilter, setLabBuildingFilter] = useState("ALL");
  const [showCorridorOverlay, setShowCorridorOverlay] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [missingImages, setMissingImages] = useState(() => new Set());
  const markImageMissing = (url) => {
    if (!url) return;
    setMissingImages((prev) => {
      if (prev.has(url)) return prev;
      const next = new Set(prev);
      next.add(url);
      return next;
    });
  };

  // Outdoor Master Plan route state
  const [outFromId, setOutFromId] = useState("out_gate");
  const [outToId, setOutToId] = useState("out_food_court");
  const [outRoute, setOutRoute] = useState(null);

  // Zoom & Pan state
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const mapStageRef = useRef(null);
  const dragRef = useRef({ dragging: false, startX: 0, startY: 0, origX: 0, origY: 0 });

  // Always use the verified corridor-constrained navigation graph for indoor routing
  const navNodes = CORRIDOR_NAV_NODES;
  const navEdges = CORRIDOR_NAV_EDGES;
  const [fromNodeId, setFromNodeId] = useState("gn_entry_main");
  const [toNodeId, setToNodeId] = useState("");
  const [routeResult, setRouteResult] = useState(null);
  const [correctionTarget, setCorrectionTarget] = useState(null);

  useEffect(() => {
    let active = true;
    setLoading(true);
    fetchCampusCatalog()
      .then((data) => {
        if (!active) return;
        // Overlay pixel-accurate ROOM_COORDINATE_MAP onto catalog rooms so markers
        // & route endpoints stay locked to the exact natural aspect ratio on all 6 floors.
        const upgradedRooms = data.rooms.map((r) => {
          const mapped = ROOM_COORDINATE_MAP[r.id];
          return mapped
            ? { ...r, mapX: mapped.x, mapY: mapped.y, navNodeId: mapped.navNodeId }
            : r;
        });
        const roomLookup = new Map(upgradedRooms.map((r) => [r.id, r]));
        const upgradedFloors = data.floors
          .map((f) => {
            const g = FLOOR_GEOMETRY[f.id];
            return g
              ? {
                  ...f,
                  mapWidth: g.width,
                  mapHeight: g.height,
                  mapImageUrl: g.mapImageUrl,
                  mapPlanAvailable: true,
                }
              : f;
          })
          .sort((a, b) => a.level - b.level);
        const upgradedLabs = data.laboratories.map((l) => {
          const rm = roomLookup.get(l.roomId);
          return rm ? { ...l, navNodeId: rm.navNodeId } : l;
        });
        setCatalog({
          ...data,
          rooms: upgradedRooms,
          floors: upgradedFloors,
          laboratories: upgradedLabs,
        });
        setDbError(null);

        if (initialRoomParam) {
          const match = upgradedRooms.find(
            (r) =>
              r.roomNumber.toLowerCase() === initialRoomParam.toLowerCase() ||
              r.id.toLowerCase() === initialRoomParam.toLowerCase()
          );
          if (match) {
            setSelectedRoom(match);
            if (FLOOR_GEOMETRY[match.floorId]) {
              setSelectedFloorId(match.floorId);
              setViewMode("FLOOR");
            }
            if (match.navNodeId) {
              setToNodeId(match.navNodeId);
              setRouteResult(
                computeShortestIndoorRoute(navNodes, navEdges, "gn_entry_main", match.navNodeId)
              );
            } else {
              setRouteResult({
                reachable: false,
                steps: [],
                floorTransitions: 0,
                fallbackMessage: UNVERIFIED_ROUTE_MESSAGE,
              });
            }
          }
        }
      })
      .catch((err) => {
        if (!active) return;
        setDbError(formatRtdbError(err, "Unable to load campus navigation catalog."));
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [initialRoomParam, navEdges, navNodes]);

  useEffect(() => {
    const onFsChange = () => setIsFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener("fullscreenchange", onFsChange);
    return () => document.removeEventListener("fullscreenchange", onFsChange);
  }, []);

  function resetMapView() {
    setZoom(1);
    setPan({ x: 0, y: 0 });
  }

  function clearRoute() {
    setRouteResult(null);
    setToNodeId("");
    setSelectedRoom(null);
    resetMapView();
  }

  function swapLocations() {
    if (!fromNodeId || !toNodeId) return;
    const prevFrom = fromNodeId;
    const prevTo = toNodeId;
    setFromNodeId(prevTo);
    setToNodeId(prevFrom);
    if (prevFrom && prevTo) {
      const res = computeShortestIndoorRoute(navNodes, navEdges, prevTo, prevFrom);
      setRouteResult(res);
      if (res.reachable && res.steps[0]) {
        setSelectedFloorId(res.steps[0].floorId);
      }
    }
  }

  function runRoute(startId = fromNodeId, endId = toNodeId, autoFocusFloor = true) {
    if (!startId || !endId) {
      setRouteResult({
        reachable: false,
        steps: [],
        floorTransitions: 0,
        fallbackMessage: UNVERIFIED_ROUTE_MESSAGE,
      });
      return;
    }
    const res = computeShortestIndoorRoute(navNodes, navEdges, startId, endId);
    setRouteResult(res);
    if (res.reachable && autoFocusFloor && res.steps[0]) {
      setSelectedFloorId(res.steps[0].floorId);
      setViewMode("FLOOR");
      resetMapView();
    }
  }

  function fitMapToRoute() {
    if (!routeResult?.reachable) {
      resetMapView();
      return;
    }
    const geom = FLOOR_GEOMETRY[selectedFloorId];
    const pts = buildFloorRoutePolylines(routeResult, selectedFloorId).flat();
    if (!geom || pts.length === 0) {
      resetMapView();
      return;
    }
    const xs = pts.map((p) => p.x);
    const ys = pts.map((p) => p.y);
    const minX = Math.min(...xs);
    const maxX = Math.max(...xs);
    const minY = Math.min(...ys);
    const maxY = Math.max(...ys);
    const spanX = Math.max(220, maxX - minX + 160);
    const spanY = Math.max(220, maxY - minY + 160);
    const z = Math.max(1, Math.min(2.6, Math.min(geom.width / spanX, geom.height / spanY)));
    const cx = (minX + maxX) / 2;
    const cy = (minY + maxY) / 2;
    const dx = ((geom.width / 2 - cx) / geom.width) * 100;
    const dy = ((geom.height / 2 - cy) / geom.height) * 100;
    setZoom(Number(z.toFixed(2)));
    setPan({ x: Math.round(dx * 3), y: Math.round(dy * 3) });
  }

  function toggleFullscreen() {
    const el = mapStageRef.current;
    if (!el) return;
    if (!document.fullscreenElement) {
      el.requestFullscreen?.().catch(() => {});
    } else {
      document.exitFullscreen?.().catch(() => {});
    }
  }

  function focusRoom(room, autoRoute = true) {
    setSelectedRoom(room);
    if (FLOOR_GEOMETRY[room.floorId]) {
      setSelectedFloorId(room.floorId);
      setViewMode("FLOOR");
    }
    resetMapView();
    if (room.navNodeId) {
      setToNodeId(room.navNodeId);
      if (autoRoute && fromNodeId) {
        const res = computeShortestIndoorRoute(navNodes, navEdges, fromNodeId, room.navNodeId);
        setRouteResult(res);
      }
    } else {
      setToNodeId("");
      setRouteResult({
        reachable: false,
        steps: [],
        floorTransitions: 0,
        fallbackMessage: UNVERIFIED_ROUTE_MESSAGE,
      });
    }
  }

  function focusLab(lab, autoRoute = true) {
    const matchingRoom = catalog?.rooms.find((r) => r.id === lab.roomId);
    if (matchingRoom) {
      focusRoom(matchingRoom, autoRoute);
    } else {
      setViewMode("FLOOR");
      setRouteResult({
        reachable: false,
        steps: [],
        floorTransitions: 0,
        fallbackMessage: UNVERIFIED_ROUTE_MESSAGE,
      });
    }
  }

  const qLower = q.trim().toLowerCase();
  const filteredRooms = useMemo(() => {
    if (!catalog) return [];
    if (!qLower) return catalog.rooms;
    return catalog.rooms.filter((r) =>
      `${r.roomNumber} ${r.name} ${r.description || ""} ${r.departmentName || ""} ${r.departmentCode || ""} ${r.buildingName} ${r.floorName || ""}`
        .toLowerCase()
        .includes(qLower)
    );
  }, [catalog, qLower]);

  const labDepts = useMemo(() => {
    if (!catalog) return [];
    return Array.from(new Set(catalog.laboratories.map((l) => l.departmentCode))).sort();
  }, [catalog]);

  const labBuildings = useMemo(() => {
    if (!catalog) return [];
    return Array.from(new Set(catalog.laboratories.map((l) => l.buildingName))).sort();
  }, [catalog]);

  const filteredLabs = useMemo(() => {
    if (!catalog) return [];
    return catalog.laboratories.filter((l) => {
      if (labDeptFilter !== "ALL" && l.departmentCode !== labDeptFilter) return false;
      if (labFloorFilter !== "ALL" && String(l.floorLevel) !== labFloorFilter) return false;
      if (labBuildingFilter !== "ALL" && l.buildingName !== labBuildingFilter) return false;
      if (
        qLower &&
        !`${l.name} ${l.roomNumber} ${l.abbreviation} ${l.departmentCode} ${l.buildingName} ${l.floorName} ${(l.subjects || []).join(" ")}`
          .toLowerCase()
          .includes(qLower)
      ) {
        return false;
      }
      return true;
    });
  }, [catalog, labDeptFilter, labFloorFilter, labBuildingFilter, qLower]);

  const conflictMap = useMemo(() => {
    const map = new Map();
    for (const c of catalog?.conflicts ?? []) {
      map.set(c.id, c);
    }
    return map;
  }, [catalog]);

  const activeFloor = FLOOR_GEOMETRY[selectedFloorId] || FLOOR_GEOMETRY.f_main_0;
  const roomsOnActiveFloor = useMemo(
    () =>
      (catalog?.rooms ?? []).filter(
        (r) => r.floorId === activeFloor.floorId && r.mapX != null && r.mapY != null
      ),
    [catalog, activeFloor]
  );

  const floorPolylines = useMemo(
    () => buildFloorRoutePolylines(routeResult, activeFloor.floorId),
    [routeResult, activeFloor]
  );

  const startStep = routeResult?.reachable ? routeResult.steps[0] : null;
  const endStep = routeResult?.reachable ? routeResult.steps[routeResult.steps.length - 1] : null;

  const outdoorPolylines = useMemo(() => {
    if (!outRoute?.reachable || !outRoute.steps?.length) return [];
    const pts = [];
    for (const s of outRoute.steps) {
      for (const wp of s.waypointsFromPrev || []) pts.push({ x: wp.x, y: wp.y });
      pts.push({ x: s.x, y: s.y });
    }
    return pts;
  }, [outRoute]);

  const routedNodeOptions = useMemo(() => {
    return navNodes
      .filter((n) => n.nodeType === "ENTRANCE" || n.nodeType === "ROOM" || n.nodeType === "STAIRCASE")
      .sort((a, b) => a.floorLevel - b.floorLevel || a.label.localeCompare(b.label));
  }, [navNodes]);

  return (
    <AppShell user={user}>
      <div className="mx-auto max-w-7xl space-y-5">
        {/* Header */}
        <div className="flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-teal-700">
              Corridor-Validated Sahyadri Campus Navigation
            </p>
            <h1 className="mt-1 text-2xl font-bold text-[#0f274a]">
              Campus Map &amp; Laboratory Finder
            </h1>
            <p className="mt-1 text-sm text-slate-600">
              All 6 Main Building floor plans (including Workshop insets) with shortest-path
              Dijkstra routing strictly along verified grey corridors and staircases.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            {[
              { key: "FLOOR", label: "Indoor Floor Plans (6)", icon: Layers },
              { key: "MASTER", label: "Master Plan & Walkways", icon: Compass },
              {
                key: "LABS",
                label: `Laboratory Finder (${catalog?.laboratories.length ?? 0})`,
                icon: FlaskConical,
              },
            ].map((t) => {
              const Icon = t.icon;
              const active = viewMode === t.key;
              return (
                <button
                  key={t.key}
                  type="button"
                  onClick={() => {
                    setViewMode(t.key);
                    resetMapView();
                  }}
                  className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold transition ${
                    active
                      ? "bg-[#0f274a] text-white shadow-sm"
                      : "border border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  {t.label}
                </button>
              );
            })}
          </div>
        </div>

        {dbError && (
          <div className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{dbError}</span>
          </div>
        )}

        {/* Quick Search Bar */}
        <div className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:flex-row sm:items-center">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search room number (031, 039, 119, 213, 321, 406, 501), lab, or department..."
              className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2 pl-9 pr-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-teal-600 focus:bg-white focus:outline-none focus:ring-2 focus:ring-teal-500/20"
            />
          </div>
          {q && (
            <button
              type="button"
              onClick={() => setQ("")}
              className="inline-flex items-center justify-center gap-1 rounded-xl border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50"
            >
              <X className="h-3.5 w-3.5" /> Clear Search
            </button>
          )}
        </div>

        {/* Search Results Strip (when searching in floor/master mode) */}
        {qLower && viewMode !== "LABS" && (
          <div className="rounded-2xl border border-teal-200 bg-teal-50/50 p-4">
            <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-teal-800">
              Matching Rooms &amp; Facilities ({filteredRooms.length})
            </p>
            {filteredRooms.length === 0 ? (
              <p className="text-xs text-slate-600">No rooms match &ldquo;{q}&rdquo;.</p>
            ) : (
              <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
                {filteredRooms.slice(0, 9).map((r) => (
                  <button
                    key={r.id}
                    type="button"
                    onClick={() => focusRoom(r, true)}
                    className="flex items-start justify-between gap-2 rounded-xl border border-white bg-white px-3 py-2 text-left shadow-sm transition hover:border-teal-400"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-xs font-bold text-[#0f274a]">
                        {r.roomNumber} · {r.name}
                      </p>
                      <p className="text-[11px] text-slate-500">
                        {r.buildingName} · {r.floorName}
                      </p>
                    </div>
                    <span className="shrink-0 rounded-md bg-teal-50 px-1.5 py-0.5 text-[10px] font-semibold text-teal-700">
                      Route
                    </span>
                  </button>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Quick-Access Campus Destinations */}
        {viewMode === "FLOOR" && (
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="inline-flex items-center gap-1 pr-1 text-[11px] font-semibold text-slate-500">
              <Sparkles className="h-3 w-3 text-teal-600" /> Quick routes:
            </span>
            {QUICK_ACCESS_DESTS.map((d) => (
              <button
                key={d.nodeId}
                type="button"
                onClick={() => {
                  setToNodeId(d.nodeId);
                  runRoute(fromNodeId || "gn_entry_main", d.nodeId, true);
                }}
                className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-semibold text-[#0f274a] transition hover:border-teal-500 hover:bg-teal-50"
              >
                {d.label}
              </button>
            ))}
          </div>
        )}

        {/* ======================= INDOOR FLOOR PLAN MODE ======================= */}
        {viewMode === "FLOOR" && (
          <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_350px]">
            {/* Interactive Map Stage */}
            <div
              ref={mapStageRef}
              className={`flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm ${
                isFullscreen ? "h-screen rounded-none" : ""
              }`}
            >
              {/* Floor Selector + Toolbar */}
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 bg-slate-50 px-3 py-2.5">
                <div className="flex flex-wrap gap-1">
                  {Object.values(FLOOR_GEOMETRY)
                    .sort((a, b) => a.level - b.level)
                    .map((fl) => {
                      const active = activeFloor.floorId === fl.floorId;
                      const hasRouteOnFloor = routeResult?.floorSegments?.some(
                        (s) => s.floorId === fl.floorId
                      );
                      return (
                        <button
                          key={fl.floorId}
                          type="button"
                          onClick={() => {
                            setSelectedFloorId(fl.floorId);
                            resetMapView();
                          }}
                          className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-semibold transition ${
                            active
                              ? "bg-[#0f274a] text-white"
                              : "bg-white text-slate-700 ring-1 ring-slate-200 hover:bg-slate-100"
                          }`}
                        >
                          {fl.name}
                          {hasRouteOnFloor && (
                            <span className="h-1.5 w-1.5 rounded-full bg-blue-400" title="Route passes this floor" />
                          )}
                        </button>
                      );
                    })}
                </div>
                <div className="flex flex-wrap items-center gap-1">
                  <button
                    type="button"
                    onClick={() => setShowCorridorOverlay((v) => !v)}
                    title="Toggle verified corridor overlay"
                    className={`rounded-lg px-2 py-1.5 text-[11px] font-semibold ring-1 transition ${
                      showCorridorOverlay
                        ? "bg-teal-600 text-white ring-teal-600"
                        : "bg-white text-slate-600 ring-slate-200 hover:bg-slate-100"
                    }`}
                  >
                    Corridors
                  </button>
                  <button
                    type="button"
                    onClick={() => setZoom((z) => Math.min(3, Number((z + 0.3).toFixed(2))))}
                    className="rounded-lg bg-white p-1.5 text-slate-700 ring-1 ring-slate-200 hover:bg-slate-100"
                    aria-label="Zoom in"
                  >
                    <ZoomIn className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setZoom((z) => Math.max(1, Number((z - 0.3).toFixed(2))))}
                    className="rounded-lg bg-white p-1.5 text-slate-700 ring-1 ring-slate-200 hover:bg-slate-100"
                    aria-label="Zoom out"
                  >
                    <ZoomOut className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={fitMapToRoute}
                    title="Fit map to route"
                    className="inline-flex items-center gap-1 rounded-lg bg-white px-2 py-1.5 text-[11px] font-semibold text-slate-700 ring-1 ring-slate-200 hover:bg-slate-100"
                  >
                    <Target className="h-3.5 w-3.5" /> Fit Route
                  </button>
                  <button
                    type="button"
                    onClick={resetMapView}
                    title="Reset map"
                    className="rounded-lg bg-white p-1.5 text-slate-700 ring-1 ring-slate-200 hover:bg-slate-100"
                    aria-label="Reset map"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={toggleFullscreen}
                    title="Toggle fullscreen"
                    className="rounded-lg bg-white p-1.5 text-slate-700 ring-1 ring-slate-200 hover:bg-slate-100"
                    aria-label="Toggle fullscreen"
                  >
                    {isFullscreen ? (
                      <Minimize2 className="h-3.5 w-3.5" />
                    ) : (
                      <Maximize2 className="h-3.5 w-3.5" />
                    )}
                  </button>
                </div>
              </div>

              {activeFloor.hasWorkshopInset && (
                <div className="flex items-center justify-between border-b border-teal-100 bg-teal-50/70 px-3 py-1.5 text-[11px] text-teal-900">
                  <span className="font-semibold">
                    Includes inset plan: {activeFloor.workshopLabel}
                  </span>
                  <span className="text-teal-700">
                    {activeFloor.width}×{activeFloor.height}px exact aspect ratio
                  </span>
                </div>
              )}

              {/* Pan/Zoom Floor Plan Viewport */}
              <div
                className="relative flex-1 cursor-grab overflow-hidden bg-slate-100 active:cursor-grabbing"
                style={{ minHeight: isFullscreen ? "0" : "560px" }}
                onPointerDown={(e) => {
                  if (zoom <= 1) return;
                  dragRef.current = {
                    dragging: true,
                    startX: e.clientX,
                    startY: e.clientY,
                    origX: pan.x,
                    origY: pan.y,
                  };
                }}
                onPointerMove={(e) => {
                  if (!dragRef.current.dragging) return;
                  setPan({
                    x: dragRef.current.origX + (e.clientX - dragRef.current.startX),
                    y: dragRef.current.origY + (e.clientY - dragRef.current.startY),
                  });
                }}
                onPointerUp={() => {
                  dragRef.current.dragging = false;
                }}
                onPointerLeave={() => {
                  dragRef.current.dragging = false;
                }}
              >
                <div className="flex h-full w-full items-center justify-center p-3">
                  <div
                    className="relative mx-auto w-full max-w-[700px] select-none transition-transform duration-150"
                    style={{
                      transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})`,
                      transformOrigin: "center center",
                    }}
                  >
                    {missingImages.has(activeFloor.mapImageUrl) ? (
                      <div
                        className="flex w-full flex-col items-center justify-center rounded-xl border-2 border-dashed border-slate-300 bg-[linear-gradient(to_right,#e2e8f0_1px,transparent_1px),linear-gradient(to_bottom,#e2e8f0_1px,transparent_1px)] bg-[size:32px_32px] bg-slate-50 shadow-inner"
                        style={{ aspectRatio: `${activeFloor.width} / ${activeFloor.height}` }}
                      >
                        <div className="mx-4 rounded-xl border border-amber-200 bg-white/95 px-4 py-3 text-center shadow-sm">
                          <p className="text-xs font-bold text-[#0f274a]">
                            Schematic Mode — {activeFloor.name} Floor Plan
                          </p>
                          <p className="mt-1 max-w-xs text-[11px] text-slate-600">
                            Institutional floor plan image is excluded from Git for privacy.
                            Corridor routing, markers, and room coordinates remain active.
                          </p>
                        </div>
                      </div>
                    ) : (
                      <img
                        src={activeFloor.mapImageUrl}
                        alt={`Sahyadri Main Building ${activeFloor.name} Floor Plan`}
                        draggable={false}
                        onError={() => markImageMissing(activeFloor.mapImageUrl)}
                        className="block h-auto w-full rounded-xl shadow-md"
                      />
                    )}
                    <svg
                      viewBox={`0 0 ${activeFloor.width} ${activeFloor.height}`}
                      className="pointer-events-auto absolute inset-0 h-full w-full"
                    >
                      <defs>
                        <marker
                          id="route-arrow"
                          markerWidth="10"
                          markerHeight="10"
                          refX="6"
                          refY="5"
                          orient="auto"
                        >
                          <path d="M 0 1 L 8 5 L 0 9 z" fill="#1d4ed8" />
                        </marker>
                      </defs>

                      {/* Optional debug/transparency overlay showing verified corridors */}
                      {showCorridorOverlay &&
                        activeFloor.walkableRegions.map((reg) => (
                          <rect
                            key={reg.id}
                            x={reg.x1}
                            y={reg.y1}
                            width={reg.x2 - reg.x1}
                            height={reg.y2 - reg.y1}
                            fill="rgba(13, 148, 136, 0.22)"
                            stroke="#0f766e"
                            strokeWidth="2"
                          />
                        ))}

                      {/* Staircase landing pins */}
                      {navNodes
                        .filter(
                          (n) => n.floorId === activeFloor.floorId && n.nodeType === "STAIRCASE"
                        )
                        .map((st) => (
                          <g key={st.id}>
                            <rect
                              x={st.x - 16}
                              y={st.y - 16}
                              width="32"
                              height="32"
                              rx="7"
                              fill="#f59e0b"
                              stroke="#ffffff"
                              strokeWidth="3"
                            />
                            <text
                              x={st.x}
                              y={st.y + 6}
                              textAnchor="middle"
                              fontSize="16"
                              fontWeight="800"
                              fill="#ffffff"
                            >
                              S
                            </text>
                          </g>
                        ))}

                      {/* Verified Corridor Walking Route Polylines */}
                      {floorPolylines.map((pts, idx) => {
                        const ptStr = pts.map((p) => `${p.x},${p.y}`).join(" ");
                        return (
                          <g key={idx}>
                            <polyline
                              points={ptStr}
                              fill="none"
                              stroke="#ffffff"
                              strokeWidth="18"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              opacity="0.92"
                            />
                            <polyline
                              points={ptStr}
                              fill="none"
                              stroke="#1d4ed8"
                              strokeWidth="10"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              markerMid="url(#route-arrow)"
                              markerEnd="url(#route-arrow)"
                            />
                          </g>
                        );
                      })}

                      {/* Room Identification Markers */}
                      {roomsOnActiveFloor.map((room) => {
                        const color = ROOM_COLOR[room.category] || "#0f274a";
                        const isSel = selectedRoom?.id === room.id;
                        return (
                          <g
                            key={room.id}
                            className="cursor-pointer"
                            onClick={(e) => {
                              e.stopPropagation();
                              focusRoom(room, true);
                            }}
                          >
                            <circle
                              cx={room.mapX}
                              cy={room.mapY}
                              r={isSel ? 28 : 21}
                              fill={isSel ? "#0f274a" : color}
                              stroke="#ffffff"
                              strokeWidth={isSel ? 5 : 3.5}
                            />
                            <text
                              x={room.mapX}
                              y={room.mapY + 6}
                              textAnchor="middle"
                              fontSize="16"
                              fontWeight="800"
                              fill="#ffffff"
                            >
                              {room.roomNumber}
                            </text>
                          </g>
                        );
                      })}

                      {/* Distinct Start & End Route Markers */}
                      {startStep && startStep.floorId === activeFloor.floorId && (
                        <g>
                          <circle
                            cx={startStep.x}
                            cy={startStep.y}
                            r="20"
                            fill="#059669"
                            stroke="#ffffff"
                            strokeWidth="4"
                          />
                          <text
                            x={startStep.x}
                            y={startStep.y + 6}
                            textAnchor="middle"
                            fontSize="15"
                            fontWeight="800"
                            fill="#ffffff"
                          >
                            A
                          </text>
                        </g>
                      )}
                      {endStep && endStep.floorId === activeFloor.floorId && (
                        <g>
                          <circle
                            cx={endStep.x}
                            cy={endStep.y}
                            r="22"
                            fill="#dc2626"
                            stroke="#ffffff"
                            strokeWidth="4"
                          />
                          <text
                            x={endStep.x}
                            y={endStep.y + 6}
                            textAnchor="middle"
                            fontSize="15"
                            fontWeight="800"
                            fill="#ffffff"
                          >
                            B
                          </text>
                        </g>
                      )}
                    </svg>
                  </div>
                </div>
              </div>

              {/* Legend */}
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1 border-t border-slate-200 bg-slate-50 px-3 py-2 text-[11px] text-slate-600">
                <span className="inline-flex items-center gap-1">
                  <span className="h-2.5 w-2.5 rounded-full bg-emerald-600" /> Start (A)
                </span>
                <span className="inline-flex items-center gap-1">
                  <span className="h-2.5 w-2.5 rounded-full bg-red-600" /> Destination (B)
                </span>
                <span className="inline-flex items-center gap-1">
                  <span className="h-2 w-4 rounded-sm bg-blue-700" /> Corridor route
                </span>
                <span className="inline-flex items-center gap-1">
                  <span className="inline-flex h-4 w-4 items-center justify-center rounded bg-amber-500 text-[9px] font-bold text-white">
                    S
                  </span>{" "}
                  Verified staircase
                </span>
                <span className="ml-auto text-slate-400">
                  Routes follow doorways &amp; corridors only (no wall shortcuts)
                </span>
              </div>
            </div>

            {/* Right Sidebar: Route Planner + Selected Room Card */}
            <div className="space-y-4">
              <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
                <div className="mb-3 flex items-center gap-2">
                  <Navigation className="h-4 w-4 text-teal-700" />
                  <h2 className="text-sm font-bold text-[#0f274a]">Indoor Walking Directions</h2>
                </div>
                <div className="space-y-2.5">
                  <div>
                    <label className="mb-1 block text-[11px] font-semibold text-slate-600">
                      Start Location
                    </label>
                    <select
                      value={fromNodeId}
                      onChange={(e) => setFromNodeId(e.target.value)}
                      className="w-full max-w-full rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-2 text-xs text-slate-900 focus:border-teal-600 focus:outline-none"
                    >
                      {routedNodeOptions.map((n) => (
                        <option key={n.id} value={n.id}>
                          [{n.floorName}] {n.label}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="mb-1 block text-[11px] font-semibold text-slate-600">
                      Destination
                    </label>
                    <select
                      value={toNodeId}
                      onChange={(e) => setToNodeId(e.target.value)}
                      className="w-full max-w-full rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-2 text-xs text-slate-900 focus:border-teal-600 focus:outline-none"
                    >
                      <option value="">Choose room / lab / office...</option>
                      {routedNodeOptions.map((n) => (
                        <option key={n.id} value={n.id}>
                          [{n.floorName}] {n.label}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="grid grid-cols-[1fr_auto_auto] gap-1.5 pt-1">
                    <button
                      type="button"
                      onClick={() => runRoute(fromNodeId, toNodeId, true)}
                      className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#0f274a] px-3 py-2 text-xs font-semibold text-white transition hover:bg-[#193b6b]"
                    >
                      <Footprints className="h-3.5 w-3.5" /> Find Walking Route
                    </button>
                    <button
                      type="button"
                      onClick={swapLocations}
                      title="Swap locations"
                      className="inline-flex items-center justify-center rounded-xl border border-slate-200 bg-white px-2.5 py-2 text-slate-700 hover:bg-slate-50"
                      aria-label="Swap locations"
                    >
                      <ArrowLeftRight className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={clearRoute}
                      title="Clear route"
                      className="inline-flex items-center justify-center rounded-xl border border-slate-200 bg-white px-2.5 py-2 text-slate-700 hover:bg-slate-50"
                      aria-label="Clear route"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>

                {/* Route Result */}
                {routeResult && !routeResult.reachable && (
                  <div className="mt-3 rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900">
                    <p className="font-semibold">{UNVERIFIED_ROUTE_MESSAGE}</p>
                    <p className="mt-1 text-[11px] text-amber-800">
                      We never draw guessed paths through walls or unverified areas.
                    </p>
                  </div>
                )}

                {routeResult && routeResult.reachable && (
                  <div className="mt-3 space-y-2.5">
                    <div className="flex items-center justify-between rounded-xl bg-blue-50 px-3 py-2 text-xs">
                      <span className="font-bold text-[#0f274a]">
                        {routeResult.steps.length} corridor step(s)
                      </span>
                      <span className="font-semibold text-blue-700">
                        {routeResult.floorTransitions === 0
                          ? "Same floor"
                          : `${routeResult.floorTransitions} stair transition(s)`}
                      </span>
                    </div>

                    {/* Multi-floor quick-switch chips */}
                    {routeResult.floorSegments && routeResult.floorSegments.length > 1 && (
                      <div className="flex flex-wrap gap-1">
                        {routeResult.floorSegments.map((seg, i) => (
                          <button
                            key={`${seg.floorId}-${i}`}
                            type="button"
                            onClick={() => {setSelectedFloorId(seg.floorId);resetMapView();}}
                            className={`rounded-md px-2 py-1 text-[10px] font-semibold transition ${
                              activeFloor.floorId === seg.floorId
                                ? "bg-blue-700 text-white"
                                : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                            }`}
                          >
                            {i + 1}. {seg.floorName}
                          </button>
                        ))}
                      </div>
                    )}

                    <ol className="max-h-72 space-y-1.5 overflow-y-auto pr-1">
                      {routeResult.steps.map((step, i) => (
                        <li key={`${step.nodeId}-${i}`}>
                          <button
                            type="button"
                            onClick={() => setSelectedFloorId(step.floorId)}
                            className={`flex w-full items-start gap-2 rounded-lg border px-2.5 py-2 text-left text-[11px] transition ${
                              step.floorChange
                                ? "border-amber-300 bg-amber-50 text-amber-950"
                                : activeFloor.floorId === step.floorId
                                ? "border-blue-100 bg-white text-slate-800 hover:border-blue-300"
                                : "border-slate-100 bg-slate-50 text-slate-600 hover:bg-white"
                            }`}
                          >
                            <span
                              className={`mt-0.5 inline-flex h-4 w-4 shrink-0 items-center justify-center rounded-full text-[9px] font-bold text-white ${
                                i === 0
                                  ? "bg-emerald-600"
                                  : i === routeResult.steps.length - 1
                                  ? "bg-red-600"
                                  : step.floorChange
                                  ? "bg-amber-500"
                                  : "bg-blue-700"
                              }`}
                            >
                              {i + 1}
                            </span>
                            <span>
                              <span className="font-semibold text-[#0f274a]">
                                [{step.floorName}]
                              </span>{" "}
                              {step.instruction}
                            </span>
                          </button>
                        </li>
                      ))}
                    </ol>
                  </div>
                )}
              </div>

              {/* Selected Room Detail Card */}
              {selectedRoom && (
                <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
                  {selectedRoom.photoUrl && !missingImages.has(selectedRoom.photoUrl) ? (
                    <img
                      src={selectedRoom.photoUrl}
                      alt={selectedRoom.name}
                      onError={() => markImageMissing(selectedRoom.photoUrl)}
                      className="mb-3 h-36 w-full rounded-xl object-cover"
                    />
                  ) : selectedRoom.photoUrl ? (
                    <div className="mb-3 flex h-24 w-full items-center justify-center rounded-xl border border-dashed border-slate-300 bg-slate-50 px-3 text-center text-[11px] text-slate-500">
                      Campus photo excluded from Git pending publication approval
                    </div>
                  ) : null}
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <span className="rounded-md bg-teal-50 px-2 py-0.5 text-[10px] font-bold text-teal-800">
                        Room {selectedRoom.roomNumber}
                      </span>
                      <h3 className="mt-1 text-sm font-bold text-[#0f274a]">
                        {selectedRoom.name}
                      </h3>
                      <p className="text-xs text-slate-500">
                        {selectedRoom.buildingName} · {selectedRoom.floorName}
                      </p>
                    </div>
                  </div>
                  {selectedRoom.conflictId && conflictMap.get(selectedRoom.conflictId) && (
                    <div className="mt-2.5 flex items-start gap-1.5 rounded-lg border border-amber-200 bg-amber-50 p-2 text-[11px] text-amber-900">
                      <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                      <span>{conflictMap.get(selectedRoom.conflictId).title}</span>
                    </div>
                  )}
                  {selectedRoom.description && (
                    <p className="mt-2 text-xs text-slate-600">{selectedRoom.description}</p>
                  )}
                  {selectedRoom.boardLabel && (
                    <p className="mt-1.5 flex items-center gap-1 text-[11px] text-slate-500">
                      <Info className="h-3 w-3" /> Board note: {selectedRoom.boardLabel}
                    </p>
                  )}
                  <button
                    type="button"
                    onClick={() =>
                      setCorrectionTarget({
                        targetType: "ROOM",
                        targetId: selectedRoom.id,
                        targetLabel: `${selectedRoom.roomNumber} — ${selectedRoom.name}`,
                      })
                    }
                    className="mt-3 w-full rounded-xl border border-slate-200 py-1.5 text-[11px] font-semibold text-slate-600 hover:bg-slate-50"
                  >
                    Report Incorrect Information
                  </button>
                </div>
              )}
            </div>
          </div>
        )}

        {/* ======================= OUTDOOR MASTER PLAN MODE ======================= */}
        {viewMode === "MASTER" && (
          <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_340px]">
            <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 bg-slate-50 px-4 py-2.5">
                <span className="text-xs font-bold text-[#0f274a]">
                  Sahyadri Campus Master Plan (Pedestrian Walkways)
                </span>
                <span className="text-[11px] text-slate-500">
                  Routes follow paved campus roads — no shortcuts over buildings/lawns
                </span>
              </div>
              <div className="relative bg-slate-100 p-3">
                <div className="relative w-full">
                  {missingImages.has(OUTDOOR_MASTER_PLAN.mapImageUrl) ? (
                    <div
                      className="flex w-full flex-col items-center justify-center rounded-xl border-2 border-dashed border-slate-300 bg-[linear-gradient(to_right,#e2e8f0_1px,transparent_1px),linear-gradient(to_bottom,#e2e8f0_1px,transparent_1px)] bg-[size:32px_32px] bg-slate-50 shadow"
                      style={{
                        aspectRatio: `${OUTDOOR_MASTER_PLAN.width} / ${OUTDOOR_MASTER_PLAN.height}`,
                      }}
                    >
                      <div className="mx-4 rounded-xl border border-amber-200 bg-white/95 px-4 py-3 text-center shadow-sm">
                        <p className="text-xs font-bold text-[#0f274a]">
                          Schematic Mode — Campus Master Plan
                        </p>
                        <p className="mt-1 max-w-xs text-[11px] text-slate-600">
                          Master plan image is excluded from Git for institutional privacy.
                          Outdoor walkway routing remains active.
                        </p>
                      </div>
                    </div>
                  ) : (
                    <img
                      src={OUTDOOR_MASTER_PLAN.mapImageUrl}
                      alt="Sahyadri Campus Master Plan"
                      onError={() => markImageMissing(OUTDOOR_MASTER_PLAN.mapImageUrl)}
                      className="block h-auto w-full rounded-xl shadow"
                    />
                  )}
                  <svg
                    viewBox={`0 0 ${OUTDOOR_MASTER_PLAN.width} ${OUTDOOR_MASTER_PLAN.height}`}
                    className="absolute inset-0 h-full w-full"
                  >
                    {/* Base pedestrian network */}
                    {OUTDOOR_MASTER_PLAN.edges.map(([aId, bId, , wps = []], i) => {
                      const a = OUTDOOR_MASTER_PLAN.nodes.find((n) => n.id === aId);
                      const b = OUTDOOR_MASTER_PLAN.nodes.find((n) => n.id === bId);
                      if (!a || !b) return null;
                      const pts = [{ x: a.x, y: a.y }, ...wps, { x: b.x, y: b.y }]
                        .map((p) => `${p.x},${p.y}`)
                        .join(" ");
                      return (
                        <polyline
                          key={i}
                          points={pts}
                          fill="none"
                          stroke="rgba(15,39,74,0.35)"
                          strokeWidth="6"
                          strokeDasharray="10 8"
                        />
                      );
                    })}
                    {/* Active Outdoor Route */}
                    {outdoorPolylines.length > 1 && (
                      <>
                        <polyline
                          points={outdoorPolylines.map((p) => `${p.x},${p.y}`).join(" ")}
                          fill="none"
                          stroke="#ffffff"
                          strokeWidth="16"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                        <polyline
                          points={outdoorPolylines.map((p) => `${p.x},${p.y}`).join(" ")}
                          fill="none"
                          stroke="#1d4ed8"
                          strokeWidth="9"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      </>
                    )}
                    {OUTDOOR_MASTER_PLAN.nodes.map((node) => {
                      const isStart = outRoute?.reachable && outRoute.steps[0]?.id === node.id;
                      const isEnd =
                        outRoute?.reachable &&
                        outRoute.steps[outRoute.steps.length - 1]?.id === node.id;
                      return (
                        <g
                          key={node.id}
                          className="cursor-pointer"
                          onClick={() => {
                            setOutToId(node.id);
                            setOutRoute(computeOutdoorRoute(OUTDOOR_MASTER_PLAN, outFromId, node.id));
                          }}
                        >
                          <circle
                            cx={node.x}
                            cy={node.y}
                            r={isStart || isEnd ? 16 : 10}
                            fill={isStart ? "#059669" : isEnd ? "#dc2626" : "#0f274a"}
                            stroke="#ffffff"
                            strokeWidth="3"
                          />
                        </g>
                      );
                    })}
                  </svg>
                </div>
              </div>
            </div>

            <div className="space-y-4">
              <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
                <h2 className="mb-3 text-sm font-bold text-[#0f274a]">
                  Outdoor Walkway Route Planner
                </h2>
                <div className="space-y-2">
                  <select
                    value={outFromId}
                    onChange={(e) => setOutFromId(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-2 text-xs"
                  >
                    {OUTDOOR_MASTER_PLAN.nodes.map((n) => (
                      <option key={n.id} value={n.id}>
                        {n.label}
                      </option>
                    ))}
                  </select>
                  <select
                    value={outToId}
                    onChange={(e) => setOutToId(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-2 text-xs"
                  >
                    {OUTDOOR_MASTER_PLAN.nodes.map((n) => (
                      <option key={n.id} value={n.id}>
                        {n.label}
                      </option>
                    ))}
                  </select>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        setOutRoute(computeOutdoorRoute(OUTDOOR_MASTER_PLAN, outFromId, outToId))
                      }
                      className="flex-1 rounded-xl bg-[#0f274a] py-2 text-xs font-semibold text-white hover:bg-[#193b6b]"
                    >
                      Find Walkway Route
                    </button>
                    <button
                      type="button"
                      onClick={() => setOutRoute(null)}
                      className="rounded-xl border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-600"
                    >
                      Clear
                    </button>
                  </div>
                </div>
                {outRoute?.reachable && (
                  <ol className="mt-3 max-h-60 space-y-1.5 overflow-y-auto">
                    {outRoute.steps.map((s, idx) => (
                      <li
                        key={s.id}
                        className="rounded-lg bg-slate-50 px-2.5 py-1.5 text-[11px] text-slate-700"
                      >
                        <strong className="text-[#0f274a]">{idx + 1}.</strong> {s.instruction}
                      </li>
                    ))}
                  </ol>
                )}
              </div>

              <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
                <h2 className="mb-2 text-sm font-bold text-[#0f274a]">
                  Campus Buildings ({catalog?.buildings.length ?? 0})
                </h2>
                <div className="max-h-72 space-y-1.5 overflow-y-auto pr-1">
                  {(catalog?.buildings ?? []).map((b) => (
                    <button
                      key={b.id}
                      type="button"
                      onClick={() => setSelectedBuilding(b)}
                      className={`flex w-full items-center gap-2 rounded-lg border px-2.5 py-1.5 text-left text-xs transition ${
                        selectedBuilding?.id === b.id
                          ? "border-teal-500 bg-teal-50"
                          : "border-slate-100 hover:bg-slate-50"
                      }`}
                    >
                      <Building2 className="h-3.5 w-3.5 shrink-0 text-[#0f274a]" />
                      <span className="truncate font-semibold text-[#0f274a]">{b.name}</span>
                    </button>
                  ))}
                </div>
                {selectedBuilding && (
                  <div className="mt-3 rounded-xl border border-slate-200 bg-slate-50 p-3 text-xs">
                    {selectedBuilding.photoUrl && !missingImages.has(selectedBuilding.photoUrl) ? (
                      <img
                        src={selectedBuilding.photoUrl}
                        alt={selectedBuilding.name}
                        onError={() => markImageMissing(selectedBuilding.photoUrl)}
                        className="mb-2 h-28 w-full rounded-lg object-cover"
                      />
                    ) : selectedBuilding.photoUrl ? (
                      <div className="mb-2 flex h-20 w-full items-center justify-center rounded-lg border border-dashed border-slate-300 bg-white px-2 text-center text-[11px] text-slate-500">
                        Building photo excluded from Git (demo fallback)
                      </div>
                    ) : null}
                    <p className="font-bold text-[#0f274a]">{selectedBuilding.name}</p>
                    <p className="mt-1 text-slate-600">{selectedBuilding.description}</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* ======================= LABORATORY FINDER MODE ======================= */}
        {viewMode === "LABS" && (
          <div className="space-y-4">
            <div className="grid gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:grid-cols-4">
              <select
                value={labDeptFilter}
                onChange={(e) => setLabDeptFilter(e.target.value)}
                className="w-full max-w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-medium text-slate-900"
              >
                <option value="ALL">All Departments ({labDepts.length})</option>
                {labDepts.map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>
              <select
                value={labFloorFilter}
                onChange={(e) => setLabFloorFilter(e.target.value)}
                className="w-full max-w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-medium text-slate-900"
              >
                <option value="ALL">All Floors</option>
                {[0, 1, 2, 3, 4, 5].map((lv) => (
                  <option key={lv} value={String(lv)}>
                    {lv === 0 ? "Ground Floor" : `Floor ${lv}`}
                  </option>
                ))}
              </select>
              <select
                value={labBuildingFilter}
                onChange={(e) => setLabBuildingFilter(e.target.value)}
                className="w-full max-w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-medium text-slate-900"
              >
                <option value="ALL">All Buildings</option>
                {labBuildings.map((b) => (
                  <option key={b} value={b}>
                    {b}
                  </option>
                ))}
              </select>
              <button
                type="button"
                onClick={() => {
                  setLabDeptFilter("ALL");
                  setLabFloorFilter("ALL");
                  setLabBuildingFilter("ALL");
                  setQ("");
                }}
                className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
              >
                <X className="h-3.5 w-3.5" /> Clear Filters
              </button>
            </div>

            {loading ? (
              <p className="py-12 text-center text-sm text-slate-500">Loading laboratories...</p>
            ) : filteredLabs.length === 0 ? (
              <p className="rounded-2xl border border-slate-200 bg-white py-12 text-center text-sm text-slate-500">
                No laboratories match the selected filters.
              </p>
            ) : (
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {filteredLabs.map((lab) => {
                  const hasConflict = Boolean(lab.conflictId);
                  return (
                    <div
                      key={lab.id}
                      className="flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:border-teal-300"
                    >
                      {lab.photoUrl && !missingImages.has(lab.photoUrl) ? (
                        <img
                          src={lab.photoUrl}
                          alt={lab.name}
                          onError={() => markImageMissing(lab.photoUrl)}
                          className="h-36 w-full object-cover"
                        />
                      ) : lab.photoUrl ? (
                        <div className="flex h-24 w-full items-center justify-center border-b border-dashed border-slate-200 bg-slate-50 px-3 text-center text-[11px] text-slate-500">
                          Lab photo excluded from Git (demo fallback)
                        </div>
                      ) : null}
                      <div className="flex flex-1 flex-col p-4">
                        <div className="flex items-start justify-between gap-2">
                          <span className="rounded-md bg-teal-50 px-2 py-0.5 text-[10px] font-bold text-teal-800">
                            {lab.departmentCode} · {lab.roomNumber}
                          </span>
                          {hasConflict && (
                            <span className="inline-flex items-center gap-1 rounded-md bg-amber-50 px-1.5 py-0.5 text-[10px] font-bold text-amber-800">
                              <AlertTriangle className="h-3 w-3" /> Conflict
                            </span>
                          )}
                        </div>
                        <h3 className="mt-2 text-sm font-bold text-[#0f274a]">{lab.name}</h3>
                        <p className="mt-1 text-xs text-slate-500">
                          {lab.buildingName} · {lab.floorName}
                        </p>
                        {lab.subjects?.length > 0 && (
                          <div className="mt-2 flex flex-wrap gap-1">
                            {lab.subjects.slice(0, 3).map((sub) => (
                              <span
                                key={sub}
                                className="rounded bg-slate-100 px-1.5 py-0.5 text-[10px] text-slate-600"
                              >
                                {sub}
                              </span>
                            ))}
                          </div>
                        )}
                        <div className="mt-auto flex flex-wrap gap-1.5 pt-4">
                          <button
                            type="button"
                            onClick={() => focusLab(lab, false)}
                            className="inline-flex flex-1 items-center justify-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-[11px] font-semibold text-[#0f274a] hover:bg-slate-50"
                          >
                            <MapPin className="h-3 w-3" /> View on Map
                          </button>
                          <button
                            type="button"
                            onClick={() => focusLab(lab, true)}
                            className="inline-flex flex-1 items-center justify-center gap-1 rounded-lg bg-[#0f274a] px-2.5 py-1.5 text-[11px] font-semibold text-white hover:bg-[#193b6b]"
                          >
                            <Footprints className="h-3 w-3" /> Get Directions
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              setCorrectionTarget({
                                targetType: "ROOM",
                                targetId: lab.roomId,
                                targetLabel: `${lab.roomNumber} — ${lab.name}`,
                              })
                            }
                            className="w-full rounded-lg py-1 text-[10px] font-semibold text-slate-500 hover:bg-slate-50 hover:text-slate-700"
                          >
                            Report Incorrect Information
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </div>

      {correctionTarget && (
        <CorrectionModal
          isOpen={Boolean(correctionTarget)}
          onClose={() => setCorrectionTarget(null)}
          targetType={correctionTarget.targetType}
          targetId={correctionTarget.targetId}
          targetLabel={correctionTarget.targetLabel}
          reporterUid={uid}
          reporterName={activeName}
        />
      )}
    </AppShell>
  );
}
