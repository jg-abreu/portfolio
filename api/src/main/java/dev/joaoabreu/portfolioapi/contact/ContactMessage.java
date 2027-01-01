package dev.joaoabreu.portfolioapi.contact;

import java.time.Instant;

/** A message a visitor sent through the contact form, as the notifier needs it. */
public record ContactMessage(long id, String name, String email, String message, Instant createdAt) {}
