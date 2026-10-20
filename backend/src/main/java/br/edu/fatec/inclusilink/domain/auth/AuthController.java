package br.edu.fatec.inclusilink.domain.auth;

import br.edu.fatec.inclusilink.entity.UserEntity;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequiredArgsConstructor
@RequestMapping("auth")
public class AuthController {

    private  final AuthService authService;

    //TODO: Make this route
    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody UserEntity user){
        return ResponseEntity.ok(200);
    }

}