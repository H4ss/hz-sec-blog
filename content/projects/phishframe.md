---
title: "PhishFrame"
date: "2025-10-01"
tags: ["go", "phishing", "red-team"]
summary: "An automated phishing framework for authorized red team engagements. Features template management, target tracking, and credential harvesting with full audit trails."
tech: ["Go", "PostgreSQL", "React", "Docker"]
github: "https://github.com"
demo: ""
featured: true
---

## About

PhishFrame is a comprehensive phishing framework designed for authorized penetration testing and red team engagements. It provides end-to-end campaign management with a focus on operational security.

## Features

- **Template Engine** — Create and manage phishing email templates
- **Landing Pages** — Clone and customize target login pages
- **Campaign Management** — Schedule, track, and report on campaigns
- **Credential Harvesting** — Secure storage with full audit trails
- **Analytics Dashboard** — Real-time campaign statistics
- **OPSEC** — Built-in domain fronting and traffic obfuscation

## Usage

```bash
# Start the server
phishframe server --config config.yml

# Create a campaign
phishframe campaign create --name "Q1 Assessment" \
  --template corporate-login \
  --targets targets.csv
```

## Disclaimer

This tool is designed for authorized security testing only. Always obtain proper authorization before conducting any phishing assessments.
