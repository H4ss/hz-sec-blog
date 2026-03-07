---
title: "CryptoGuard"
date: "2025-11-15"
tags: ["rust", "cryptography", "tool"]
summary: "A command-line cryptographic toolkit for penetration testers. Supports encoding, decoding, hashing, and cracking common formats encountered during engagements."
tech: ["Rust", "OpenSSL", "CLI"]
github: "https://github.com"
demo: ""
featured: true
---

## About

CryptoGuard is a fast, all-in-one cryptographic toolkit designed for penetration testers who need quick access to encoding, decoding, and hashing operations during engagements.

## Features

- **Encoding/Decoding** — Base64, hex, URL, HTML entities, JWT
- **Hashing** — MD5, SHA family, bcrypt, argon2
- **Cracking** — Dictionary and brute-force attacks on common hash formats
- **Analysis** — Entropy calculation, cipher identification
- **Blazing Fast** — Written in Rust for maximum performance

## Usage

```bash
# Encode
cryptoguard encode base64 "Hello, World!"

# Hash identification
cryptoguard identify '$2b$12$K8xH3...'

# Dictionary attack
cryptoguard crack --hash '$2b$12$...' --wordlist rockyou.txt --mode bcrypt
```
