---
title: "NetStalker"
date: "2026-01-01"
tags: ["python", "networking", "blue-team"]
summary: "A real-time network traffic analyzer and anomaly detector built with Python. Monitors for suspicious patterns including port scans, brute force attempts, and data exfiltration."
tech: ["Python", "Scapy", "Redis", "Docker"]
github: "https://github.com"
demo: ""
featured: true
---

## About

NetStalker is a lightweight, real-time network traffic analyzer designed for small to medium-sized networks. It captures and analyzes packets to detect common attack patterns.

## Features

- **Real-time packet capture** using Scapy
- **Anomaly detection** with configurable thresholds
- **Pattern matching** for known attack signatures
- **Dashboard** with live traffic visualization
- **Alert system** with webhook and email notifications
- **Docker deployment** for easy setup

## Architecture

The system uses a pipeline architecture:

1. **Capture Engine** — Raw packet capture with BPF filters
2. **Analysis Engine** — Pattern matching and statistical analysis
3. **Storage Layer** — Redis for real-time data, SQLite for historical
4. **Alert Engine** — Configurable notification system

## Usage

```bash
# Quick start with Docker
docker-compose up -d

# Or run directly
python netstalker.py --interface eth0 --config config.yml
```
