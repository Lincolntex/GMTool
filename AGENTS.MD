# AGENTS.md

## Git workflow

1. For each distinct change, create a new branch before making the change.
2. When the change is complete, commit and push the branch and open a pull request targeting `main`.
3. Keep each branch and pull request focused on one distinct change.

## Access and credentials

- If a task needs a login, credential, token, account, or permission you do not have, stop and flag it to the user so the real environment can be fixed. Do not build another test environment, create another account, or substitute a local stand-in.
- App-owned credentials are the exception. Use the app's own logins, such as the GM passphrase in `.env`, and start an extra session when that is what testing the app needs. Never create a new account for an external service.

## Plane work tracking

- Every change requires a Plane work item in the `gmtool` project (https://plane.ldlabs.diy/gm-tool) before work begins, and the change must be logged in that work item: what changed, the branch, the commit, and the pull request.
