package com.market.management.model;

import java.io.Serializable;
import java.time.LocalDateTime;
import jakarta.persistence.*;
import lombok.Data;


@Data
@Entity
@Table(name = "users")
public class User implements Serializable {

    private static final long serialVersionUID = -3099497710104393847L;

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "user_code", nullable = false, unique = true, length = 20)
    private String userCode;

    @Column(name = "email", nullable = false, unique = true, length = 100)
    private String email;

    @Column(name = "password", nullable = false, length = 255)
    private String password;

    @Column(name = "owner_name", nullable = false, length = 100)
    private String ownerName;

    @Column(name = "business_name", nullable = false, length = 150)
    private String businessName;

    @Column(name = "mobile_no", nullable = false, length = 15)
    private String mobileNo;

    @Column(name = "address", columnDefinition = "TEXT")
    private String address;

    @Column(name = "role", nullable = false, length = 30)
    private String role;

    @Column(name = "active_status", nullable = false)
    private Boolean activeStatus = true;

    
    @Column(name = "created_date", updatable = false)
    private LocalDateTime createdDate;

    @Column(name = "created_by")
    private Long createdBy;

    
    @Column(name = "modified_date")
    private LocalDateTime modifiedDate;
    
    @Column(name = "modified_by")
    private Long modifiedBy;

    @Version
    @Column(name = "version")
    private Long version = 1L;
}