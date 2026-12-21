# GitHub configuration for the playbook

Sections 1–5 describe how this repository uses GitHub. Pick the relevant
section and keep stronger existing protections. Confirm the repository,
default branch and required permissions before proposing a change.

For example, if a project already checks every PR, keep its working CI.
If you need a new check, propose it through the project's usual review
process. This playbook's `.github/workflows/check.yml` is an example for
maintaining this site and its documentation.

## 1. Set merge defaults

Open **Settings → General**.

| Section | Setting | Recommended value |
| --- | --- | --- |
| General | Template repository | Off unless this repository is itself a reusable template |
| Features | Issues | On |
| Pull Requests | Allow squash merging | On, with the pull request title as the default commit message |
| Pull Requests | Allow merge commits and Allow rebase merging | Both off |
| Pull Requests | Allow auto-merge | Off in every mode. Use direct PR merges only when permitted |
| Pull Requests | Automatically delete head branches | On |

Remote deletion leaves local branches and worktrees in place. Follow
[local cleanup](workflow.md#after-every-merge) after each merge.

## 2. Limit automation permissions

Under **Settings → Actions → General**, enable Actions. If you restrict
allowed actions, check which actions each job actually uses.

| Workflow | Actions to allow |
| --- | --- |
| PR checks | `actions/checkout` and `actions/setup-node` |
| Optional PR site build | Both above plus `actions/upload-artifact` |
| Optional Pages deployment | `actions/checkout`, `actions/setup-node`, `actions/upload-pages-artifact` and `actions/deploy-pages` |

This site uses `actions/setup-node` for its TypeScript checks and builds.
Keep action references pinned to the full commit SHAs in the workflows.

Under **Workflow permissions**, select
**Read repository contents and packages permissions**. Leave **Allow GitHub
Actions to create and approve pull requests** unchecked. Save the changes.

Keep fork PRs on read-only tokens without secrets. The playbook's `verify`
job needs only read access to contents. It needs no repository secrets.

Check existing workflows, **Settings → Pages** and any connected hosting
service for automatic deployments. If enabled, record the trigger, target
and a safe verification step in the project README. The guide deploys only after you enable Pages.

## 3. Enable security features

Under **Settings → Advanced Security**, enable the following where available.

- Dependency graph, Dependabot alerts and Dependabot security updates.
  Review security update PRs through the normal workflow.
- The playbook’s `.github/dependabot.yml` groups routine Actions updates and
  [sets a seven-day cooldown](engineering.md#before-adding-a-dependency).
  Review changes and keep actions pinned to full commit SHAs.
- Secret scanning and push protection to detect leaks and block supported
  secrets before they reach the repository.
- Private vulnerability reporting for public projects.

Availability depends on visibility, plan and organization policy. Note any
manual checks in the first PR. Do not change visibility or enable paid features without approval.

## 4. Protect the default branch

This repository runs **PR checks** on pull requests. Confirm that the
intended check succeeds on a real PR before configuring protection. If the check is missing, inspect the
Actions run and workflow permissions before making it mandatory.

In **Settings → Rules → Rulesets**, choose **New ruleset → New branch
ruleset** or edit the existing default-branch ruleset.

1. Name it `Default branch`, set enforcement to **Active**, leave the bypass
   list empty and target **Include default branch**.
2. Enable **Restrict deletions** and **Block force pushes**. Leave **Restrict
   updates** off so normal PR merges can proceed.
3. Enable **Require a pull request before merging**. Allow only **Squash**
   and require conversation resolution. Set approvals according to the
   [review policy](#choose-a-review-policy) below.
4. Enable **Require status checks to pass**. This repository requires
   `verify` from **GitHub Actions**. [Choose checks](adoption.md#choose-ci-checks-for-your-project)
   that match the project.
   Require branches to be up to date before merging. Keep long-running tests
   local and add evidence to the PR.
5. Save and confirm the ruleset is active on the default branch.

### Existing merge queues

This playbook assumes direct squash merges. If your repository requires a
merge queue, keep it and leave submission to the owner. The playbook’s
`verify` job also runs on `merge_group` so GitHub can check the queued result.
When adapting CI, confirm each required check runs on both PRs and merge
groups. Keep concurrent groups independent. See [GitHub’s merge queue guide](https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/configuring-pull-request-merges/managing-a-merge-queue).

### Choose a review policy

| Setting | 1 person | 2–5 people |
| --- | --- | --- |
| Required approvals | 0 | At least 1 independent human reviewer |
| Dismiss stale approvals on new commits | Optional | On |
| Require code-owner review | Off | Only with a maintained `CODEOWNERS` file and available reviewers |
| Who reviews | Owner in human-only, agent-test-author and human-supervised modes, independent agent otherwise | Another person who did not author or direct the change, in every mode |

In [agent-reviewed mode](autonomy.md#agent-reviewed-mode), also record explicit
human authorization of the reviewed commit. With a solo owner this can be
a direct instruction after reading the review summary. Keep all required
human reviews in place.

In [agent-merged mode](autonomy.md#agent-merged-mode), a human still assigns
each issue. The agent may merge within the owner's delegation after all
required reviews and checks. Keep GitHub auto-merge off.

Give each person their own account. Limit write access to
contributors who need it. Keep admin access with the designated maintainers.
Check that automated reviews cannot satisfy the only required human approval.
If the reviewer is unavailable, leave the PR open. With two people, the
reviewer should request fixes from the author to preserve independence.

PR authors cannot approve their own PRs. With zero required approvals,
anyone with write access can merge a passing PR. Keep access limited.
In either model, keep GitHub auto-merge off and follow the
[commit-matching merge procedure](workflow.md#merge-the-reviewed-revision).
If protection is unavailable, stay human-supervised.

If rulesets are unavailable, use **Settings → Branches** to configure equivalent
branch protection where supported. Otherwise document which rules rely on
manual review. Keep the same merge criteria.

## 5. Verify on the first PR

- [ ] The PR targets the default branch and shows the chosen job as required.
- [ ] The merge area shows only squash merging and the intended review rules.
- [ ] After an authorized merge, the issue linked with `Closes #…` closes
      and GitHub deletes the eligible same-repository task branch.
- [ ] Confirm local cleanup removed the task branch and worktree.

## PR builds and GitHub Pages

The `verify` job in `check.yml` runs automatically on PRs.
The separate site build (`pr-build.yml`) runs **only on
request** in this repository. Leave it optional in branch protection.

The manual build uses the same locked dependencies and `pnpm build` as
local development. Only `site/dist/` goes into the artifact.

1. Once the workflow is on the default branch, open **Actions → Build PR site
   → Run workflow**. Select the PR's branch in this repository and run it.
2. Check the run's commit against the PR head. Download `site-<commit SHA>`
   from **Artifacts** on that run. The download expires after three days.
3. Request another build only when needed. Pushing new commits does not
   rebuild the site. Treat downloaded PR code as untrusted.

### Publish the guide (optional)

The Pages workflow (`pages.yml`) stays inactive by default.
Confirm the site is suitable for public viewing before enabling it.

1. Select **Settings → Pages → GitHub Actions**. Restrict the `github-pages`
   deployment environment to `main`. Adjust the workflow and environment
   together if your default branch has another name.
2. Under **Settings → Secrets and variables → Actions → Variables**, set the
   repository variable `PAGES_ENABLED` to `true`.
3. Run **Publish guide** on `main` once, or wait for the next push to `main`.
   Check the deployment URL, illustrations and prompt builder. Follow the
   GitHub, library and practice links to confirm the repository, branch
   and section are correct. Each subsequent
   merge rebuilds the site from that branch. PR artifacts never deploy.
4. Remove the variable to stop future deployments. Unpublish the existing
   site separately in Pages settings if needed.

## Deployment and recovery

Skip this section for projects without a deployment. Keep deployment
credentials scoped to a trusted deployment job. PR checks must run without
them.

Before releasing, identify the last working revision and the command or
hosting control that restores it. After deployment, confirm the deployed
revision and check one affected user action without modifying live data.
If verification fails, report the failure and obtain approval before
redeploying a known good artifact or reverting through a PR. Verify again.
Document separate recovery steps for data migrations when applicable.
