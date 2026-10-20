package br.edu.fatec.inclusilink.service;

import br.edu.fatec.inclusilink.config.security.UserDetailsImpl;
import br.edu.fatec.inclusilink.entity.UserEntity;
import br.edu.fatec.inclusilink.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.jspecify.annotations.NonNull;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.stereotype.Service;

import java.util.Optional;

@Service
@RequiredArgsConstructor
public class UserDetailService implements UserDetailsService {

    private final UserRepository userRepository;

    // This function is called by SpSecurity and load the User to verify him
    @Override
    @NonNull
    public UserDetails loadUserByUsername(@NonNull String username) throws UsernameNotFoundException {
        Optional<UserEntity> userSearch = userRepository.findByEmail(username);
        if(userSearch.isEmpty()){
            throw new UsernameNotFoundException(username + " not found");
        }
        // Retrieve the user
        UserEntity user = userSearch.get();
        return new UserDetailsImpl(user);
    }

}
