package br.edu.fatec.inclusilink.config.security;

import br.edu.fatec.inclusilink.entity.UserEntity;
import br.edu.fatec.inclusilink.enums.RoleName;
import lombok.Getter;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.userdetails.UserDetails;

import java.util.ArrayList;
import java.util.Collection;
import java.util.List;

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
        return matchRoles(user.getRole());
    }

    @Override
    public String getPassword() {
        return user.getPassword();
    }

    @Override
    public String getUsername() {
        return user.getEmail();
    }

    @Override
    public boolean isAccountNonExpired() {
        return true;
    }

    @Override
    public boolean isAccountNonLocked() {
        return true;
    }

    @Override
    public boolean isCredentialsNonExpired() {
        return true;
    }

    @Override
    public boolean isEnabled() {
        return true;
    }

    public static Collection<? extends GrantedAuthority> matchRoles(RoleName role) {
        List<GrantedAuthority> authorities = new ArrayList<>();

        authorities.add(new SimpleGrantedAuthority(customerRole));

        if (role == RoleName.ROLE_COMPANY || role == RoleName.ROLE_ADMINISTRATOR) {
            authorities.add(new SimpleGrantedAuthority(companyRole));
        }
        if (role == RoleName.ROLE_ADMINISTRATOR) {
            authorities.add(new SimpleGrantedAuthority(adminRole));
        }

        return authorities;
    }
}
