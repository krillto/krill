---
name: krill-connectors
description: GitHub repositories, issues, PRs, and notifications
framework: openclaw
generated_by: "@krillto/krill"
connectors:
  - github
---

# GitHub Connector

## GitHub `github`

Base URL: https://api.github.com
Auth: oauth2

### Reads

#### Read: `notifications`

List your notifications

- Method: GET
- Path: /notifications
- Params: all: {"type":"boolean","default":false,"description":"Show all or only unread"}; since: {"type":"datetime","optional":true}; per_page: {"type":"integer","default":30,"max":100}
- Returns: ["id","reason",{"subject":{"title":null,"url":null,"type":null}},{"repository":{"full_name":null,"url":null}},"updated_at","unread"]

#### Read: `starred_repos`

List your starred repositories

- Method: GET
- Path: /user/starred
- Params: sort: {"type":"string","enum":["created","updated"],"default":"created"}; per_page: {"type":"integer","default":30}
- Returns: ["id","full_name","description","stargazers_count","language","html_url"]

#### Read: `repo_issues`

List issues for a repository

- Method: GET
- Path: /repos/{owner}/{repo}/issues
- Params: state: {"type":"string","enum":["open","closed","all"],"default":"open"}; labels: {"type":"string","optional":true,"description":"Comma-separated label names"}; sort: {"type":"string","enum":["created","updated","comments"],"default":"created"}; per_page: {"type":"integer","default":30}
- Returns: ["number","title","state","body",{"user":{"login":null}},{"labels":[{"name":null,"color":null}]},"created_at","updated_at"]

#### Read: `pull_requests`

List pull requests for a repository

- Method: GET
- Path: /repos/{owner}/{repo}/pulls
- Params: state: {"type":"string","enum":["open","closed","all"],"default":"open"}; sort: {"type":"string","enum":["created","updated","popularity"],"default":"created"}; per_page: {"type":"integer","default":30}
- Returns: ["number","title","state","draft",{"user":{"login":null}},"created_at","updated_at"]

#### Read: `repo_contents`

Read file contents from a repository

- Method: GET
- Path: /repos/{owner}/{repo}/contents/{path}
- Params: ref: {"type":"string","optional":true,"description":"Branch, tag, or commit SHA"}
- Returns: ["name","path","sha","type","content","encoding"]

#### Read: `repository`

Fetch repository metadata

- Method: GET
- Path: /repos/{owner}/{repo}
- Returns: ["id","full_name","description","private","default_branch","language","stargazers_count","html_url"]

#### Read: `issue_comments`

List comments on an issue or PR

- Method: GET
- Path: /repos/{owner}/{repo}/issues/{issue_number}/comments
- Params: per_page: {"type":"integer","default":30}
- Returns: ["id","body",{"user":{"login":null}},"created_at"]

#### Read: `branch_list`

List branches for a repository

- Method: GET
- Path: /repos/{owner}/{repo}/branches
- Params: per_page: {"type":"integer","default":30}
- Returns: ["name",{"commit":{"sha":null}},"protected"]

#### Read: `commit_history`

List commits for a repository

- Method: GET
- Path: /repos/{owner}/{repo}/commits
- Params: sha: {"type":"string","optional":true,"description":"Branch or commit SHA"}; per_page: {"type":"integer","default":30}
- Returns: ["sha",{"commit":{"message":null,"author":null}},{"author":{"login":null}},"html_url"]

#### Read: `workflow_runs`

List workflow runs for a repository

- Method: GET
- Path: /repos/{owner}/{repo}/actions/runs
- Params: branch: {"type":"string","optional":true}; per_page: {"type":"integer","default":30}
- Returns: ["total_count",{"workflow_runs":[{"id":null,"status":null,"conclusion":null,"html_url":null,"created_at":null}]}]

#### Read: `releases`

List releases for a repository

- Method: GET
- Path: /repos/{owner}/{repo}/releases
- Params: per_page: {"type":"integer","default":20}
- Returns: ["id","tag_name","name","draft","prerelease","html_url"]

#### Read: `search_repositories`

Search public repositories

- Method: GET
- Path: /search/repositories
- Params: q: {"type":"string","required":true,"description":"Search query"}; sort: {"type":"string","enum":["stars","forks","updated"],"optional":true}; per_page: {"type":"integer","default":10}
- Returns: ["total_count",{"items":[{"full_name":null,"description":null,"stargazers_count":null,"language":null,"html_url":null}]}]

### Actions

#### Action: `create_issue`

Create a new issue in a repository

- Method: POST
- Path: /repos/{owner}/{repo}/issues
- Risk: medium
- Params: title: {"type":"string","required":true}; body: {"type":"string","optional":true}; labels: {"type":"array","items":"string","optional":true}; assignees: {"type":"array","items":"string","optional":true}

#### Action: `close_issue`

Close an existing issue

- Method: PATCH
- Path: /repos/{owner}/{repo}/issues/{issue_number}
- Risk: medium
- Params: state: {"type":"string","const":"closed"}; state_reason: {"type":"string","enum":["completed","not_planned"],"default":"completed"}

#### Action: `create_comment`

Add a comment to an issue or PR

- Method: POST
- Path: /repos/{owner}/{repo}/issues/{issue_number}/comments
- Risk: low
- Params: body: {"type":"string","required":true}

#### Action: `merge_pull_request`

Merge an open pull request

- Method: PUT
- Path: /repos/{owner}/{repo}/pulls/{pull_number}/merge
- Risk: high
- Params: commit_title: {"type":"string","optional":true}; merge_method: {"type":"string","enum":["merge","squash","rebase"],"default":"merge"}

#### Action: `create_branch`

Create a new branch from an existing commit SHA

- Method: POST
- Path: /repos/{owner}/{repo}/git/refs
- Risk: medium
- Params: ref: {"type":"string","required":true,"description":"refs/heads/branch-name"}; sha: {"type":"string","required":true}

#### Action: `dispatch_workflow`

Dispatch a GitHub Actions workflow

- Method: POST
- Path: /repos/{owner}/{repo}/actions/workflows/{workflow_id}/dispatches
- Risk: medium
- Params: ref: {"type":"string","required":true}; inputs: {"type":"object","optional":true}

#### Action: `create_release`

Create a repository release

- Method: POST
- Path: /repos/{owner}/{repo}/releases
- Risk: medium
- Params: tag_name: {"type":"string","required":true}; name: {"type":"string","optional":true}; body: {"type":"string","optional":true}; draft: {"type":"boolean","default":false}

#### Action: `delete_repo`

Delete a repository (DANGEROUS)

- Method: DELETE
- Path: /repos/{owner}/{repo}
- Risk: critical

### Triggers

#### Trigger: `push`

Triggered when code is pushed to a repository

- Event: push
- Returns: ["ref",{"commits":[{"id":null,"message":null,"author":null,"timestamp":null}]},{"repository":{"full_name":null}},{"pusher":{"name":null,"email":null}}]

#### Trigger: `issue_opened`

Triggered when a new issue is created

- Event: issues
- Filter: {"action":"opened"}
- Returns: [{"issue":{"number":null,"title":null,"body":null,"user":null}},{"repository":{"full_name":null}}]

#### Trigger: `issue_closed`

Triggered when an issue is closed

- Event: issues
- Filter: {"action":"closed"}
- Returns: [{"issue":{"number":null,"title":null,"state":null,"closed_at":null}},{"repository":{"full_name":null}}]

#### Trigger: `pull_request_opened`

Triggered when a new PR is created

- Event: pull_request
- Filter: {"action":"opened"}
- Returns: [{"pull_request":{"number":null,"title":null,"body":null,"head":null,"base":null,"user":null}},{"repository":{"full_name":null}}]

#### Trigger: `pull_request_merged`

Triggered when a PR is merged

- Event: pull_request
- Filter: {"action":"closed","merged":true}
- Returns: [{"pull_request":{"number":null,"title":null,"merged_at":null,"merged_by":null}},{"repository":{"full_name":null}}]

#### Trigger: `star_created`

Triggered when someone stars the repository

- Event: star
- Filter: {"action":"created"}
- Returns: [{"sender":{"login":null}},{"repository":{"full_name":null}},"starred_at"]

