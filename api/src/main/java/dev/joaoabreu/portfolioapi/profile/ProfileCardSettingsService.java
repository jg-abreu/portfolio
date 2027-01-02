package dev.joaoabreu.portfolioapi.profile;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.ObjectMapper;

/**
 * Reads the card's settings. They were last published from the admin screens, which no longer
 * exist, so the stored row is read-only now; without one, or with one that cannot be read, the
 * card uses the defaults.
 */
@Service
@Transactional(readOnly = true)
public class ProfileCardSettingsService {
    private final ProfileCardStateRepository repository;
    private final ObjectMapper json;

    public ProfileCardSettingsService(ProfileCardStateRepository repository, ObjectMapper json) {
        this.repository = repository;
        this.json = json;
    }

    public ProfileCardSettings published() {
        try {
            return repository.findById(ProfileCardState.ID).map(state -> parse(state.getPublished()))
                    .orElse(ProfileCardSettings.DEFAULTS);
        } catch (RuntimeException exception) {
            return ProfileCardSettings.DEFAULTS;
        }
    }

    private ProfileCardSettings parse(String stored) {
        if (stored == null) return ProfileCardSettings.DEFAULTS;
        try {
            JsonNode tree = json.readTree(stored);
            if (tree.path("blocks").path(0).isString())
                return json.treeToValue(tree, ProfileCardSettings.Legacy.class).convert().validated();
            return json.treeToValue(tree, ProfileCardSettings.class).validated();
        } catch (RuntimeException exception) {
            return ProfileCardSettings.DEFAULTS;
        }
    }
}
