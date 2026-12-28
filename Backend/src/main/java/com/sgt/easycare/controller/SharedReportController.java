package com.sgt.easycare.controller;

import com.sgt.easycare.service.HealthReportService;
import org.springframework.web.bind.annotation.*;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.util.HtmlUtils;
import jakarta.servlet.http.HttpServletRequest;
import java.net.Inet4Address;
import java.net.NetworkInterface;
import java.util.Collections;
import java.util.Map;

@RestController
@RequestMapping("/api/shared-reports")
public class SharedReportController {
    private final HealthReportService reports;

    public SharedReportController(HealthReportService reports) {
        this.reports = reports;
    }

    // Cheat: Opening a share link checks the token and returns the shared health summary.
    @GetMapping("/{token}")
    public Map<String, Object> read(@PathVariable String token) {
        return reports.readSharedReport(token);
    }

    // A LAN address lets a phone open the report directly on the same Wi-Fi.
    @GetMapping("/access-address")
    public Map<String, String> accessAddress(HttpServletRequest request) {
        try {
            for (NetworkInterface network : Collections.list(NetworkInterface.getNetworkInterfaces())) {
                String name = network.getDisplayName().toLowerCase(java.util.Locale.ROOT);
                if (!network.isUp() || network.isLoopback() || network.isVirtual()
                        || name.contains("virtual") || name.contains("vpn") || name.contains("vethernet")) continue;
                for (var address : Collections.list(network.getInetAddresses())) {
                    if (address instanceof Inet4Address && address.isSiteLocalAddress()) {
                        return Map.of("origin", "http://" + address.getHostAddress() + ":" + request.getServerPort());
                    }
                }
            }
        } catch (java.net.SocketException ignored) { }
        return Map.of("origin", "");
    }

    @GetMapping(value = "/view/{token}", produces = MediaType.TEXT_HTML_VALUE)
    public ResponseEntity<String> view(@PathVariable String token) {
        Map<String, Object> report = reports.readSharedReport(token);
        String summary = HtmlUtils.htmlEscape(String.valueOf(report.get("summary")));
        String date = HtmlUtils.htmlEscape(String.valueOf(report.get("generatedAt")));
        String html = "<!doctype html><html lang=\"en\"><head><meta charset=\"utf-8\">"
                + "<meta name=\"viewport\" content=\"width=device-width,initial-scale=1\">"
                + "<title>EasyCare shared report</title></head>"
                + "<body style=\"font-family:system-ui;background:#f5f0fa;color:#241735;padding:20px\">"
                + "<main style=\"max-width:680px;margin:auto;background:white;border-radius:20px;padding:24px\">"
                + "<h1>EasyCare health report</h1><p>Generated " + date + "</p>"
                + "<article style=\"white-space:pre-wrap;line-height:1.6\">" + summary + "</article></main></body></html>";
        return ResponseEntity.ok().contentType(MediaType.TEXT_HTML)
                .header("Cache-Control", "no-store").header("Referrer-Policy", "no-referrer")
                .header("X-Content-Type-Options", "nosniff").body(html);
    }
}
