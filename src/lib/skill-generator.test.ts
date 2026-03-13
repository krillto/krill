import { describe, expect, it } from "vitest";

import { loadConnectorDefinition } from "./registry.js";
import { generateWorkspaceSkillMarkdown } from "./skill-generator.js";

describe("skill generation", () => {
  it("renders a combined skill document with auth and risk details", async () => {
    const github = await loadConnectorDefinition("github");
    const gmail = await loadConnectorDefinition("gmail");

    const markdown = generateWorkspaceSkillMarkdown({
      framework: "openclaw",
      connectors: [
        { name: "github", definition: github },
        { name: "gmail", definition: gmail },
      ],
    });

    expect(markdown).toContain("framework: openclaw");
    expect(markdown).toContain("## GitHub `github`");
    expect(markdown).toContain("Auth: oauth2");
    expect(markdown).toContain("Risk: critical");
    expect(markdown).toContain("## Gmail `gmail`");
  });
});
