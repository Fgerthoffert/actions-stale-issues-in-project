<!-- markdownlint-disable MD041 MD033 -->
<p align="center">
  <img alt="ZenCrepesLogo" src="docs/zencrepes-logo.png" height="140" />
  <h2 align="center">Stale issues in project</h2>
  <p align="center">A GitHub Action to help you identify issues that haven't changed their status for a while</p>
</p>

---

<div align="center">

![Linter](https://github.com/fgerthoffert/actions-stale-issue-in-project/actions/workflows/linter.yml/badge.svg)
![CI](https://github.com/fgerthoffert/actions-stale-issue-in-project/actions/workflows/ci.yml/badge.svg)
![Check dist/](https://github.com/fgerthoffert/actions-stale-issue-in-project/actions/workflows/check-dist.yml/badge.svg)
![CodeQL](https://github.com/fgerthoffert/actions-stale-issue-in-project/actions/workflows/codeql-analysis.yml/badge.svg)
![Coverage](./badges/coverage.svg)

</div>

---

# About

**Stale issues in project** is a GitHub Action that scans a GitHub Projects (V2) board and calculates how long each card (issue or pull request) has been sitting in its current status column. This helps teams spot blocked or forgotten work items before they become a problem.

## Features

- Connects to any GitHub Projects V2 board via the GraphQL API
- Filters cards using a customizable project query (e.g., `status:In Progress`)
- Computes the number of days each card has spent in its current status
- Generates a summary table in the workflow run (visible in the Actions UI)
- Exports the full card data as a JSON artifact for downstream processing

## Inputs

| Name                   | Required | Default | Description                                                                 |
| ---------------------- | -------- | ------- | --------------------------------------------------------------------------- |
| `github_token`         | **Yes**  | –       | A GitHub token with read access to the target project and its issues/PRs.   |
| `github_org`           | **Yes**  | –       | The organization (or user) that owns the project board.                     |
| `github_project_number`| **Yes**  | –       | The numeric ID of the GitHub Projects V2 board.                             |
| `project_query`        | No       | `""`    | Optional filter passed to the project items query (e.g., `status:Backlog`). |

## Outputs

| Name                  | Description                                                                                       |
| --------------------- | ------------------------------------------------------------------------------------------------- |
| `cards_json_path`     | Absolute filesystem path to the generated JSON snapshot containing all cards and stale metadata.  |
| `cards_json_artifact` | Name of the uploaded workflow artifact that stores the same JSON snapshot.                        |

You can reference these outputs in later steps via `${{ steps.<step_id>.outputs.<output_name> }}`.

## Usage

Add the action to a workflow file (e.g., `.github/workflows/stale-check.yml`):

```yaml
name: Stale Cards Report

on:
  schedule:
    - cron: '0 8 * * 1' # Every Monday at 08:00 UTC
  workflow_dispatch:

jobs:
  stale-report:
    runs-on: ubuntu-latest
    steps:
      - name: Check out repository
        uses: actions/checkout@v4

      - name: Run Stale Issues in Project
        id: stale
        uses: fgerthoffert/actions-stale-issues-in-project@v1
        with:
          github_token: ${{ secrets.PROJECT_TOKEN }}
          github_org: my-org
          github_project_number: 42
          project_query: 'status:"In Progress"'

      - name: Download artifact for further processing
        uses: actions/download-artifact@v4
        with:
          name: ${{ steps.stale.outputs.cards_json_artifact }}
          path: ./stale-data

      - name: Show local path
        run: echo "JSON stored at ${{ steps.stale.outputs.cards_json_path }}"
```

### Token Permissions

The `github_token` must have:

- **read** access to the organization or user project
- **read** access to issues and pull requests linked in the project

A fine-grained personal access token (PAT) with `project:read` and `issues:read` scopes, or a classic PAT with `repo` and `read:project` scopes, will work.

# How to Contribute

- Fork the repository
- Run `npm install`
- Rename `.env.example` to `.env`
- Update the `INPUT_` variables
- Make your changes
- Run `npx local-action . src/main.ts .env`
- Run `npm run bundle`
- Run `npm test`
- Submit a PR to this repository, detailing your changes

More details about GitHub TypeScript actions are
[available here](https://github.com/actions/typescript-action)