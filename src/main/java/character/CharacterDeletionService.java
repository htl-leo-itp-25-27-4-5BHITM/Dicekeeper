package character;

import character.ability.CharacterAbility;
import character.skill.CharacterSkill;
import jakarta.enterprise.context.ApplicationScoped;

@ApplicationScoped
public class CharacterDeletionService {

    public void deleteCharacter(Character character) {
        CharacterAbility.delete("character", character);
        CharacterSkill.delete("characterId", character.id);
        character.delete();
    }
}
