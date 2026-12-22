package campaign;

import io.quarkus.narayana.jta.QuarkusTransaction;
import jakarta.enterprise.context.ApplicationScoped;
import org.jboss.logging.Logger;

import java.util.ArrayList;
import java.util.List;

/**
 * Saves the map markers of a campaign to the database and loads them back, so they survive
 * restarts and deploys. Every change replaces the campaign's rows; campaigns have few markers.
 */
@ApplicationScoped
public class MapMarkerStore {

    private static final Logger LOG = Logger.getLogger(MapMarkerStore.class);

    public List<GameState.MapMarker> load(Long campaignId) {
        return QuarkusTransaction.requiringNew().call(() -> {
            List<GameState.MapMarker> markers = new ArrayList<>();
            for (MapMarkerRecord r : MapMarkerRecord.<MapMarkerRecord>list("campaignId", campaignId)) {
                GameState.MapMarker m = new GameState.MapMarker(r.markerId, r.type, r.label, r.x, r.y,
                        r.groupId, r.playerIds, r.icon);
                m.mapPath = r.mapPath;
                markers.add(m);
            }
            return markers;
        });
    }

    public void save(Long campaignId, List<GameState.MapMarker> markers) {
        try {
            QuarkusTransaction.requiringNew().run(() -> {
                MapMarkerRecord.delete("campaignId", campaignId);
                for (GameState.MapMarker m : markers) {
                    if (m.mapPath == null || m.mapPath.isBlank()) {
                        continue;
                    }
                    MapMarkerRecord r = new MapMarkerRecord();
                    r.campaignId = campaignId;
                    r.markerId = m.id;
                    r.mapPath = m.mapPath;
                    r.type = m.type;
                    r.label = clip(m.label, 200);
                    r.x = m.x;
                    r.y = m.y;
                    r.groupId = m.groupId;
                    r.playerIds = clip(m.playerIds, 500);
                    r.icon = clip(m.icon, 32);
                    r.persist();
                }
            });
        } catch (RuntimeException e) {
            // The live state stays correct; only the saved copy is behind until the next change.
            LOG.warnf(e, "Could not save map markers of campaign %d", campaignId);
        }
    }

    private static String clip(String value, int max) {
        return value == null || value.length() <= max ? value : value.substring(0, max);
    }
}
