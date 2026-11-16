package br.edu.fatec.inclusilink.service;

import br.edu.fatec.inclusilink.config.security.UserDetailsImpl;
import br.edu.fatec.inclusilink.enums.RoleName;
import com.auth0.jwt.JWT;
import com.auth0.jwt.algorithms.Algorithm;
import com.auth0.jwt.exceptions.JWTCreationException;
import com.auth0.jwt.exceptions.JWTVerificationException;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.time.Instant;
import java.time.ZoneId;
import java.time.ZonedDateTime;

@Service
public class JwtTokenService {

    @Value("${jwt.secret}")
    private String SECRET_KEY;

    @Value("${jwt.issuer}")
    private String ISSUER;

    public String generateToken(UserDetailsImpl user) {
        try {
            Algorithm algorithm = Algorithm.HMAC256(SECRET_KEY);
            String roleName = (user.getUser() != null && user.getUser().getRole() != null)
                    ? user.getUser().getRole().name()
                    : RoleName.ROLE_CUSTOMER.name();

            return JWT.create()
                    .withIssuer(ISSUER)
                    .withIssuedAt(creationDate())
                    .withExpiresAt(expirationDate())
                    .withSubject(user.getUsername())
                    .withClaim("role", roleName)
                    .sign(algorithm);
        } catch (JWTCreationException exception) {
            throw new JWTCreationException("Error in generate token.", exception);
        }
    }

    public String getSubjectFromToken(String token) {
        try {
            Algorithm algorithm = Algorithm.HMAC256(SECRET_KEY);
            return JWT.require(algorithm)
                    .withIssuer(ISSUER)
                    .build()
                    .verify(token)
                    .getSubject();
        } catch (JWTVerificationException exception) {
            throw new JWTVerificationException("Invalid token");
        }
    }

    public RoleName getRoleFromToken(String token) {
        try {
            Algorithm algorithm = Algorithm.HMAC256(SECRET_KEY);
            String roleStr = JWT.require(algorithm)
                    .withIssuer(ISSUER)
                    .build()
                    .verify(token)
                    .getClaim("role")
                    .asString();

            if (roleStr == null) {
                return RoleName.ROLE_CUSTOMER;
            }
            return RoleName.valueOf(roleStr);
        } catch (Exception exception) {
            return RoleName.ROLE_CUSTOMER;
        }
    }

    public String generateWebSocketTicket(String email, Long chatId) {
        try {
            Algorithm algorithm = Algorithm.HMAC256(SECRET_KEY);
            Instant now = Instant.now();
            Instant expiry = now.plusSeconds(60);

            return JWT.create()
                    .withIssuer(ISSUER)
                    .withIssuedAt(now)
                    .withExpiresAt(expiry)
                    .withSubject(email)
                    .withClaim("type", "ws_ticket")
                    .withClaim("chatId", chatId != null ? chatId : -1L)
                    .sign(algorithm);
        } catch (JWTCreationException exception) {
            throw new JWTCreationException("Erro ao gerar ticket WebSocket.", exception);
        }
    }

    public String getEmailFromWebSocketTicket(String ticket) {
        try {
            Algorithm algorithm = Algorithm.HMAC256(SECRET_KEY);
            return JWT.require(algorithm)
                    .withIssuer(ISSUER)
                    .withClaim("type", "ws_ticket")
                    .build()
                    .verify(ticket)
                    .getSubject();
        } catch (JWTVerificationException exception) {
            return null;
        }
    }

    private Instant creationDate() {
        return ZonedDateTime.now(ZoneId.of("America/Sao_Paulo")).toInstant();
    }

    private Instant expirationDate() {
        return ZonedDateTime.now(ZoneId.of("America/Sao_Paulo")).plusHours(4).toInstant();
    }
}
