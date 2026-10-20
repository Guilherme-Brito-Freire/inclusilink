package br.edu.fatec.inclusilink.filter;

import br.edu.fatec.inclusilink.config.security.SecurityConfiguration;
import br.edu.fatec.inclusilink.config.security.UserDetailsImpl;
import br.edu.fatec.inclusilink.enums.RoleName;
import br.edu.fatec.inclusilink.service.JwtTokenService;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.ServletRequest;
import jakarta.servlet.ServletResponse;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.GenericFilterBean;

import java.io.IOException;
import java.util.Arrays;

@Component
@RequiredArgsConstructor
public class AuthenticationFilter extends GenericFilterBean {

    private final JwtTokenService jwtTokenService;

    @Override
    public void doFilter(ServletRequest request, ServletResponse response, FilterChain chain) throws IOException, ServletException {
        if (request instanceof HttpServletRequest httpRequest && response instanceof HttpServletResponse httpResponse) {

            if (!checkIfEndpointIsNotPublic(httpRequest)) {
                chain.doFilter(request, response);
                return;
            }

            String authHeader = httpRequest.getHeader("Authorization");
            try {
                // extract the token
                String token = authHeader.replace("Bearer ", "");
                String subject = jwtTokenService.getSubjectFromToken(token);
                RoleName role = jwtTokenService.getRoleFromToken(token);

                Authentication authentication =
                        new UsernamePasswordAuthenticationToken(subject, null, UserDetailsImpl.matchRoles(role));

                SecurityContextHolder.getContext().setAuthentication(authentication);

            }
            catch (Exception e) {
                throw new RuntimeException("Unable to authenticate");
            }

            chain.doFilter(httpRequest, httpResponse);
        }
    }

    private boolean checkIfEndpointIsNotPublic(HttpServletRequest request) {
        String requestURI = request.getRequestURI();
        return !Arrays.asList(SecurityConfiguration.ENDPOINTS_WITH_AUTHENTICATION_NOT_REQUIRED).contains(requestURI);
    }
}
