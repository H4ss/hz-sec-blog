---
title: "Ne croire que ce qui s'exécute : un LLM qui prouve ses vulnérabilités"
date: "2026-10-01"
tags: ["llm", "appsec", "offsec", "poc", "sandbox", "recherche", "injection"]
summary: "Un harnais LLM qui ne déclare une vulnérabilité « confirmée » que si un PoC déclenche un oracle déterministe en bac à sable — mesuré à budget égal contre l'analyse statique et un LLM aveugle au contexte."
draft: true
---

> Squelette d'article — version blog-first, formalisable ensuite pour SSTIC.
> Convention : prose FR, termes de code EN. Les sections `[À COMPLÉTER]` / `[RÉSULTATS HZL-43]` sont des trous à remplir.

**Accroche / abstract (à resserrer).** Passer de l'AppSec à l'OffSec —
code source → finding candidat → PoC reproductible — bute sur une étape chère et
peu fiable : transformer un soupçon en preuve. On présente un harnais qui traite
la **synthèse de PoC comme une porte de confirmation** : un finding n'est
`confirmed` que si un PoC déclenche un **oracle déterministe** en bac à sable.
Généralisé à plusieurs classes par un **contrat d'oracle** enfichable, mesuré à
budget égal contre l'analyse statique et un LLM aveugle au contexte.

---

## 1. Le problème : de l'AppSec à l'OffSec

- La chaîne code → finding → conditions d'exploitation → PoC → validation.
- L'étape coûteuse et incertaine = la **preuve d'exploitabilité**.
- Le piège central : confondre le *raisonnement* d'un modèle avec une *preuve
  d'exécution*. Notre invariant : seule l'exécution confirme.
- Question de recherche (falsifiable) : à budget égal, le conditionnement par le
  contexte convertit-il plus de findings en PoC reproductibles et rejette-t-il
  plus de faux positifs que (a) le statique seul et (b) un LLM aveugle ?

## 2. État de l'art *(→ HZL-45, HZL-47)*

- Pipelines à agents étroits + désaccord + verrou d'accessibilité (Glasswing ;
  `evilsocket/audit` ; harnais de référence Anthropic) — souvent **crash-oracle,
  C/C++**.
- **Fuzzing / OSS-Fuzz / OSS-Fuzz-Gen** : bugs mémoire, oracle = crash sanitizer.
- **Contexte en graphe** : Code Property Graphs / Joern ; LLMxCPG (USENIX 2025) ;
  codebadger. « Lost in the Middle » : sélectionner > bourrer.
- **Notre positionnement** : classes d'**injection** (web) à oracle déterministe
  *non-crash* (callback / canari / sentinelle) — là où le crash-oracle ne
  s'applique pas. [À COMPLÉTER : différenciation précise + tableau comparatif]

## 3. Approche

- **Contrat d'oracle** enfichable (signal, forme de PoC, build/run, contrôle
  négatif) — le point d'extension multi-classe.
- **Le moteur de PoC = la porte de confirmation** : pas de `confirmed` sans PoC
  qui déclenche l'oracle ; le reste reste `unconfirmed`, seule une partie
  `refuted`.
- **Conditionnement par le contexte** (le levier étudié) + **retest** (rejeu +
  mutations bornées → fix inefficace / contournement / vérifié).
- Invariants : exécution ≠ preuve ; nonce par tentative ; contrôle négatif
  obligatoire ; code cible en bac à sable.

## 4. Implémentation

- Classes de départ : `os_command_injection` (CWE-78), `sql_injection`
  (CWE-89), `path_traversal` (CWE-22) ; signaux `oob_callback` / `canary_row` /
  `sentinel_file`.
- Cœur `verify` partagé ; CLI headless `--json` ; journal JSONL ; finding store
  (SQLite) ; record/replay (0 token en dev).
- **Bac à sable** : Docker + gVisor, egress restreint au sink, instance
  éphémère ; PoC générés exécutés uniquement là.
- Modèle : `qwen/qwen3-coder` (retenu au bake-off — 0 refus ; DeepSeek
  sur-refusait). [À COMPLÉTER : robustesse 2e modèle, HZL-46]

## 5. Protocole & résultats

- **Protocole** : 3 bras à budget égal — statique seul / LLM aveugle / moteur ;
  ablation contexte on/off ; **assertions d'intégrité** (tout `confirmed` = PoC
  non vide + contrôle négatif silencieux) ; répétitions ; versionnage complet.
- **Résultats préliminaires (labs)** : sur un corpus minuscule et propre, les
  trois bras saturent à précision/rappel 1.0 (null attendu) ; l'ablation montre
  le moteur (contexte ON) ~2× plus rapide jusqu'au PoC pour un coût/finding plus
  élevé — le compromis contexte, mesuré.
- **[RÉSULTATS HZL-43]** : cibles OSS réelles / paires CVE (contamination
  signalée) — précision du `confirmed` du moteur vs statique, coût-par-finding,
  temps-jusqu'au-PoC, analyse des échecs. *C'est ici que le signal différenciant
  apparaît.*

## 6. Limites & portée *(→ HZL-45)*

- **Frontière de la méthode oracle** : injections (oracle déterministe propre)
  vs classes dures (logique métier, races, IDOR à état, XSS à navigateur).
- Corpus initial petit et propre → validité externe limitée (adressée par HZL-43).
- Contamination des CVE publiques (à mesurer et signaler).

## 7. Conclusion & perspectives

- Ce qui tient : la confirmation par exécution comme filtre de précision,
  généralisée par contrat d'oracle.
- Pistes : taint dynamique-dans-statique (HZL-49) ; sélection de contexte en
  graphe pour gros codebases (HZL-44) ; cibles dockerisées réelles (HZL-48) ;
  taxonomie CWE (HZL-45) ; robustesse multi-modèles (HZL-46).

## Références *(à compléter avec liens)*

- Lost in the Middle (Liu et al., 2023) — arXiv:2307.03172
- Code Property Graphs / Joern ; LLMxCPG (USENIX Security 2025) ; codebadger
- OSS-Fuzz / OSS-Fuzz-Gen ; ARVO
- [À COMPLÉTER : Glasswing, audit, harnais Anthropic, agentic concolic S&P 2026]
