# TrouveTaprod

Plateforme de découverte musicale et de mise en relation entre artistes, beatmakers et arrangeurs. Marché prioritaire : Côte d'Ivoire.

## Documents de référence

Index : `doc/README.md`.

- `doc/product/mvp_v1.2.md` : **périmètre actuel**. En cas de contradiction, il l'emporte.
- `doc/product/livrables-poc.md` : livrables du POC et ordre de travail.
- `doc/product/decisions.md` : décisions du Product Owner.
- `doc/source/` : documents d'origine (vision : `cdc_v1.1.md`).

## Application

Le code du POC est dans `web/` (Next.js). Mode d'emploi : `web/README.md`.

## Équipe

L'utilisateur est le **Product Owner** : il valide les décisions métier.

| Agent | Rôle | Lit | Écrit dans |
|---|---|---|---|
| `luc` | Product Manager | `doc/` | `doc/product/` |
| `ony` | Marketing et Design | `doc/product/` | `doc/design/` |
| `yony` | Développement | `doc/product/`, `doc/design/` | `doc/tech/` (décisions techniques) |

Ordre de travail habituel : Luc → validation du Product Owner → Ony → Yony.

Les agents ne partagent pas leur contexte : tout ce qui doit passer de l'un à l'autre est écrit dans ces dossiers.
