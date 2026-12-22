package campaign;

import jakarta.enterprise.context.ApplicationScoped;
import jakarta.inject.Inject;
import java.util.*;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.atomic.AtomicLong;

/**
 * In-memory per-campaign game state for real-time synchronization.
 */
@ApplicationScoped
public class GameState {

    private final ConcurrentHashMap<Long, CampaignGameState> states = new ConcurrentHashMap<>();

    @Inject
    MapMarkerStore markerStore;

    /** The live state of a campaign; its map markers are loaded from the database the first time. */
    public CampaignGameState getOrCreate(Long campaignId) {
        CampaignGameState state = states.computeIfAbsent(campaignId, id -> new CampaignGameState());
        if (!state.markersLoaded) {
            synchronized (state) {
                if (!state.markersLoaded) {
                    state.loadMarkers(markerStore.load(campaignId));
                    state.markersLoaded = true;
                }
            }
        }
        return state;
    }

    /** Saves the campaign's map markers; call after every marker change. */
    public void saveMarkers(Long campaignId, CampaignGameState state) {
        synchronized (state) {
            markerStore.save(campaignId, new ArrayList<>(state.mapMarkers.values()));
        }
    }

    public void remove(Long campaignId) {
        if (campaignId != null) {
            states.remove(campaignId);
        }
    }

    public static class MapUndoSnapshot {
        public final Map<String, MapMarker> markers;
        public final String fogExploration;

        public MapUndoSnapshot(Map<String, MapMarker> markers, String fogExploration) {
            this.markers = markers;
            this.fogExploration = fogExploration;
        }
    }

    public static class CampaignGameState {
        public volatile Long currentTurnPlayerId;
        public final ConcurrentHashMap<Long, Integer> playerHp = new ConcurrentHashMap<>();
        public final ConcurrentHashMap<Long, Integer> playerMaxHp = new ConcurrentHashMap<>();
        /** Tracks which players are active (not sitting out). True = active. */
        public final ConcurrentHashMap<Long, Boolean> playerActive = new ConcurrentHashMap<>();
        public volatile DiceRollInfo lastDiceRoll;

        /** Base64-encoded PNG of the 256×256 fog exploration memory canvas (nullable). */
        public volatile String fogExploration;

        // Map markers of all maps of the campaign: markerId -> MapMarker. Each marker belongs to one map.
        public final ConcurrentHashMap<String, MapMarker> mapMarkers = new ConcurrentHashMap<>();
        private final AtomicLong markerSeq = new AtomicLong(1);
        volatile boolean markersLoaded;

        void loadMarkers(List<MapMarker> markers) {
            for (MapMarker m : markers) {
                mapMarkers.put(m.id, m);
                try {
                    long n = Long.parseLong(m.id.substring(1));
                    markerSeq.accumulateAndGet(n + 1, Math::max);
                } catch (RuntimeException ignored) {
                    // ids not of the form m<number> do not affect the sequence
                }
            }
        }

        /** The markers of one map (the one shown is the campaign's selected map). */
        public List<MapMarker> markersOn(String mapPath) {
            List<MapMarker> result = new ArrayList<>();
            if (mapPath == null) {
                return result;
            }
            for (MapMarker m : mapMarkers.values()) {
                if (mapPath.equals(m.mapPath)) {
                    result.add(m);
                }
            }
            result.sort(Comparator.comparingLong(MapMarker::sequence));
            return result;
        }

        public List<Map<String, Object>> markerMapsOn(String mapPath) {
            List<Map<String, Object>> result = new ArrayList<>();
            for (MapMarker m : markersOn(mapPath)) {
                result.add(m.toMap());
            }
            return result;
        }

        /** Removes the markers of a deleted map. Returns true if any were removed. */
        public boolean removeMarkersOf(String mapPath) {
            return mapMarkers.values().removeIf(m -> mapPath != null && mapPath.equals(m.mapPath));
        }

        private static final int MAX_UNDO = 20;
        private final java.util.Deque<MapUndoSnapshot> undoStack = new java.util.ArrayDeque<>();

        /** Save a snapshot of current markers + fog before a map mutation. */
        public void pushUndo() {
            Map<String, MapMarker> snap = new HashMap<>();
            for (Map.Entry<String, MapMarker> e : mapMarkers.entrySet()) {
                MapMarker m = e.getValue();
                MapMarker copy = new MapMarker(m.id, m.type, m.label, m.x, m.y, m.groupId, m.playerIds, m.icon);
                copy.mapPath = m.mapPath;
                snap.put(e.getKey(), copy);
            }
            undoStack.push(new MapUndoSnapshot(snap, fogExploration));
            while (undoStack.size() > MAX_UNDO) {
                undoStack.removeLast();
            }
        }

        /** Pop and restore the last snapshot. Returns null if nothing to undo. */
        public MapUndoSnapshot popUndo() {
            MapUndoSnapshot snap = undoStack.poll();
            if (snap == null) return null;
            mapMarkers.clear();
            mapMarkers.putAll(snap.markers);
            fogExploration = snap.fogExploration;
            return snap;
        }

        public boolean hasUndo() {
            return !undoStack.isEmpty();
        }

        public String nextMarkerId() {
            return "m" + markerSeq.getAndIncrement();
        }

        public void setTurn(Long playerId) {
            this.currentTurnPlayerId = playerId;
        }

        public int updateHp(Long playerId, int delta) {
            Integer maxHp = playerMaxHp.getOrDefault(playerId, 999);
            return playerHp.merge(playerId, delta, (current, d) -> {
                int newHp = current + d;
                if (newHp < 0) newHp = 0;
                if (newHp > maxHp) newHp = maxHp;
                return newHp;
            });
        }

        public void setHp(Long playerId, int hp, int max) {
            playerHp.put(playerId, hp);
            playerMaxHp.put(playerId, max);
        }

        public void initializeHp(Long playerId, int hp, int max) {
            playerMaxHp.putIfAbsent(playerId, max);
            playerHp.putIfAbsent(playerId, hp);
        }

        public void recordDiceRoll(Long playerId, String playerName, String diceType, int result) {
            this.lastDiceRoll = new DiceRollInfo(playerId, playerName, diceType, result, System.currentTimeMillis());
        }

        /** Returns a snapshot for initial state load, with the markers of the shown map. */
        public Map<String, Object> snapshot(String shownMapPath) {
            var snap = new ConcurrentHashMap<String, Object>();
            snap.put("currentTurnPlayerId", currentTurnPlayerId != null ? currentTurnPlayerId : -1);
            snap.put("playerHp", new ConcurrentHashMap<>(playerHp));
            snap.put("playerMaxHp", new ConcurrentHashMap<>(playerMaxHp));
            snap.put("playerActive", new ConcurrentHashMap<>(playerActive));
            if (lastDiceRoll != null) {
                snap.put("lastDiceRoll", lastDiceRoll);
            }
            snap.put("mapMarkers", markersOn(shownMapPath));
            if (fogExploration != null) {
                snap.put("fogExploration", fogExploration);
            }
            return snap;
        }
    }

    public static class MapMarker {
        public String id;
        /** "player-group", "player", "structure", "quest", "checkpoint" */
        public String type;
        public String label;
        public double x; // 0.0–1.0 relative to map
        public double y; // 0.0–1.0 relative to map
        public String groupId; // null for non-grouped, group id for grouped markers
        /** Comma-separated player IDs (for player/player-group type) */
        public String playerIds;
        public String icon; // emoji or icon id
        /** The map this marker belongs to (a campaign map path). */
        public String mapPath;

        public MapMarker() {}

        long sequence() {
            try {
                return Long.parseLong(id.substring(1));
            } catch (RuntimeException e) {
                return Long.MAX_VALUE;
            }
        }

        public MapMarker(String id, String type, String label, double x, double y, String groupId, String playerIds, String icon) {
            this.id = id;
            this.type = type;
            this.label = label;
            this.x = x;
            this.y = y;
            this.groupId = groupId;
            this.playerIds = playerIds;
            this.icon = icon;
        }

        public Map<String, Object> toMap() {
            Map<String, Object> m = new HashMap<>();
            m.put("id", id);
            m.put("type", type);
            m.put("label", label != null ? label : "");
            m.put("x", x);
            m.put("y", y);
            m.put("groupId", groupId);
            m.put("playerIds", playerIds);
            m.put("icon", icon);
            m.put("mapPath", mapPath);
            return m;
        }
    }

    public static class DiceRollInfo {
        public Long playerId;
        public String playerName;
        public String diceType;
        public int result;
        public long timestamp;

        public DiceRollInfo() {}

        public DiceRollInfo(Long playerId, String playerName, String diceType, int result, long timestamp) {
            this.playerId = playerId;
            this.playerName = playerName;
            this.diceType = diceType;
            this.result = result;
            this.timestamp = timestamp;
        }
    }
}
