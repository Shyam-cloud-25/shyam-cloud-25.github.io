# Shyam Singh Bhadauria, DevSecOps Engineer

**Website: https://shyam-cloud-25.github.io**

Five client projects on Azure, AWS and Microsoft 365. Each one has a video, the architecture, the problems solved and the results.

## How this website is published

Every change goes through [one pipeline](.github/workflows/publish.yml). If a check fails, nothing is published.

| Step | Tool | What it does |
| --- | --- | --- |
| 1 | Gitleaks | Looks for secrets in every commit |
| 2 | Checkov | Checks the settings of the pipeline itself |
| 3 | Python script | Checks links, pictures, file sizes and HTTPS |
| 4 | GitHub Pages | Publishes the `site` folder from the `main` branch |

- **No stored passwords.** GitHub Pages accepts a short-lived sign-in token (OIDC) from the pipeline.
- **Least privilege.** The pipeline starts with no permissions, and each job gets only what it needs.
- **Pinned versions.** Every action is fixed to one commit, and the Gitleaks download is checked against its checksum.

## Run it on your computer

```bash
python3 -m http.server 8000 --directory site
```

Then open http://localhost:8000.

## Credits

Client environments are confidential, so the screens are recreated with project names. Portal pages are adapted from Microsoft Learn and GitHub Docs under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). The fonts are Mona Sans and JetBrains Mono, both under the SIL Open Font License 1.1. Product logos belong to their owners.
