package com.sgt.easycare.controller;

import com.sgt.easycare.service.HealthReportService;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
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

    @Value("${twilio.public-base-url:}")
    private String publicBaseUrl;

    public SharedReportController(HealthReportService reports) {
        this.reports = reports;
    }

    // Cheat: Opening a share link checks the token and returns the shared health summary.
    @GetMapping("/{token}")
    public Map<String, Object> read(@PathVariable String token) {
        return reports.readSharedReport(token);
    }

    // Returns the public HTTPS tunnel URL (if active) or LAN address so phone QR scanning works.
    @GetMapping("/access-address")
    public Map<String, String> accessAddress(HttpServletRequest request) {
        if (publicBaseUrl != null && publicBaseUrl.startsWith("https://")) {
            return Map.of("origin", publicBaseUrl.replaceAll("/+$", ""));
        }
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
        String accessType = HtmlUtils.htmlEscape(String.valueOf(report.getOrDefault("accessType", "BOTH")));
        String html = """
                <!doctype html>
                <html lang="en">
                <head>
                  <meta charset="utf-8">
                  <meta name="viewport" content="width=device-width,initial-scale=1">
                  <title>EasyCare — Clinical Health Report</title>
                  <style>
                    * { box-sizing: border-box; }
                    body { font-family: system-ui, -apple-system, sans-serif; background: #f5f0fa; color: #1f1630; margin: 0; padding: 24px 16px; }
                    .sheet { max-width: 760px; margin: 0 auto; background: #fff; border-radius: 24px; border: 1px solid #e6daf2; box-shadow: 0 18px 40px -20px rgba(68,26,110,.25); overflow: hidden; }
                    .header { background: linear-gradient(135deg, #5b2a86, #3d1c5c); color: #fff; padding: 24px 28px; display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center; gap: 12px; }
                    .header h1 { margin: 0; font-size: 22px; }
                    .header p { margin: 4px 0 0; font-size: 13px; color: #e9d8fd; }
                    .badge { background: rgba(255,255,255,.16); padding: 6px 12px; border-radius: 999px; font-size: 12px; font-weight: 700; }
                    .actions { padding: 14px 28px; background: #faf7fd; border-bottom: 1px solid #ece2f5; display: flex; flex-wrap: wrap; gap: 10px; justify-content: flex-end; }
                    .btn { border: 0; border-radius: 999px; padding: 9px 18px; font-size: 13px; font-weight: 700; cursor: pointer; }
                    .btn-primary { background: #5b2a86; color: #fff; }
                    .btn-outline { background: #fff; color: #5b2a86; border: 1px solid #d7c4eb; }
                    .body { padding: 26px 28px; }
                    .section-title { font-size: 12px; text-transform: uppercase; letter-spacing: .06em; color: #6b5f7a; font-weight: 800; margin: 0 0 10px; }
                    .content { white-space: pre-wrap; line-height: 1.7; font-size: 15px; background: #fcfbfe; border: 1px solid #efe7f7; border-radius: 16px; padding: 18px; }
                    .footer { padding: 16px 28px; background: #faf7fd; border-top: 1px solid #ece2f5; font-size: 12px; color: #6b5f7a; }
                    @media print {
                      body { background: #fff; padding: 0; }
                      .sheet { box-shadow: none; border: 0; }
                      .actions { display: none; }
                    }
                  </style>
                </head>
                <body>
                  <main class="sheet">
                    <header class="header">
                      <div>
                        <h1>EasyCare Health Report</h1>
                        <p>Generated: """ + date + """
                        </p>
                      </div>
                      <span class="badge">Verified Data • """ + accessType + """
                      </span>
                    </header>
                    <div class="actions">
                      <button class="btn btn-outline" onclick="downloadReport()">Save Report (.txt)</button>
                      <button class="btn btn-primary" onclick="window.print()">Print / Save PDF</button>
                    </div>
                    <section class="body">
                      <p class="section-title">Clinical Summary &amp; Recorded Observations</p>
                      <article id="reportContent" class="content">""" + summary + """
                      </article>
                    </section>
                    <footer class="footer">
                      Prepared by EasyCare Medical Report Companion. Informational summary of verified records — please review with your clinician before making medical or dosage decisions.
                    </footer>
                  </main>
                  <script>
                    function downloadReport() {
                      const text = "EasyCare Health Report\\nGenerated: """ + date + """
\\n\\n" + document.getElementById('reportContent').innerText;
                      const blob = new Blob([text], { type: 'text/plain;charset=utf-8' });
                      const a = document.createElement('a');
                      a.href = URL.createObjectURL(blob);
                      a.download = 'EasyCare-Health-Report.txt';
                      a.click();
                      URL.revokeObjectURL(a.href);
                    }
                  </script>
                </body>
                </html>
                """;
        return ResponseEntity.ok().contentType(MediaType.TEXT_HTML)
                .header("Cache-Control", "no-store").header("Referrer-Policy", "no-referrer")
                .header("X-Content-Type-Options", "nosniff").body(html);
    }
}
