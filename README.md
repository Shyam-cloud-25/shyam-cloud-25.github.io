# Shyam Singh Bhadauria, DevSecOps Engineer

**Website: https://shyam-cloud-25.github.io**

Five client projects on Azure, AWS and Microsoft 365. Each one has a video, the architecture, the problems solved and the results.

For DevSecOps, development or deployment work, please contact me: [shyambhadauria1912@gmail.com](mailto:shyambhadauria1912@gmail.com), +91 78693 42153, [LinkedIn](https://www.linkedin.com/in/shyam-singh-bhadauria/).

## How this website is built

Plain HTML, CSS and JavaScript. No framework, no build step, no tracking and no cookies. GitHub Pages publishes the `main` branch.

Every change is scanned by [one pipeline](.github/workflows/security-checks.yml):

| Tool | What it does |
| --- | --- |
| Gitleaks | Looks for secrets in every commit |
| Checkov | Checks the settings of the pipeline itself |
| Python script | Checks links, pictures, file sizes and HTTPS |

- **Least privilege.** The pipeline starts with no permissions, and each job may only read the code.
- **Pinned versions.** Every action is fixed to one commit, and the Gitleaks download is checked against its checksum.

## Run it on your computer

```bash
python3 -m http.server 8000
```

Then open http://localhost:8000.

## Credits

Client environments are confidential, so the screens are recreated with project names. Portal pages are adapted from Microsoft Learn and GitHub Docs under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). The fonts are Mona Sans and JetBrains Mono, both under the SIL Open Font License 1.1. Product logos belong to their owners.
