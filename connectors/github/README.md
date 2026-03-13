# GitHub Connector

This connector packages common GitHub reads, actions, and webhook triggers for agent workflows.

- Start with `config.yaml` for auth and headers.
- Use `reads.yaml` for safe, read-only operations.
- Use `actions.yaml` for mutating operations, with `risk` guiding approval policy.
- Use `transform.ts` and `auth.ts` as your local customization layer.
