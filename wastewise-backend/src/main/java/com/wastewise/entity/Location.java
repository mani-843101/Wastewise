package com.wastewise.entity;

import jakarta.persistence.*;
import java.math.BigDecimal;

@Entity
@Table(name = "locations", indexes = {
    @Index(name = "idx_location_area", columnList = "area_name"),
    @Index(name = "idx_location_coords", columnList = "latitude, longitude")
})
public class Location {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "address_line", nullable = false, length = 255)
    private String addressLine;

    @Column(name = "area_name", nullable = false, length = 100)
    private String areaName;

    @Column(length = 100)
    private String city;

    @Column(name = "postal_code", length = 20)
    private String postalCode;

    @Column(nullable = false, precision = 10, scale = 7)
    private BigDecimal latitude;

    @Column(nullable = false, precision = 10, scale = 7)
    private BigDecimal longitude;

    @Column(name = "sensitive_zone", nullable = false)
    private boolean sensitiveZone = false;

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getAddressLine() { return addressLine; }
    public void setAddressLine(String addressLine) { this.addressLine = addressLine; }

    public String getAreaName() { return areaName; }
    public void setAreaName(String areaName) { this.areaName = areaName; }

    public String getCity() { return city; }
    public void setCity(String city) { this.city = city; }

    public String getPostalCode() { return postalCode; }
    public void setPostalCode(String postalCode) { this.postalCode = postalCode; }

    public BigDecimal getLatitude() { return latitude; }
    public void setLatitude(BigDecimal latitude) { this.latitude = latitude; }

    public BigDecimal getLongitude() { return longitude; }
    public void setLongitude(BigDecimal longitude) { this.longitude = longitude; }

    public boolean isSensitiveZone() { return sensitiveZone; }
    public void setSensitiveZone(boolean sensitiveZone) { this.sensitiveZone = sensitiveZone; }
}
