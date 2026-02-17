package com.example.ecom.dto;

//package com.example.ecom.dto;

import java.util.Date;

public class RegisterRequest {

    private String name;
    private String email;
    private String password;
    private Date dob;

    public RegisterRequest() {}

    public String getName() { return name; }
    public void setName(String name) { this.name = name; }

    public String getEmail() { return email; }
    public void setEmail(String email) { this.email = email; }

    public String getPassword() { return password; }
    public void setPassword(String password) { this.password = password; }

    public Date getDob() { return dob; }
    public void setDob(String email) { this.dob = dob; }

}
