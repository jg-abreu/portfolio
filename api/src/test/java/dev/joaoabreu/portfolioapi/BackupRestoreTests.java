package dev.joaoabreu.portfolioapi;

import java.nio.file.Files;
import java.nio.file.Path;
import java.security.MessageDigest;
import java.sql.Connection;
import java.sql.DriverManager;
import java.util.HexFormat;
import org.flywaydb.core.Flyway;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.io.TempDir;
import org.testcontainers.postgresql.PostgreSQLContainer;
import org.testcontainers.utility.DockerImageName;
import org.testcontainers.utility.MountableFile;
import static org.junit.jupiter.api.Assertions.*;

class BackupRestoreTests {
    @TempDir Path temporary;

    @Test
    void customDumpRestoresIntoAnIndependentDatabase() throws Exception {
        try (var source = database("backup_source"); var target = database("backup_restored")) {
            source.start(); target.start();
            var migration = flyway(source);
            assertEquals(13, migration.migrate().migrationsExecuted);

            try (Connection connection = connect(source); var sql = connection.createStatement()) {
                sql.executeUpdate("INSERT INTO contact_messages(name,email,message,submission_key) VALUES ('Synthetic restore test','synthetic@example.invalid','Synthetic message before backup','22345678-1234-4234-8234-123456789abc')");
                sql.executeUpdate("UPDATE visit_counter SET total=17 WHERE id=1");
                sql.executeUpdate("UPDATE profile_card_settings SET published='{\"synthetic\":\"before backup\"}', version=3 WHERE id=1");
            }

            Path backup = Files.createDirectories(temporary.resolve("backup"));
            command(source, "pg_dump", "-U", source.getUsername(), "-d", source.getDatabaseName(),
                    "--format=custom", "--file=/tmp/synthetic-backup.dump");
            Path dump = backup.resolve("database.dump");
            source.copyFileFromContainer("/tmp/synthetic-backup.dump", dump.toString());
            String digest = sha256(Files.readAllBytes(dump));
            Files.writeString(backup.resolve("database.sha256"), digest);
            assertTrue(Files.size(dump) > 0);

            try (Connection connection = connect(source); var sql = connection.createStatement()) {
                sql.executeUpdate("UPDATE contact_messages SET message='Synthetic change after backup'");
                sql.executeUpdate("UPDATE visit_counter SET total=99 WHERE id=1");
                sql.executeUpdate("UPDATE profile_card_settings SET published=NULL, version=4 WHERE id=1");
            }

            assertEquals(Files.readString(backup.resolve("database.sha256")), sha256(Files.readAllBytes(dump)));
            target.copyFileToContainer(MountableFile.forHostPath(dump), "/tmp/synthetic-restore.dump");
            command(target, "pg_restore", "-U", target.getUsername(), "-d", target.getDatabaseName(),
                    "--no-owner", "--exit-on-error", "/tmp/synthetic-restore.dump");
            var restoredMigration = flyway(target);
            restoredMigration.validate();
            assertEquals(0, restoredMigration.migrate().migrationsExecuted);

            try (Connection connection = connect(target); var sql = connection.createStatement()) {
                try (var result = sql.executeQuery("SELECT name,email,message,status,attempts FROM contact_messages")) {
                    assertTrue(result.next());
                    assertEquals("Synthetic restore test", result.getString("name"));
                    assertEquals("synthetic@example.invalid", result.getString("email"));
                    assertEquals("Synthetic message before backup", result.getString("message"));
                    assertEquals("pending", result.getString("status")); assertEquals(0, result.getInt("attempts"));
                    assertFalse(result.next());
                }
                try (var result = sql.executeQuery("SELECT total FROM visit_counter WHERE id=1")) {
                    assertTrue(result.next()); assertEquals(17, result.getLong(1));
                }
                try (var result = sql.executeQuery("SELECT published, version FROM profile_card_settings WHERE id=1")) {
                    assertTrue(result.next()); assertEquals("{\"synthetic\":\"before backup\"}", result.getString(1));
                    assertEquals(3, result.getLong(2));
                }
                try (var result = sql.executeQuery("INSERT INTO contact_messages(name,email,message) VALUES ('Synthetic next identity','next@example.invalid','Synthetic message after restoration') RETURNING id")) {
                    assertTrue(result.next()); assertEquals(2, result.getLong(1));
                }
            }
        }
    }

    PostgreSQLContainer database(String name) {
        return new PostgreSQLContainer(DockerImageName.parse("postgres:18-alpine"))
                .withDatabaseName(name).withUsername("restore_test").withPassword("synthetic-test-only");
    }
    Flyway flyway(PostgreSQLContainer container) {
        return Flyway.configure().dataSource(container.getJdbcUrl(), container.getUsername(), container.getPassword())
                .locations("classpath:db/migration").load();
    }
    Connection connect(PostgreSQLContainer container) throws Exception {
        return DriverManager.getConnection(container.getJdbcUrl(), container.getUsername(), container.getPassword());
    }
    void command(PostgreSQLContainer container, String... args) throws Exception {
        var result = container.execInContainer(args);
        assertEquals(0, result.getExitCode(), result.getStderr());
    }
    String sha256(byte[] value) throws Exception {
        return HexFormat.of().formatHex(MessageDigest.getInstance("SHA-256").digest(value));
    }
}
