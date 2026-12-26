---
title: Branches and releases
summary: Staging branches, release candidates, the rc site and final releases.
order: 65
group: Project
---
Folding Table ([foldingtablegames/cards](https://github.com/foldingtablegames/cards)) is built on one development branch per upcoming version and ships through one staging branch per version. Release candidates from that branch are deployed to [rc.foldingtable.cards](https://rc.foldingtable.cards) for testing, and only a finished candidate is merged into `main` as a release.

## Branches
| Branch | What it holds | Who merges into it |
| --- | --- | --- |
| `main` | Released code only. Every commit on `main` is a release. | A pull request from the staging branch, once a candidate is approved |
| `staging/vX.Y.Z` | The version being tested as release candidates | A pull request from `develop/vX.Y.Z`, then fixes found in candidates |
| `develop/vX.Y.Z` | Everything built so far for version `X.Y.Z`; its issues are in the `vX.Y.Z` [milestone](https://github.com/foldingtablegames/cards/milestones) | Pull requests from work branches |
| `develop/vX.Y.Z-<feature>` | One change, usually for one issue | You |

- **Open your pull request against the version's `develop/vX.Y.Z` branch**, never against `main`. That includes `claude/project-thread-…` branches. Several develop branches can be open at once, one per upcoming version; the issue's milestone says which one to use.
- Name work branches `develop/vX.Y.Z-<feature>`, for example `develop/v0.5.0-pyramid`. Git can't hold `develop/v0.5.0/pyramid` beside a branch named `develop/v0.5.0`, so the feature name follows a hyphen.
- There is one staging branch open at a time; it is listed on the repository's Branches page.
- Merge into `main` with a merge commit (not squash or rebase), so the candidate's tag stays in `main`'s history.

## Version numbers
Versions follow [semantic versioning](https://semver.org). While the version is below 1.0, a release with new games or features bumps the minor number (`0.2.0`), and a release with only fixes bumps the patch number (`0.2.1`).

The version lives in `VERSION` at the root of the repository, and in `app/pubspec.yaml` as `X.Y.Z+1`. On a staging branch both must name that branch's version before its first release candidate. Pull requests into a staging branch warn while they don't match.

## From develop to staging
When a version is ready for testing:

1. Make sure `staging/vX.Y.Z` exists. The Release workflow opens `staging/vX.Y.(Z+1)` after each release; rename it on the Branches page if the next version is a minor or major release.
2. Open a pull request from `develop/vX.Y.Z` into `staging/vX.Y.Z`, and bump `VERSION` and `app/pubspec.yaml` to `X.Y.Z` in it if they don't already say so.
3. Once it is merged, tag `vX.Y.Z-rc0` as below. From then on, fixes go into `staging/vX.Y.Z` directly, by pull request.

After each release, merge `main` into the develop branches that are still open, so later versions build on what shipped.

## Release candidates
A release candidate is a tag on a commit of the staging branch:

| Tag | Meaning |
| --- | --- |
| `vX.Y.Z-rc0` | The first build of the version, for initial staging tests |
| `vX.Y.Z-rc1` to `vX.Y.Z-rc9` | Beta builds, each after a round of fixes |
| `vX.Y.Z` | The final release, tagged automatically on `main` and deployed to foldingtable.cards |

Fixes found while testing a candidate go into the same staging branch, by pull request, and the next candidate is tagged from there. To tag a candidate:

```sh
git fetch origin
git tag -a v0.2.0-rc1 -m "Folding Table v0.2.0-rc1" origin/staging/v0.2.0
git push origin v0.2.0-rc1
```

## The rc site
Pushing a release candidate tag runs the [Deploy release candidate](https://github.com/foldingtablegames/cards/blob/main/.github/workflows/deploy-rc.yml) workflow:

1. It checks that the tag is on `staging/vX.Y.Z`, that `VERSION` there says `X.Y.Z`, and that `vX.Y.Z` isn't released yet.
2. It waits for the `staging` environment's wait timer (five minutes), so tags pushed back-to-back are batched: a newer tag cancels the older run, and only the newest candidate is built and deployed.
3. It then builds the image on GitHub's runners, pushes it to `ghcr.io/foldingtablegames/cards` as `rc` and as the tag's name, and deploys it to the CapRover app behind [rc.foldingtable.cards](https://rc.foldingtable.cards) through the `staging` environment.
4. It waits for `/api/health` to answer before it passes.

Merging into a staging branch deploys nothing by itself. Only a tag does.

CapRover pulls the image from GitHub's container registry, so the `ghcr.io/foldingtablegames/cards` package must be public, or CapRover needs a registry login for `ghcr.io` (Cluster > Docker Registry Configuration). Without either, CapRover accepts the deploy but fails to pull the image.

## Releasing
1. Tag the last candidate, let it deploy, and test it on the rc site.
2. Open a pull request from `staging/vX.Y.Z` into `main`. The **Release checks** workflow passes only if the head commit is tagged `vX.Y.Z-rcN`, `VERSION` says `X.Y.Z`, and the branch already contains everything on `main`. If you tag the candidate after opening the pull request, re-run the check.
3. Once the pull request is approved, merge it with a merge commit.
4. The [Release](https://github.com/foldingtablegames/cards/blob/main/.github/workflows/release.yml) workflow checks that the merged staging head is tagged `vX.Y.Z-rcN`, then tags the merge `vX.Y.Z`, publishes the GitHub release, and opens `staging/vX.Y.(Z+1)` from `main` for the next version, with `VERSION` bumped. If the next version is a minor or major release, rename that branch on GitHub's Branches page, which also retargets its open pull requests, and bump `VERSION` to match.
5. It then starts [Deploy production](https://github.com/foldingtablegames/cards/blob/main/.github/workflows/deploy-production.yml) on the `vX.Y.Z` tag, so the `production` environment only needs to allow release tags. That workflow waits for approval if the `production` environment requires a reviewer. It then takes the image of the last candidate, the build that was tested on the rc site, publishes it as `vX.Y.Z`, `prod` and `latest`, and deploys it to [foldingtable.cards](https://foldingtable.cards). To deploy a release again, run that workflow by hand, choosing the release tag under "Use workflow from" and entering it as the tag.

If the merged head is not a release candidate, the Release workflow fails without tagging anything. If a release stops partway, re-run the Release run: it keeps a tag already on the merge and only does what is missing (the GitHub release, the production deploy, the next staging branch).

## Images and environments
Every candidate and release is the same Docker image, tagged as it moves along:

| Ref | Image tags | CapRover app (environment) | URL |
| --- | --- | --- | --- |
| `vX.Y.Z-rcN` tags | `rc`, `vX.Y.Z-rcN` | rc app (`staging`) | https://rc.foldingtable.cards |
| `vX.Y.Z` releases | `latest`, `prod`, `vX.Y.Z` | `foldingtable` (`production`) | https://foldingtable.cards |

The image carries its version: the Dockerfile passes `VERSION` to the app and server, and the candidate's tag and commit (build args `FTG_BUILD` and `FTG_COMMIT`, set by the deploy workflows) to the app. The About screen shows them, and `/api/health` reports the server's. Development builds and copies on `rc.`, `beta.`, `dev.` or `staging.` hosts or localhost also show the build in a small label in the bottom-left corner; production, which runs the promoted candidate image unchanged, does not.

## Urgent fixes
If the live site needs a fix while the open staging branch holds unfinished work, open a branch `staging/vX.Y.(Z+1)` from `main` for the fix alone, release it the same way, and then merge `main` into the larger staging branch.
