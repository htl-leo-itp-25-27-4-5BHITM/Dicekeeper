package character;

import io.quarkus.hibernate.orm.panache.PanacheEntity;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Table;

@Entity
@Table(name = "character")
public class Character extends PanacheEntity {
    public String name;
    public Long classId;
    public Long backgroundId;
    public int level;
    public boolean isCreated;

    @Column(columnDefinition = "text")
    public String info;

    public String race;
    public String alignment;
}
