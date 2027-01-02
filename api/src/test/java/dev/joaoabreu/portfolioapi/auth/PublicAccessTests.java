package dev.joaoabreu.portfolioapi.auth;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.webmvc.test.autoconfigure.WebMvcTest;
import org.springframework.context.annotation.Import;
import org.springframework.test.web.servlet.MockMvc;

import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.csrf;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@WebMvcTest(CsrfController.class)
@Import(SecurityConfiguration.class)
class PublicAccessTests {
    @Autowired MockMvc mvc;

    @Test
    void csrfEndpointProvidesTokenWithoutAuthentication() throws Exception {
        mvc.perform(get("/api/auth/csrf"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.headerName").value("X-CSRF-TOKEN"))
                .andExpect(jsonPath("$.token").isNotEmpty())
                .andExpect(header().string("Cache-Control", "no-cache, no-store, max-age=0, must-revalidate"));
    }

    @Test
    void thereIsNoWayToSignIn() throws Exception {
        for (String path : new String[] {"/admin", "/login", "/oauth2/authorization/github",
                "/login/oauth2/code/github", "/api/admin/session"})
            mvc.perform(get(path)).andExpect(status().isUnauthorized());
        mvc.perform(post("/api/auth/login").with(csrf()).param("username", "admin").param("password", "anything"))
                .andExpect(status().isUnauthorized());
        mvc.perform(post("/login").with(csrf()).param("username", "user").param("password", "anything"))
                .andExpect(status().isUnauthorized());
        mvc.perform(post("/api/auth/logout").with(csrf())).andExpect(status().isUnauthorized());
    }

    @Test
    void routesThatAreNotListedAreDenied() throws Exception {
        for (String path : new String[] {"/api/unlisted", "/api/projects", "/api/recommendations", "/api/link-page",
                "/api/admin/messages", "/api/admin/profile-card"})
            mvc.perform(get(path)).andExpect(status().isUnauthorized());
        mvc.perform(post("/api/admin/publication").with(csrf())).andExpect(status().isUnauthorized());
    }

    @Test
    void writesWithoutTheCsrfTokenAreRejected() throws Exception {
        for (String path : new String[] {"/api/contact", "/api/visits", "/api/unlisted"})
            mvc.perform(post(path)).andExpect(status().isForbidden());
    }
}
