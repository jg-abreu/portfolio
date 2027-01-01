package dev.joaoabreu.portfolioapi;

import dev.joaoabreu.portfolioapi.profile.ProfileCardSettings;
import dev.joaoabreu.portfolioapi.profile.ProfileCardSettingsService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.context.annotation.Import;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;
import org.springframework.web.context.WebApplicationContext;
import tools.jackson.databind.ObjectMapper;
import tools.jackson.databind.node.ObjectNode;

import static org.junit.jupiter.api.Assertions.*;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.csrf;
import static org.springframework.security.test.web.servlet.setup.SecurityMockMvcConfigurers.springSecurity;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@Import(TestcontainersConfiguration.class)
@SpringBootTest(properties = {"portfolio.profile-card.enabled=true", "portfolio.profile-card.github-token="})
class ProfileCardSettingsTests {
    @Autowired WebApplicationContext context;
    @Autowired ObjectMapper json;
    @Autowired JdbcTemplate jdbc;
    @Autowired ProfileCardSettingsService settings;

    @BeforeEach
    void reset() {
        jdbc.update("UPDATE profile_card_settings SET draft = NULL, published = NULL, published_at = NULL, version = 0");
    }

    @Test
    void withNothingPublishedTheCardUsesTheDefaults() {
        assertEquals(ProfileCardSettings.DEFAULTS, settings.published());
        assertEquals(ProfileCardSettings.Theme.DARK, settings.published().theme());
    }

    @Test
    void settingsPublishedBeforeTheAdminWasRemovedAreStillRead() {
        ObjectNode stored = json.valueToTree(ProfileCardSettings.DEFAULTS);
        stored.put("theme", "LIGHT");
        stored.put("accent", "GREEN");
        jdbc.update("UPDATE profile_card_settings SET published = ?", stored.toString());
        assertEquals(ProfileCardSettings.Theme.LIGHT, settings.published().theme());
        assertEquals(ProfileCardSettings.Accent.GREEN, settings.published().accent());
        assertEquals(ProfileCardSettings.DEFAULTS.blocks(), settings.published().blocks());
    }

    @Test
    void storedSettingsFromTheFixedFieldEditorAreReadAsBlocks() {
        jdbc.update("UPDATE profile_card_settings SET published = ?",
                "{\"theme\":\"LIGHT\",\"accent\":\"GREEN\",\"name\":\"João Abreu\",\"role\":\"Back-end Developer\","
                        + "\"monogram\":\"JA\",\"headline\":\"Synthetic headline\",\"blocks\":[\"FOCUS\",\"STACK\"],"
                        + "\"stack\":[\"Java\"],\"educationTitle\":\"E\",\"educationDetail\":\"D\",\"projectTitle\":\"P\","
                        + "\"projectStack\":\"S\",\"projectNote\":\"N\",\"focus\":\"Legacy focus\",\"opportunity\":\"O\"}");
        ProfileCardSettings published = settings.published();
        assertEquals(ProfileCardSettings.Theme.LIGHT, published.theme());
        var focus = published.blocks().stream().filter(block -> block.id().equals("focus")).findFirst().orElseThrow();
        assertEquals("Legacy focus", focus.lines().get(0).text());
        assertEquals("stack", published.blocks().get(1).id());
    }

    @Test
    void settingsThatCannotBeReadFallBackToTheDefaults() {
        jdbc.update("UPDATE profile_card_settings SET published = ?", "not json");
        assertEquals(ProfileCardSettings.DEFAULTS, settings.published());
        jdbc.update("UPDATE profile_card_settings SET published = ?", "{\"theme\":\"PINK\"}");
        assertEquals(ProfileCardSettings.DEFAULTS, settings.published());
    }

    @Test
    void theSettingsCanNoLongerBeReadOrChangedOverHttp() throws Exception {
        var mvc = MockMvcBuilders.webAppContextSetup(context).apply(springSecurity()).build();
        String base = "/api/admin/profile-card";
        mvc.perform(get(base)).andExpect(status().isUnauthorized());
        mvc.perform(get(base + "/preview.svg").param("settings", "e30")).andExpect(status().isUnauthorized());
        mvc.perform(put(base + "/draft").with(csrf()).contentType("application/json").content("{\"version\":0}"))
                .andExpect(status().isUnauthorized());
        mvc.perform(post(base + "/publish").with(csrf()).contentType("application/json").content("{\"version\":0}"))
                .andExpect(status().isUnauthorized());
        mvc.perform(post(base + "/publish").contentType("application/json").content("{\"version\":0}"))
                .andExpect(status().isForbidden());
    }
}
