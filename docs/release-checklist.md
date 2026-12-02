# First revival release checklist

Review date: 2026-09-14. Remote baseline: `03f28f9` on `revival`, plus local fixes.
This is a readiness review, not evidence that a release has been validated or
published. Recheck each item against the exact commit chosen for the tag.

## Confirmed findings to close

- [x] **ShellCheck correction:** the [baseline run](https://github.com/Pegasus8/piworker/actions/runs/34785604572)
  failed on ShellCheck SC2015 in `scripts/piworkerctl`. The local review replaces
  that conditional with explicit `if`; ShellCheck and all 14 installer tests pass
  on macOS and Ubuntu 22.04. A new remote CI run is still required after pushing.
- [x] **Mobile browser test:** the [preceding run](https://github.com/Pegasus8/piworker/actions/runs/34784573181)
  passed 32 tests and failed `web/e2e/node-playground.spec.ts:99`: reopening a node
  timed out because it was outside the viewport. A deterministic resize regression
  reproduced this locally; resizing now refits the graph. All 34 browser tests pass.
- [x] **Version identification:** `-version`/`--version` now reports the injected
  build version before config/database initialization. Make, CI and Docker publish
  pass the version; subprocess tests cover injection and no startup side effects.
- [x] **Health semantics:** an unhealthy closed store now returns HTTP 503, making
  HTTP-based installer/container checks fail correctly. The regression test failed
  before the correction and passes afterward.
- [x] **Pi execution:** the owner reported successful process and transient-systemd
  runs on `rpi4`, including flow execution, restart persistence and account recovery.
  See the supplied-output evidence in the [validation report](release-validation.md).
- [x] **Real install and reboot validation:** the owner supplied the complete
  `resume-report.json` from `rpi4`: all 17 checks passed, including install, failed
  update rollback, update, uninstall/reinstall, boot enablement and preserved
  session/data/flow execution after reboot. Packages were supplied locally.
- [x] Record the Pi OS and selected architecture; validate other advertised
  architectures too, or explicitly narrow support. The owner's Raspberry Pi 4
  ran the ARM64 (`aarch64`) package (reported 2026-11-14); ARMv7 and x86_64
  stay advertised as built but not tested on real devices (decided 2026-11-14).

## Launch gap review (2026-11-11)

Reviewed at `a5e2022` on `revival` (CI green for that commit: runs
[27](https://github.com/Pegasus8/piworker/actions/runs/42682905527) and
[28](https://github.com/Pegasus8/piworker/actions/runs/42682919812)). The code
is feature-complete for a first release; what remains is validation of the
candidate, publication and repository housekeeping. In order:

**Blocking the release**

- [x] The first publication is a **prerelease** (decided 2026-11-11). It is
  the only way to exercise the installer's real download path before a stable
  release moves `latest`. The tag workflow now drafts a tag with a hyphen as a
  prerelease, and the README documents installing by tag.
- [x] Choose the version number: **`v1.0.0-beta.1`** (decided 2026-11-14).
  The only earlier tag is `v0.1.0-alpha.1` (2020), so it sorts after it.
  `v1.0.0-beta.1` was published on 2026-11-15. **`v1.0.0-beta.2`** was
  prepared the same day but never tagged; decided 2026-11-18: it is the
  next prerelease and carries everything since beta.1 (LLM nodes, error
  port, numbered schema migrations), tagged from `master` after
  `revival` merges. `v1.0.0-beta.2` was published on 2026-12-01. The
  GitHub notes of both betas are their CHANGELOG sections (the generated
  ones compared against the 2020 release).
- [ ] Run every unchecked item under [Candidate validation](#candidate-validation)
  against the tagged commit: archives and checksums, the six bridge binaries,
  `scripts/smoke_container.py`, the agent authoring smoke test, browser setup
  and editing on the Pi. 2026-11-14: everything but the Pi browser check and
  the draft's own assets passed on the candidate
  ([report](release-validation.md#v100-beta1-candidate-validation--2026-11-14)).
  2026-11-18, beta.2 candidate (`a423579` plus documentation): the same
  checks passed, plus an update from the published beta.1's data
  ([report](release-validation.md#v100-beta2-candidate-validation--2026-11-18)).
  Still open: the draft's assets, ARM images under emulation, and the Pi
  (update from beta.1, browser setup and editing). beta.2 was published
  on 2026-12-01 with these open; they now run against the published
  release's assets and image. 2026-12-01: the owner updated the Pi from
  beta.1 with `sudo piworkerctl update v1.0.0-beta.2` without problems, and
  `ghcr.io/pegasus8/piworker:v1.0.0-beta.2` is pullable anonymously for
  amd64, arm64 and arm/v7
  ([report](release-validation.md#v100-beta2-publication-and-pi-update--2026-12-01)).
  2026-12-02: the published assets (checksums, archive members, the six
  bridges), the agent authoring smoke test with the published binaries and
  `smoke_container.py` against the published image passed
  ([report](release-validation.md#v100-beta2-published-artifacts--2026-12-02)).
  Only the Pi's browser setup and editing remain.
- [x] Hardware nodes (GPIO Edge/Write, I2C Read, DS18B20) have no recorded run
  on a real Pi: they ship marked **experimental** (decided 2026-11-11) in the
  editor's node list and documentation card, the node reference, the README,
  the user guide and the release notes. Drop the mark once each is validated.
- [x] Record the Pi OS and architecture already validated and decide on the
  other advertised CPUs (ARMv7, x86_64): validate or narrow the claim.
  Decided 2026-11-14: the Pi 4 ran ARM64; ARMv7 and x86_64 are still built
  and advertised, and the README, the user guide and the release notes say
  they have not been tested on real devices.
  x86_64: the automated checks passed natively on 2026-11-11
  ([report](release-validation.md#x86_64-native-validation--2026-11-11));
  the systemd installer and a reboot remain to be run on a real PC.
- [x] Migration from the 2020 release is **not supported** (decided
  2026-11-11); the README, the user guide and the release notes say so.

**Blocking the announcement**

- [x] Nothing a new user can follow worked until a release existed. Since
  2026-12-01 the by-tag commands of the README and the user guide resolve
  to `v1.0.0-beta.2` and its image; `releases/latest` and the image's
  `latest` tag stay unresolved until the first stable release (the 2020
  alpha is marked as a prerelease).
- [x] PR #288 (`revival` → `master`) merged on 2026-11-18 with a merge
  commit (`42731bd`), tagged `v1.0.0-beta.2`. The 30 Dependabot pull
  requests against the removed `webui/frontend` and old Go modules
  (#251–#286) and the 2021 PR #250 were closed; `revival` is retired.
- [ ] After publication, remove the prepublication notices from the README and
  from `docs/guide/getting-started.md`, and rerun their commands on a fresh
  machine.

**Housekeeping worth doing before announcing**

- [x] Triaged the 29 open issues from 2019–2021 (2026-11-11). Closed 20, each
  with a note: 16 delivered by the revival (#1, #22, #43, #58, #65, #80, #81,
  #89, #91, #93, #137, #165, #166, #167, #169, #175) and 4 that only applied to
  the 2020 code (#113, #159, #164, #176). Nine stay open because they are
  still valid: #92 and #168 (node ideas), #112 (user management), #128
  (automatic backups), #129 (automatic updates), #170 (design, theme choice),
  #171 (accessibility), #172 (translations) and #249 (files created relative
  to the working directory).
- [x] [`SECURITY.md`](../SECURITY.md) asks for reports through GitHub's
  private vulnerability reporting.
- [x] Enable **Private vulnerability reporting** in the repository settings
  (Settings → Advanced Security); without it the link in `SECURITY.md` does
  not accept reports. Enabled (checked 2026-12-01).
- [x] `make fmt-check`, `make fmt` and the pre-commit hook use the `gofmt` of
  the Go version in `go.mod` instead of the first one on `PATH`.

**Documentation (done in this review)**

- [x] User guide under [`docs/guide`](guide/README.md): getting started with
  screenshots, concepts, recipes, AI agents step by step, troubleshooting.
- [x] Node reference generated from the registry and kept current by
  `TestNodeReferenceDocIsCurrent`.
- [x] README: links to the guide, the node names shown in the editor, the
  endpoints missing from the API reference (import/export/duplicate, manual
  injection, runs and events, flow variables, node test, metrics), and the
  claim that `/api/node-types` returns `risk` (it does not).
- [ ] The README is still about 1,400 lines of mixed user, operator and
  developer reference. After the release, move configuration, HTTPS and the
  AI agents reference into `docs/` and keep the README as an overview.

**Known limits to state, not to fix, for this release**

Secrets are not encrypted inside the database (decided in ADR-0030: the
database file is kept private and full-disk encryption is recommended); one
administrator per installation. Server texts (node documentation, API
errors) stay in English while the interface is English and Spanish. See
[TODO](../TODO.md).

Since the review: variables, connections and secrets can be exported and
restored (secret values encrypted, ADR-0031); an undefined secret in an
optional credential is a deploy warning (ADR-0028); the editor shows each
node's risk; MQTT nodes take named connections (ADR-0029).

See the [local validation report](release-validation.md) for completed checks,
environment limits and generated packages, and the
[Pi checklist](raspberry-pi-validation.md) for the owner's final hardware validation.

## Documentation and compatibility

- [x] Describe native installation/update/uninstall, retained data and supported CPUs.
- [x] Correct the standalone archive executable name and document checksum verification.
- [x] Explain native service account recovery, stopped-database backup and manual restore.
- [x] Clarify that bootstrap credentials are optional and shell exports do not
  configure the native systemd service.
- [x] Prepare [release notes](../CHANGELOG.md), including HTTP, secret storage and
  legacy migration limitations.
- [x] Update the release notes for native HTTPS (ADR-0011): HTTPS on 8443 with a
  local CA trusted once per device, 8080 redirecting (health, CA download and
  webhooks served directly), `piworkerctl tls on|off`, and configurations with a
  lone `addr = ":8080"` refused at start (move to `addr = ":8443"`,
  `http_addr = ":8080"`). The HTTP-only limitation no longer applies.
- [x] Update the release notes for the AI agents work (ADR-0009…0023): agent
  tokens and tools, authoring through drafts, the agent deploy levels, versions and
  rollback, the bridge, and the behaviour changes under "Compatibility and limits".
- [x] Choose the version (`v1.0.0-beta.1`); add the date when publishing. The first
  publication is a prerelease: a `v*` tag with a hyphen is drafted with the
  prerelease flag. Still review the flag on the draft before publishing.
- [x] Migration from the old 2020 release is not supported; the notices say so.
- [x] Provide a task-oriented [user guide](guide/README.md) besides the README
  reference, with a node reference generated from the registry.
- [ ] After the first compatible stable release is public, update the prepublication
  notices in the README and the user guide and verify its download commands from a fresh machine.

Native HTTPS is implemented: a local CA generated on first start, automatic
server-certificate renewal, the "Trust this device" page and `piworkerctl tls`
([ADR-0011](adr/0011-native-https-with-local-ca.md), [operations](operations.md#https-and-the-local-ca)).
Encrypted-at-rest secrets and the remaining secret features tracked in
[TODO](../TODO.md) are deferred capabilities, not implemented features to
advertise in this release. Review whether the stated limits fit the intended
audience before choosing stable status.

## Candidate validation

- [x] Record green Go formatting/vet/race tests, frontend unit/type/build/browser
  tests, installer tests, all Linux CGO builds and multi-platform Docker builds
  for the candidate commit (locally on 2026-11-14, see the report; CI on the tag
  repeats them). The tag workflow runs these before creating the draft.
- [x] Refresh dependency checks against the candidate and record results
  (2026-11-14: Go, x/net, follow-redirects and the Alpine image updated). The
  [dependency audit](dependency-audit.md) is a dated snapshot, not an ongoing gate;
  native SQLite and container OS scanning were outside its scope.
- [x] Inspect all three archives: `piworker-linux-<arch>` and `piworkerctl` must
  be present (passed on a local build of the candidate; 2026-12-02 on the
  published beta.2 assets). Verify their entries in `SHA256SUMS`, and the standalone manager entry.
- [x] Check the six bridge binaries in the draft (local build and the stdio
  checks against the candidate passed on 2026-11-14; 2026-12-02 on the
  published beta.2 assets, run against the published server; Claude Desktop
  itself not used), `piworker-mcp-linux-amd64`,
  `-linux-arm64`, `-linux-armv7`, `-darwin-amd64`, `-darwin-arm64` and
  `-windows-amd64.exe`, against their `SHA256SUMS` entries; `--version` must print
  the tag. Run one against the candidate (`--url https://…:8443/mcp --token-file …
  --ca-fingerprint …`) from Claude Desktop or `claude mcp add`, following
  [cmd/piworker-mcp/README.md](../cmd/piworker-mcp/README.md): `tools/list` answers,
  a wrong `--ca-fingerprint` stops it before any request, and a token file readable
  by others is refused.
- [x] Run the agent authoring smoke test below against the candidate
  (2026-11-14, all six steps).
- [x] On the owner's Pi, test the real local-package installer lifecycle, failed
  update recovery, reboot and preserved session/variables/flow execution.
- [ ] Complete browser setup/editing and hardware checks on the Pi. Secret
  persistence across the real installer lifecycle is not asserted by this kit;
  the earlier isolated runner covered secret-name persistence across restart.
- [x] Run `scripts/smoke_container.py` against the candidate image (2026-11-14:
  amd64, arm64 and arm/v7, the last two emulated): HTTPS on 8443
  verified with the CA from the data volume, plain-HTTP health and CA download on 8080.
- [x] Test anonymous container pull, first setup and persistent data after recreation
  (2026-12-02: `v1.0.0-beta.2` pulled without credentials, amd64 through
  `smoke_container.py`; arm64 and arm/v7 manifests present).
  Published-image checks happen after publication; do not announce image availability
  until the image workflow succeeds.

Draft assets are not anonymously downloadable. Before publication, download them
as a maintainer for archive/binary checks. For the installer's real GitHub download
path, use a published prerelease with an explicit version on a test device; a
prerelease does not exercise the stable `latest` link. Final stable-link checks
must be completed after stable publication and before announcing availability.

### Agent authoring smoke test

On the candidate with HTTPS on, `[mcp] enabled = true` and `author_enabled = true`,
from Claude Code or the bridge (see the README's
[AI agents](../README.md#ai-agents-mcp) section and
[design §10](design/mcp.md#10-authoring-and-agent-deploy)):

1. As the admin, save and deploy a flow **Manual Inject → Transform → HTTP Request**
   (POST to a fixed `https://` URL you control, no secrets). Set **Agent deploy** to
   **Low-risk flows** (password), then create a token with `read`, `author` and
   `deploy`. `tools/list` shows the read, author and deploy tools; `prompts/list`
   shows `diagnose_flow` and `author_flow`.
2. **Draft and approve.** The agent reads the flow (`pw_get_flow`), checks a
   Transform expression change with `pw_validate_flow` (`flowId` and the ops),
   saves it with `pw_save_draft` (`baseVersion` = the version it read; a draft
   with errors is refused, so a saved one is valid), sees its own expression in
   `pw_get_draft` and runs it with `pw_dry_run {draftId}` (the HTTP Request is a
   stub listed in `wouldExecute`; nothing is sent). The draft appears under
   **Agents → Drafts** with a badge. Approve it: the running flow is redeployed, and
   **History** lists the new version as approved, from the draft.
3. **Low refuses a destination change.** The agent saves a draft that changes the
   HTTP Request URL to another host and calls `pw_deploy_flow {flowId, draftId}`:
   refused (`forbidden`) naming `destination_changed` and `new_host`, without the
   URL; the flow keeps running the approved version and the draft stays waiting.
   Reject it with a reason; `pw_get_draft` shows the reason.
4. **Agent deploy and rollback.** The agent saves another Transform change and
   deploys it with `pw_deploy_flow {flowId, draftId}` (allowed at low). The flow
   card and the editor show **Deployed by agent** with the token's name and
   **Changed by agent**; **History** marks the version as not approved. **Roll back
   to version N** restores the approved version as a new version, redeploys it, and
   both marks are gone.
5. **Optimistic saves.** Stop the flow and open it in two editor tabs; save a change
   in one. Saving in the other answers 409 and offers **Reload**, without
   overwriting.
6. **Agents → Audit** lists the agent's `pw_save_draft` and `pw_deploy_flow` calls,
   the refused one included. Set **Agent deploy** back to **Off**: the deploy tools
   leave `tools/list` and `pw_deploy_flow` is refused.

## Publication sequence

1. Select the candidate commit on `master` and obtain green CI. Both workflows
   and the manager must exist in the commit being tagged.
2. Choose the release version, finalize the notes, push a `v*` tag at that commit,
   and wait for the draft-release job to succeed.
3. Review draft assets, notes and prerelease/latest settings. Publish the draft
   manually through GitHub with a maintainer account. This triggers `Publish image`;
   publication through a workflow's `GITHUB_TOKEN` will not trigger another workflow.
4. Verify the GHCR job and all advertised image platforms; make the package public
   for anonymous pulls. A failed image build does not retract the GitHub release.
5. Verify public asset downloads/checksums and install/update on a fresh machine.
   For a stable release, verify both GitHub's latest installer and GHCR `latest`.
6. Update the release checklist with links to actual evidence and publish the
   user-facing announcement only after the advertised artifacts work.

The default branch `master` holds the revived code and its workflows since
2026-11-18. The tag-based `release` event uses the tagged commit. Manual `workflow_dispatch` availability does require the workflow on the
default branch. See GitHub's [event reference](https://docs.github.com/en/actions/reference/workflows-and-actions/events-that-trigger-workflows#release)
and [token-trigger rules](https://docs.github.com/en/actions/how-tos/write-workflows/choose-when-workflows-run/trigger-a-workflow).
