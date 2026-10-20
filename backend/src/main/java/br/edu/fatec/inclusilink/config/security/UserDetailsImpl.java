package br.edu.fatec.inclusilink.config.security;

import br.edu.fatec.inclusilink.entity.UserEntity;
import br.edu.fatec.inclusilink.enums.RoleName;
import lombok.Getter;
import lombok.RequiredArgsConstructor;
import org.jspecify.annotations.Nullable;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UsernameNotFoundException;

import java.util.ArrayList;
import java.util.Collection;
import java.util.Collections;
import java.util.List;
import java.util.stream.Collectors;

@Getter
@RequiredArgsConstructor
public class UserDetailsImpl implements UserDetails {

    private final UserEntity user;

    // Lists of Internal Roles
    private static final String adminRole = "ROLE_ADMINISTRATOR";
    private static final String customerRole = "ROLE_CUSTOMER";
    private static final String companyRole = "ROLE_COMPANY";

    @Override
    public Collection<? extends GrantedAuthority> getAuthorities() {
        // Match and return
        return matchRoles(user.getRole());
    }

    @Override
    public @Nullable String getPassword() {
        return user.getEmail();
    }

    @Override
    public String getUsername() {
        return user.getUsername();
    }

    @Override
    public boolean isAccountNonExpired() {
        return UserDetails.super.isAccountNonExpired();
    }

    @Override
    public boolean isAccountNonLocked() {
        return UserDetails.super.isAccountNonLocked();
    }

    @Override
    public boolean isCredentialsNonExpired() {
        return UserDetails.super.isCredentialsNonExpired();
    }

    @Override
    public boolean isEnabled() {
        return UserDetails.super.isEnabled();
    }

    public static Collection<? extends GrantedAuthority> matchRoles(RoleName role) {
        List<GrantedAuthority> authorities = new ArrayList<>();

        authorities.add(new SimpleGrantedAuthority(customerRole));

        // Add the Roles rules to control the permission
        if (role == RoleName.ROLE_COMPANY || role == RoleName.ROLE_ADMINISTRATOR) {
            authorities.add(new SimpleGrantedAuthority(companyRole));
        }
        if (role == RoleName.ROLE_ADMINISTRATOR){
            authorities.add(new SimpleGrantedAuthority(adminRole));
        }

        return authorities;
    }
}
