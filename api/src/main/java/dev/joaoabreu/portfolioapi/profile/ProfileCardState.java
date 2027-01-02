package dev.joaoabreu.portfolioapi.profile;

import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

@Entity
@Table(name = "profile_card_settings")
public class ProfileCardState {
    static final short ID = 1;

    @Id
    private Short id;
    private String published;

    protected ProfileCardState() {}

    String getPublished() { return published; }
}
