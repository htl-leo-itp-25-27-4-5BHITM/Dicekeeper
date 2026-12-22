package campaign;

import io.quarkus.hibernate.orm.panache.PanacheEntity;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Index;
import jakarta.persistence.Table;

/** A point on one campaign map, stored so it survives restarts. The live copy is in {@link GameState}. */
@Entity
@Table(name = "map_marker", indexes = @Index(name = "idx_map_marker_campaign", columnList = "campaign_id"))
public class MapMarkerRecord extends PanacheEntity {

    @Column(name = "campaign_id", nullable = false)
    public Long campaignId;

    /** The marker's id within the campaign, e.g. "m12". */
    @Column(name = "marker_id", nullable = false, length = 32)
    public String markerId;

    /** The map the marker belongs to, e.g. /uploads/maps/campaign-1-uuid.png. */
    @Column(name = "map_path", nullable = false, length = 300)
    public String mapPath;

    @Column(name = "type", length = 32)
    public String type;

    @Column(name = "label", length = 200)
    public String label;

    @Column(name = "x", nullable = false)
    public double x;

    @Column(name = "y", nullable = false)
    public double y;

    @Column(name = "group_id", length = 32)
    public String groupId;

    @Column(name = "player_ids", length = 500)
    public String playerIds;

    @Column(name = "icon", length = 32)
    public String icon;
}
