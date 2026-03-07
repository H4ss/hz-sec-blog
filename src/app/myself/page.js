'use client';

import { useState, useEffect, useRef } from 'react';
import styles from './myself.module.css';

const terminalLines = [
    { type: 'command', text: '$ cat /etc/h4ss/identity.conf' },
    { type: 'output', text: '' },
    { type: 'label', text: '[IDENTITY]' },
    { type: 'output', text: 'Name       = Hassan Zabatt' },
    { type: 'output', text: 'Alias      = H4ss' },
    { type: 'output', text: 'Role       = Offensive Security Consultant' },
    { type: 'output', text: 'Location   = France - EMEA (Remote)' },
    { type: 'output', text: '' },
    { type: 'command', text: '$ h4ss --current-position' },
    { type: 'output', text: '' },
    { type: 'label', text: '[CURRENT ROLE]' },
    { type: 'output', text: 'Company    = Wavestone, Paris' },
    { type: 'output', text: 'Since      = May 2024' },
    { type: 'output', text: 'Focus      = Penetration Testing | Code Audits | DevSecOps' },
    { type: 'output', text: 'Scopes     = Network, Web, CI/CD, Internal, SAST/SCA' },
    { type: 'output', text: '' },
    { type: 'command', text: '$ h4ss --skills --format=list' },
    { type: 'output', text: '' },
    { type: 'label', text: '[OFFENSIVE]' },
    { type: 'output', text: '  → Web Exploitation & API Testing' },
    { type: 'output', text: '  → Network & Internal Pentesting' },
    { type: 'output', text: '  → Reverse Engineering (Cutter, GDB)' },
    { type: 'output', text: '  → Binary Analysis (x64, ARM64, WASM)' },
    { type: 'output', text: '  → Source Code Auditing (SAST/SCA)' },
    { type: 'output', text: '' },
    { type: 'label', text: '[DEVELOPMENT]' },
    { type: 'output', text: '  → Python3 | JavaScript | Rust | Bash' },
    { type: 'output', text: '  → DevOps: Docker, Jenkins, GitLab CI' },
    { type: 'output', text: '  → Frameworks: OWASP ASVS, OSSTMM, SSDLC' },
    { type: 'output', text: '' },
    { type: 'command', text: '$ h4ss --certifications' },
    { type: 'output', text: '' },
    { type: 'label', text: '[CERTS & ACHIEVEMENTS]' },
    { type: 'output', text: '  ✓ HTB Certified Penetration Testing Specialist (CPTS)' },
    { type: 'output', text: '  ✓ TryHackMe — Top 6% France' },
    { type: 'output', text: '  ✓ European Cyber Cup 2025 — Ranked 7th/21' },
    { type: 'output', text: '  ✓ CTF Team Lead (10-person team in EC2)' },
    { type: 'output', text: '  ✓ Specialized: Web Exploitation & Binary Analysis' },
    { type: 'output', text: '' },
    { type: 'command', text: '$ h4ss --education' },
    { type: 'output', text: '' },
    { type: 'label', text: '[EDUCATION]' },
    { type: 'output', text: '  Epitech Paris — Master 2 (2019–2024)' },
    { type: 'output', text: '  Universita della Calabria — M1 IA & Cybersecurity (2022–2023)' },
    { type: 'output', text: '' },
    { type: 'command', text: '$ h4ss --languages' },
    { type: 'output', text: '' },
    { type: 'label', text: '[LANGUAGES]' },
    { type: 'output', text: '  French  → Native' },
    { type: 'output', text: '  English → C2' },
    { type: 'output', text: '  Italian → A2' },
    { type: 'output', text: '' },
    { type: 'command', text: '$ h4ss --conferences 2025' },
    { type: 'output', text: '' },
    { type: 'label', text: '[CONFERENCES]' },
    { type: 'output', text: '  → BreizhCTF (Rennes)' },
    { type: 'output', text: '  → FIC (Lille)' },
    { type: 'output', text: '  → GISEC (Dubai)' },
    { type: 'output', text: '' },
    { type: 'output', text: '─────────────────────────────────────────' },
    { type: 'label', text: '  Ready to collaborate? Let\'s connect.' },
    { type: 'output', text: '' },
];

export default function MyselfPage() {
    const [visibleLines, setVisibleLines] = useState([]);
    const [currentLine, setCurrentLine] = useState(0);
    const [currentChar, setCurrentChar] = useState(0);
    const [isTyping, setIsTyping] = useState(true);
    const terminalRef = useRef(null);

    useEffect(() => {
        if (currentLine >= terminalLines.length) {
            setIsTyping(false);
            return;
        }

        const line = terminalLines[currentLine];

        if (line.type === 'command') {
            // Type commands character by character
            if (currentChar < line.text.length) {
                const timeout = setTimeout(() => {
                    setVisibleLines((prev) => {
                        const updated = [...prev];
                        if (updated.length <= currentLine) {
                            updated.push({ ...line, text: '' });
                        }
                        updated[currentLine] = {
                            ...line,
                            text: line.text.substring(0, currentChar + 1),
                        };
                        return updated;
                    });
                    setCurrentChar((c) => c + 1);
                }, 18 + Math.random() * 12);
                return () => clearTimeout(timeout);
            } else {
                // Command fully typed, move to next line
                const timeout = setTimeout(() => {
                    setCurrentLine((l) => l + 1);
                    setCurrentChar(0);
                }, 150);
                return () => clearTimeout(timeout);
            }
        } else {
            // Output lines appear instantly (fast reveal)
            const timeout = setTimeout(() => {
                setVisibleLines((prev) => [...prev, line]);
                setCurrentLine((l) => l + 1);
                setCurrentChar(0);
            }, line.text === '' ? 30 : 35);
            return () => clearTimeout(timeout);
        }
    }, [currentLine, currentChar]);

    useEffect(() => {
        if (terminalRef.current) {
            terminalRef.current.scrollTop = terminalRef.current.scrollHeight;
        }
    }, [visibleLines]);

    const handleSkip = () => {
        setVisibleLines(terminalLines);
        setCurrentLine(terminalLines.length);
        setIsTyping(false);
    };

    return (
        <div className={`${styles.page} container`}>
            <div className={styles.header}>
                <h1 className="section-title">
                    <span className="accent">~/</span>myself
                </h1>
                <p className={styles.subtitle}>
                    Offensive Security Consultant — Breaker of things, builder of tools.
                </p>
            </div>

            <div className={styles.terminal}>
                <div className={styles.terminalBar}>
                    <div className={styles.dots}>
                        <span className={styles.dot} style={{ background: '#ef4444' }} />
                        <span className={styles.dot} style={{ background: '#eab308' }} />
                        <span className={styles.dot} style={{ background: '#22c55e' }} />
                    </div>
                    <span className={styles.terminalTitle}>h4ss@kali:~</span>
                    {isTyping && (
                        <button className={styles.skipBtn} onClick={handleSkip}>
                            Skip ↵
                        </button>
                    )}
                </div>

                <div className={styles.terminalBody} ref={terminalRef}>
                    {visibleLines.map((line, i) => (
                        <div
                            key={i}
                            className={`${styles.line} ${styles[line.type]}`}
                        >
                            {line.text}
                        </div>
                    ))}
                    {isTyping && <span className={styles.cursor}>▌</span>}
                </div>
            </div>

            <div className={styles.actions}>
                <a href="/cv.pdf" download className="btn btn-primary">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                        <polyline points="7 10 12 15 17 10" />
                        <line x1="12" y1="15" x2="12" y2="3" />
                    </svg>
                    Download Full CV
                </a>
                <a href="mailto:hassan.zabatt@epitech.eu" className="btn btn-outline">
                    Contact Me
                </a>
            </div>
        </div>
    );
}
