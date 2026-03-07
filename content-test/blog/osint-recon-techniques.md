---
title: "OSINT Techniques for Bug Bounty Recon"
date: "2026-01-15"
tags: ["osint", "recon", "bug-bounty"]
summary: "My methodology for gathering intelligence on targets using open-source tools and techniques during the reconnaissance phase."
---

## Introduction

Reconnaissance is arguably the most critical phase of any bug bounty engagement. The better your recon, the higher your chances of finding impactful vulnerabilities that others miss.

## My Recon Workflow

### 1. Subdomain Enumeration

Start broad and narrow down. I use a combination of passive and active techniques:

```bash
# Passive enumeration
subfinder -d target.com -o subs.txt
amass enum -passive -d target.com >> subs.txt

# Active brute-forcing
ffuf -w /usr/share/wordlists/dns.txt -u https://FUZZ.target.com -mc 200,301,302
```

### 2. Technology Fingerprinting

Understanding the stack helps prioritize attack vectors:

```bash
# Wappalyzer CLI for tech detection
wappalyzer https://target.com

# HTTP headers analysis
curl -sI https://target.com | grep -i "server\|x-powered-by\|x-aspnet"
```

### 3. Historical Data Mining

The Wayback Machine is a goldmine:

```bash
waybackurls target.com | grep -E "\.(js|json|xml|config)" | sort -u
```

## Key Takeaways

- **Automate repetitive tasks** but verify manually
- **Document everything** — your notes from today's recon could be tomorrow's critical finding
- **Think like a developer** — where would *you* make mistakes?

## Tools Summary

| Tool | Purpose | Category |
|------|---------|----------|
| Subfinder | Subdomain discovery | Passive |
| Amass | DNS enumeration | Active/Passive |
| ffuf | Content discovery | Active |
| Waybackurls | Historical URLs | Passive |
| Nuclei | Vulnerability scanning | Active |
