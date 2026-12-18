# TrouveTaprod

Plateforme de découverte musicale et de mise en relation entre artistes, beatmakers et arrangeurs. Marché prioritaire : Côte d'Ivoire.

## Documents de référence

Index : `web/doc/README.md`.

- `web/doc/product/mvp_v1.2.md` : **périmètre actuel**. En cas de contradiction, il l'emporte.
- `web/doc/product/livrables-poc.md` : livrables du POC et ordre de travail.
- `web/doc/product/decisions.md` : décisions du Product Owner.
- `web/doc/source/` : documents d'origine (vision : `cdc_v1.1.md`).

## Application

Le code du POC est dans `web/` (Next.js). Mode d'emploi : `web/README.md`.

## Équipe

L'utilisateur est le **Product Owner** : il valide les décisions métier.

| Agent | Rôle | Lit | Écrit dans |
|---|---|---|---|
| `luc` | Product Manager | `web/doc/` | `web/doc/product/` |
| `ony` | Marketing et Design | `web/doc/product/` | `web/doc/design/` |
| `yony` | Développement | `web/doc/product/`, `web/doc/design/` | `web/doc/tech/` (décisions techniques) |

Ordre de travail habituel : Luc → validation du Product Owner → Ony → Yony.

Les agents ne partagent pas leur contexte : tout ce qui doit passer de l'un à l'autre est écrit dans ces dossiers.
