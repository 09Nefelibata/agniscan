"""
Scanner service — simulates Nmap/Nikto/OWASP ZAP output.
To integrate real tools: replace each _run_* method body with subprocess calls
to the actual CLI tools (nmap, nikto, zaproxy).
"""
import asyncio
import random
from datetime import datetime, timezone
from typing import Any


async def run_scan(target: str, scan_type: str) -> dict[str, Any]:
    """
    Entry point for all scan types.
    Returns a structured result dict ready for DB storage.
    """
    try:
        await asyncio.sleep(2)  # Simulate network round-trip

        if scan_type == "port_scan":
            results = await _run_port_scan(target)
        elif scan_type == "web_vuln":
            results = await _run_web_vuln_scan(target)
        else:  # full
            port_results = await _run_port_scan(target)
            vuln_results = await _run_web_vuln_scan(target)
            results = {
                "port_scan": port_results,
                "web_vuln": vuln_results,
            }

        return {
            "status": "completed",
            "results": results,
            "summary": _generate_summary(results, scan_type),
            "completed_at": datetime.now(timezone.utc),
            "error_message": None,
        }
    except Exception as exc:
        return {
            "status": "failed",
            "results": None,
            "summary": None,
            "completed_at": datetime.now(timezone.utc),
            "error_message": str(exc),
        }


async def _run_port_scan(target: str) -> dict:
    """Simulates Nmap output. Replace with: subprocess.run(['nmap', '-sV', target])"""
    await asyncio.sleep(1)

    common_ports = [
        {"port": 22, "state": "open", "service": "ssh", "version": "OpenSSH 8.9"},
        {"port": 80, "state": "open", "service": "http", "version": "Apache httpd 2.4.54"},
        {"port": 443, "state": "open", "service": "https", "version": "nginx 1.22.1"},
        {"port": 3306, "state": "filtered", "service": "mysql", "version": "MySQL 8.0"},
        {"port": 8080, "state": "closed", "service": "http-proxy", "version": ""},
        {"port": 21, "state": "closed", "service": "ftp", "version": ""},
        {"port": 25, "state": "filtered", "service": "smtp", "version": ""},
    ]

    open_ports = [p for p in common_ports if p["state"] == "open"]
    sample_size = random.randint(2, len(common_ports))
    found_ports = random.sample(common_ports, sample_size)

    return {
        "tool": "nmap (simulated)",
        "command": f"nmap -sV -sC {target}",
        "host": target,
        "ports": sorted(found_ports, key=lambda x: x["port"]),
        "open_count": sum(1 for p in found_ports if p["state"] == "open"),
        "total_scanned": 1000,
    }


async def _run_web_vuln_scan(target: str) -> dict:
    """Simulates Nikto + OWASP ZAP output. Replace with real subprocess calls."""
    await asyncio.sleep(1.5)

    all_findings = [
        {
            "id": "CVE-2023-44487",
            "severity": "HIGH",
            "title": "HTTP/2 Rapid Reset Attack",
            "description": "Server vulnerable to HTTP/2 rapid reset DoS attack.",
            "evidence": f"GET / HTTP/2 on {target}",
            "solution": "Update to patched server version; apply rate limiting.",
            "references": ["https://nvd.nist.gov/vuln/detail/CVE-2023-44487"],
        },
        {
            "id": "NIKTO-006",
            "severity": "MEDIUM",
            "title": "Missing X-Content-Type-Options Header",
            "description": "The anti-MIME-sniffing header is not set.",
            "evidence": "Response header X-Content-Type-Options: missing",
            "solution": "Add 'X-Content-Type-Options: nosniff' header.",
            "references": ["https://owasp.org/www-project-secure-headers/"],
        },
        {
            "id": "NIKTO-012",
            "severity": "MEDIUM",
            "title": "Missing Content-Security-Policy Header",
            "description": "CSP header absent; may allow XSS and data injection.",
            "evidence": "Content-Security-Policy header not found",
            "solution": "Implement a strict Content-Security-Policy.",
            "references": ["https://owasp.org/www-community/controls/Content_Security_Policy"],
        },
        {
            "id": "ZAP-001",
            "severity": "LOW",
            "title": "Cookies Without Secure Flag",
            "description": "Session cookie transmitted over HTTP.",
            "evidence": "Set-Cookie: session=abc123; Path=/",
            "solution": "Add Secure flag to all sensitive cookies.",
            "references": ["https://owasp.org/www-community/controls/SecureCookieAttribute"],
        },
        {
            "id": "ZAP-002",
            "severity": "HIGH",
            "title": "SQL Injection (Potential)",
            "description": "Parameter appears vulnerable to SQL injection.",
            "evidence": "id=1' causes 500 Internal Server Error",
            "solution": "Use parameterized queries / prepared statements.",
            "references": ["https://owasp.org/www-community/attacks/SQL_Injection"],
        },
        {
            "id": "ZAP-003",
            "severity": "CRITICAL",
            "title": "Cross-Site Scripting (Reflected XSS)",
            "description": "Unsanitized user input reflected in response.",
            "evidence": "search=<script>alert(1)</script> reflected unescaped",
            "solution": "Encode all user-controlled output; use CSP.",
            "references": ["https://owasp.org/www-community/attacks/xss/"],
        },
        {
            "id": "NIKTO-020",
            "severity": "INFO",
            "title": "Server Version Disclosed",
            "description": "Server banner reveals version information.",
            "evidence": "Server: Apache/2.4.54 (Ubuntu)",
            "solution": "Suppress version info via ServerTokens Prod.",
            "references": [],
        },
    ]

    num_findings = random.randint(2, len(all_findings))
    findings = random.sample(all_findings, num_findings)

    severity_order = {"CRITICAL": 0, "HIGH": 1, "MEDIUM": 2, "LOW": 3, "INFO": 4}
    findings.sort(key=lambda x: severity_order.get(x["severity"], 5))

    return {
        "tool": "nikto + OWASP ZAP (simulated)",
        "target_url": f"http://{target}",
        "findings": findings,
        "total_findings": len(findings),
        "severity_counts": _count_severities(findings),
    }


def _count_severities(findings: list) -> dict:
    counts = {"CRITICAL": 0, "HIGH": 0, "MEDIUM": 0, "LOW": 0, "INFO": 0}
    for f in findings:
        sev = f.get("severity", "INFO")
        counts[sev] = counts.get(sev, 0) + 1
    return counts


def _generate_summary(results: dict, scan_type: str) -> str:
    if scan_type == "port_scan":
        pr = results
        return (
            f"Port scan completed: {pr['open_count']} open ports found "
            f"out of {pr['total_scanned']} scanned."
        )
    elif scan_type == "web_vuln":
        sc = results.get("severity_counts", {})
        total = results.get("total_findings", 0)
        return (
            f"Web vulnerability scan completed: {total} findings — "
            f"{sc.get('CRITICAL', 0)} Critical, {sc.get('HIGH', 0)} High, "
            f"{sc.get('MEDIUM', 0)} Medium, {sc.get('LOW', 0)} Low."
        )
    else:
        pr = results.get("port_scan", {})
        vr = results.get("web_vuln", {})
        sc = vr.get("severity_counts", {})
        return (
            f"Full scan completed: {pr.get('open_count', 0)} open ports; "
            f"{vr.get('total_findings', 0)} vulnerabilities — "
            f"{sc.get('CRITICAL', 0)} Critical, {sc.get('HIGH', 0)} High."
        )
