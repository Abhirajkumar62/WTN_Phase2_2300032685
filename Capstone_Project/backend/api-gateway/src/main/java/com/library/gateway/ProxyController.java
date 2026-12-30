package com.library.gateway;

import jakarta.servlet.http.HttpServletRequest;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.*;
import org.springframework.http.client.ClientHttpResponse;
import org.springframework.http.client.JdkClientHttpRequestFactory;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.client.ResponseErrorHandler;
import org.springframework.web.client.RestTemplate;

import java.io.IOException;
import java.time.LocalDateTime;
import java.util.Enumeration;
import java.util.LinkedHashMap;
import java.util.Map;

/**
 * Simple API gateway: routes /api/** to the owning microservice and
 * forwards method, headers, body, status and response unchanged.
 */
@RestController
public class ProxyController {

    private final RestTemplate restTemplate;
    private final Map<String, String> routes = new LinkedHashMap<>();

    public ProxyController(
            @Value("${AUTH_SERVICE_URL:http://localhost:4001}") String authUrl,
            @Value("${USER_SERVICE_URL:http://localhost:4002}") String userUrl,
            @Value("${BOOK_SERVICE_URL:http://localhost:4003}") String bookUrl,
            @Value("${ISSUE_SERVICE_URL:http://localhost:4004}") String issueUrl,
            @Value("${FINE_SERVICE_URL:http://localhost:4005}") String fineUrl,
            @Value("${RESERVATION_SERVICE_URL:http://localhost:4006}") String reservationUrl) {
        // JDK HttpClient factory: the default HttpURLConnection factory cannot send
        // PATCH requests, which broke Approve/Reject/Cancel/Waive through the gateway.
        this.restTemplate = new RestTemplate(new JdkClientHttpRequestFactory());
        // Never throw on 4xx/5xx: pass downstream status/body through to the client.
        this.restTemplate.setErrorHandler(new ResponseErrorHandler() {
            @Override public boolean hasError(ClientHttpResponse response) { return false; }
            @Override public void handleError(ClientHttpResponse response) { }
        });
        routes.put("/api/auth", authUrl);
        routes.put("/api/users", userUrl);
        routes.put("/api/books", bookUrl);
        routes.put("/api/categories", bookUrl);
        routes.put("/api/issues", issueUrl);
        routes.put("/api/reports", issueUrl);
        routes.put("/api/fines", fineUrl);
        routes.put("/api/reservations", reservationUrl);
    }

    @GetMapping("/health")
    public Map<String, Object> health() {
        return Map.of("success", true, "data", Map.of(
                "service", "api-gateway", "status", "ok",
                "timestamp", LocalDateTime.now().toString()));
    }

    @GetMapping("/")
    public Map<String, Object> root() {
        return Map.of("success", true,
                "data", Map.of("service", "api-gateway", "status", "ok"),
                "message", "Digital Library API Gateway is running");
    }

    @RequestMapping("/api/**")
    public ResponseEntity<byte[]> proxy(HttpServletRequest request) throws IOException {
        String path = request.getRequestURI();
        String targetBase = null;
        for (Map.Entry<String, String> route : routes.entrySet()) {
            if (path.equals(route.getKey()) || path.startsWith(route.getKey() + "/")) {
                targetBase = route.getValue();
                break;
            }
        }
        if (targetBase == null) {
            return jsonError(HttpStatus.NOT_FOUND, "Route not found: " + path);
        }
        String query = request.getQueryString();
        String url = targetBase + path + (query != null ? "?" + query : "");

        HttpHeaders headers = new HttpHeaders();
        Enumeration<String> headerNames = request.getHeaderNames();
        while (headerNames.hasMoreElements()) {
            String name = headerNames.nextElement();
            if (name.equalsIgnoreCase("host") || name.equalsIgnoreCase("content-length")) continue;
            headers.set(name, request.getHeader(name));
        }
        byte[] body = request.getInputStream().readAllBytes();
        HttpEntity<byte[]> entity = new HttpEntity<>(body.length > 0 ? body : null, headers);

        try {
            ResponseEntity<byte[]> response = restTemplate.exchange(
                    url, HttpMethod.valueOf(request.getMethod()), entity, byte[].class);
            HttpHeaders responseHeaders = new HttpHeaders();
            response.getHeaders().forEach((name, values) -> {
                if (!name.equalsIgnoreCase("transfer-encoding")
                        && !name.equalsIgnoreCase("content-length")) {
                    responseHeaders.put(name, values);
                }
            });
            return new ResponseEntity<>(response.getBody(), responseHeaders, response.getStatusCode());
        } catch (Exception ex) {
            return jsonError(HttpStatus.BAD_GATEWAY,
                    "Service unavailable. Please make sure all backend services are running");
        }
    }

    private ResponseEntity<byte[]> jsonError(HttpStatus status, String message) {
        String json = "{\"success\":false,\"data\":null,\"message\":\"" + message + "\"}";
        return ResponseEntity.status(status)
                .contentType(MediaType.APPLICATION_JSON)
                .body(json.getBytes());
    }
}
