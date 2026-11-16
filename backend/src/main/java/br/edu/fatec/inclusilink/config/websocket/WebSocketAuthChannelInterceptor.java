package br.edu.fatec.inclusilink.config.websocket;

import br.edu.fatec.inclusilink.config.security.UserDetailsImpl;
import br.edu.fatec.inclusilink.entity.UserEntity;
import br.edu.fatec.inclusilink.repository.UserRepository;
import br.edu.fatec.inclusilink.service.JwtTokenService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.messaging.Message;
import org.springframework.messaging.MessageChannel;
import org.springframework.messaging.simp.stomp.StompCommand;
import org.springframework.messaging.simp.stomp.StompHeaderAccessor;
import org.springframework.messaging.support.ChannelInterceptor;
import org.springframework.messaging.support.MessageHeaderAccessor;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.stereotype.Component;

import java.util.Map;
import java.util.Optional;

@Slf4j
@Component
@RequiredArgsConstructor
public class WebSocketAuthChannelInterceptor implements ChannelInterceptor {

    private final JwtTokenService jwtTokenService;
    private final UserRepository userRepository;

    @Override
    public Message<?> preSend(Message<?> message, MessageChannel channel) {
        StompHeaderAccessor accessor =
                MessageHeaderAccessor.getAccessor(message, StompHeaderAccessor.class);

        if (accessor != null && StompCommand.CONNECT.equals(accessor.getCommand())) {
            String email = null;

            // 1. Tenta obter o ticket passado no handshake HTTP
            Map<String, Object> sessionAttributes = accessor.getSessionAttributes();
            if (sessionAttributes != null && sessionAttributes.containsKey("ticket")) {
                String ticket = (String) sessionAttributes.get("ticket");
                email = jwtTokenService.getEmailFromWebSocketTicket(ticket);
                if (email != null) {
                    log.info("STOMP CONNECT autenticado com sucesso via ticket de handshake para: {}", email);
                }
            }

            // 2. Se não encontrou, tenta obter o ticket nos headers STOMP (ex: X-Session-Ticket)
            if (email == null) {
                String ticketHeader = accessor.getFirstNativeHeader("X-Session-Ticket");
                if (ticketHeader != null && !ticketHeader.isBlank()) {
                    email = jwtTokenService.getEmailFromWebSocketTicket(ticketHeader.trim());
                    if (email != null) {
                        log.info("STOMP CONNECT autenticado com sucesso via header X-Session-Ticket para: {}", email);
                    }
                }
            }

            // 3. Fallback: autenticação direta via Bearer JWT nos headers STOMP (Authorization ou passcode)
            if (email == null) {
                String authHeader = accessor.getFirstNativeHeader("Authorization");
                if (authHeader == null || authHeader.isBlank()) {
                    authHeader = accessor.getPasscode();
                }

                if (authHeader != null && authHeader.startsWith("Bearer ")) {
                    String rawJwt = authHeader.substring(7).trim();
                    try {
                        email = jwtTokenService.getSubjectFromToken(rawJwt);
                        log.info("STOMP CONNECT autenticado com sucesso via JWT direto para: {}", email);
                    } catch (Exception e) {
                        log.warn("STOMP CONNECT: JWT inválido nos headers STOMP: {}", e.getMessage());
                    }
                }
            }

            // 4. Se o usuário foi autenticado, popula o Principal na sessão STOMP
            if (email != null) {
                Optional<UserEntity> userOpt = userRepository.findByEmail(email);
                if (userOpt.isPresent()) {
                    UserDetailsImpl userDetails = new UserDetailsImpl(userOpt.get());
                    UsernamePasswordAuthenticationToken authentication =
                            new UsernamePasswordAuthenticationToken(
                                    userDetails,
                                    null,
                                    userDetails.getAuthorities()
                            );
                    accessor.setUser(authentication);
                }
            } else {
                log.warn("STOMP CONNECT recebido sem credenciais válidas. Sessão continuará como anônima.");
            }
        }

        return message;
    }
}
