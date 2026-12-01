# Release notes

## Unreleased

### Security

- The MQTT client's WebSocket transport (`ws://`/`wss://` brokers) masks
  its frames with a cryptographically secure key: `gorilla/websocket` is
  pinned to the commit that fixes GO-2026-6278 (no release has it yet).
  `go.opentelemetry.io/otel`, linked through the Anthropic SDK, is raised
  past GO-2026-6975.

### Changed

- Dependency updates: Go `filippo.io/age` 1.4.0, `anthropic-sdk-go` 2.17.0,
  `zerolog` 1.35.1, `mvdan.cc/sh/v3` 3.15.0; editor vue 3.5.46, vue-router
  5.6.0, Vite 7.3.8 and others ([audit](docs/dependency-audit.md)).

## v1.0.0-beta.2 — 2026-12-01 (prerelease)

A prerelease like beta.1: install it by tag (`v1.0.0-beta.2`). Updating a
beta.1 installation: `sudo piworkerctl update v1.0.0-beta.2`. The update
backs up the data first (`/var/backups/piworker/`) and moves the database
to schema version 2. To go back to beta.1, restore that backup: beta.1
predates the schema check and would start on the migrated database without
noticing it.

### Added

- **On error** port: every processing and action node has a red dot under
  it. Connect it to what should happen when the node fails (a Notify, a
  fallback, a Reply in error mode); the message carries the error text, the
  node and the payload it failed on. The failure is still shown in
  Activity → Runs ([ADR-0036](docs/adr/0036-error-port-on-every-node.md)).
- **AI in flows** ([guide](docs/guide/ai.md)):
  - **LLM connections** (in the navigation, under Settings): a provider
    defined once, Claude through the official Anthropic Go SDK, or OpenAI and
    any OpenAI-compatible server such as Ollama, LM Studio or OpenRouter
    (a base URL for a model on your own network). The API key is write-only
    and may be a `{{secret.NAME}}` reference; an optional daily token limit
    stops the connection's calls until midnight once reached; the dialog
    shows today's usage and **Test connection** lists the models without
    spending tokens. Deploy refuses a node naming a connection that does
    not exist (`undefined_llm_connection`)
    ([ADR-0038](docs/adr/0038-llm-connections-and-the-anthropic-go-sdk.md)).
  - New nodes: **LLM Prompt** (text or JSON answers with an optional
    schema, images, conversation memory), **LLM Classify** (one output port
    per category you type, plus `other`;
    [ADR-0040](docs/adr/0040-node-outputs-from-a-setting.md)), **AI Agent**
    (a model that calls the tool flows you list, through the same checks as
    MCP agents: never its own flow's tools (nor those of a flow whose agent
    waits for it) or tools that need confirmation,
    privileged ones only with **Allow privileged tools**;
    [ADR-0039](docs/adr/0039-agent-nodes-call-flow-tools-through-the-tool-service.md)),
    **Forget Conversation**, **Transcribe Audio**, **Add to Knowledge Base**
    and **Search Knowledge Base** (a local knowledge base: embeddings in
    PiWorker's database, searched on the device).
  - **AI memory** (in the navigation, under Settings) shows and clears the
    remembered conversations and the knowledge base.
  - **Create with AI** in the editor: describe a flow (or a change to the
    current one) and a model proposes it, checked like a deploy; you review
    it and place it on the canvas as one undo step. Nothing is saved or
    deployed, and credentials are never sent
    ([ADR-0041](docs/adr/0041-local-memory-knowledge-base-and-the-flow-assistant.md)).
  - List settings in the node settings panel, and suggestions for LLM
    connections, models, published tools and knowledge collections.
  - Recipes: a Telegram chat bot with memory, routing support e-mails, an
    agent that switches lights, answers from your documents.

### Changed

- The database moves to schema version 2 (new tables for LLM connections,
  their daily usage, conversations and the knowledge base). Restore the
  backup made before the update to go back
  ([ADR-0035](docs/adr/0035-numbered-schema-migrations.md)).
- **Export and restore** also carries the LLM connections, their API keys
  only inside the passphrase-sealed part. A restored LLM connection keeps
  this installation's key only when the file leaves its provider and
  address unchanged; otherwise the result names it so you can set the key.
  The Secrets dialog lists LLM connections that use a secret.
- Backups also hold the conversations, the knowledge base and today's token
  usage. An installation whose LLM nodes run every day rarely skips a
  backup as unchanged.
- New dependency: `github.com/anthropics/anthropic-sdk-go/v2`
  ([audit](docs/dependency-audit.md)).
- When messages arrive faster than a flow finishes them, its triggers now
  wait instead of starting runs that lose messages halfway: a Webhook
  answers 503, a timer skips ticks. Before, the messages were dropped at the
  slow node after the first nodes had already run
  ([ADR-0037](docs/adr/0037-triggers-wait-for-room.md)).
- The database records its schema version. From this release on, starting
  PiWorker on a database a newer release migrated is refused with a clear
  error instead of running on tables it does not know, and restoring a
  backup from a newer release is refused the same way (beta.1 has no such
  check) ([ADR-0035](docs/adr/0035-numbered-schema-migrations.md)).
- Smooth motion: the node settings panel slides in from the edge (and rises
  into place on phones), dialogs and menus fade in and out, the activity
  panel and the phone navigation drawer animate open and closed. All of it
  follows the system's "reduce motion" setting.

- From this release on, `piworkerctl update` (and `install` on an installed system) refuses a
  release older than the installed one, before downloading or stopping
  anything; to go back, restore the update backup
  ([operations](docs/operations.md#going-back-to-an-earlier-version)).
  Without a version it also refuses today's "latest" GitHub release, the
  2020 `v0.1.0-alpha.1`, instead of failing on a missing download.

### Fixed

- Creating the first account or resetting the password when the database
  cannot be written (for example a full disk) answered "Cannot update
  account" without logging why. The cause is now in the service log
  (`journalctl -u piworker`); the setup or recovery code stays valid for a
  retry once the cause is fixed.
- Agents see in `pw_get_draft` what they wrote in their own draft (for
  example a Transform expression) instead of `"<redacted>"`; only the
  settings they kept of the current version and may not read stay hidden
  (ADR-0021).
- A call to a tool the token is not served (unknown, hidden, or a deploy
  tool while agent deploy is off) is refused with "No tool … is available to
  this token" instead of a message about a missing `call` scope.

### Internal

- One lifecycle service owns deploy, stop, restart and the restore at
  startup ([ADR-0034](docs/adr/0034-lifecycle-service-owns-deploy-and-stop.md));
  explicit composition root; the editor's response types are checked against
  the server's.

## v1.0.0-beta.1 — 2026-11-15 (prerelease)

The first release of the revived implementation, published as a **prerelease**
(tag `v1.0.0-beta.1`): install it by tag, it never becomes GitHub's latest
release or the image's `latest`.

### Included

- Visual flow editor, node configuration and playground, manual execution,
  deployment/restoration on restart, execution history and live debugging.
- Persistent global and flow variables, plus a separate named credential store.
- One-use administrator setup and recovery codes, server-side cookie sessions
  and account password changes.
- Embedded frontend in a single Go binary, Linux AMD64/ARM64/ARMv7 archives and
  a multi-platform Docker build/publication workflow.
- `piworkerctl install`, `update` and `uninstall` for Linux/systemd. Updates verify
  checksums and back up data; uninstall retains accounts, flows and configuration.
- `piworker -version` reports the build version without starting the server.
- Daily backups (ADR-0032): the database without run history, the local CA
  and the configuration in one archive, with a daily/weekly/monthly
  retention, a configurable directory (a USB drive) and a **Backups** page;
  unchanged days are skipped and a missed backup runs after the next start.
  Restoring brings the whole state back from the editor,
  `sudo piworkerctl restore FILE` or `piworker -restore FILE`, after backing
  up the current one. `piworkerctl update` keeps only its newest 3 backups.
  Each backup can also be copied to an S3-compatible bucket, encrypted with
  age and a passphrase (opens with the standard `age` tool), with the same
  retention; backups download encrypted, a file can be restored from the
  editor, and a fresh installation restores one on its first-run page with
  the setup code. `/api/health` also answers the process's instance.
- A [user guide](docs/guide/README.md): getting started, concepts, recipes, AI
  agents and troubleshooting, plus a node reference generated from the nodes'
  own schemas.
- Zigbee home automation through Zigbee2MQTT ([guide](docs/guide/zigbee.md)):
  named broker connections defined once under **Connections** (password
  write-only; ADR-0026), the nodes Zigbee Device (state, one property with a
  minimum change, button actions, availability), Zigbee Set (on/off/toggle,
  one property or a JSON object; never the bridge), Zigbee Get, a
  retriggerable Timer and Sun (sunrise/sunset/dawn/dusk), a **Zigbee** page
  with the devices, their current values and permit join, device and property
  suggestions in node settings, `zigbee(device)` in expressions (the last
  reported state; `nil` in a dry-run) and `docker-compose.zigbee.yml`
  (Mosquitto, Zigbee2MQTT and PiWorker). Deploy refuses a node naming a
  connection that does not exist (`undefined_connection`).
- `pw_list_node_types` without arguments lists every type's structure and
  leaves documentation to a category or type request (ADR-0024).
- MQTT Subscribe and MQTT Publish nodes on one broker with the same
  credentials and no client id of their own share a connection (ADR-0025),
  instead of one connection per node; nodes with overlapping topic filters
  get separate connections, so no node receives a message twice.
- The System Metric trigger and the agents' host status read the CPU's
  temperature on x86_64 PCs too: the CPU thermal zone (`x86_pkg_temp`) or, on
  most AMD machines, the `coretemp`/`k10temp` sensor, instead of the first
  thermal zone (a board sensor on PCs). The automated validation script passes
  on x86_64.
- Health checks return HTTP 503 when storage is closed. Resizing the flow editor
  keeps nodes reachable on smaller screens.

### Editor and interface

- The interface is available in **English and Spanish** (ADR-0027), chosen
  from the language selector in the navigation. Text the server sends (node
  documentation and schemas, API errors) stays in English.
- A navigation sidebar (a drawer on small screens) with every section and the
  Variables, Secrets and Connections dialogs; page results appear as toasts.
- Node settings open in a side panel that applies changes as you type, with
  undo/redo and Ctrl/Cmd+S. A node added while another is selected is placed
  after it and connected; node cards summarise their settings; durations take
  friendly units.
- The flow list shows each flow's run status, has an overflow menu, names a flow
  when it is created and offers **Start from an example** with example flows
  that need no hardware.
- The node list marks `external` and `privileged` node types, and the settings
  panel explains a node's risk level and when a setting can raise it
  (`GET /api/node-types` now returns `risk`).

### Variables, secrets and connections

- Optional credentials (Email and MQTT credentials, HTTP Request URL and
  headers) that name an undefined secret are a deploy warning
  (`unresolved_secret`, shown by the editor and logged for restored flows)
  instead of silently using an empty string (ADR-0028). The **Secrets** dialog
  lists where each secret is used (flow, node, setting, broker connection),
  warns before deleting one in use and shows referenced names that are not
  defined.
- MQTT Subscribe and MQTT Publish take a named broker connection or their own
  broker settings, never both (ADR-0029). Saving a connection restarts the
  running flows that use it and reports which ones; deleting a connection a
  running flow uses is refused (409).
- **Export and restore** of global and flow variables, broker connections and
  secrets (ADR-0031), in its own file. Without a passphrase it carries
  variables, connections without passwords and secret names; with a passphrase
  (12+ characters, scrypt + AES-256-GCM) it also carries secret values and
  connection passwords. Import is validated before writing, keeps existing
  values unless asked to overwrite and reports what it could not restore,
  never a value.
- Secrets are not encrypted inside the database (ADR-0030, after a
  [review](docs/design/secrets-at-rest.md)): on a Pi the key would sit on the
  same card. Instead the database is created private (mode 0600) and other
  users' access to an existing one and its sidecar files is removed at start;
  full-disk encryption is recommended for devices that may be stolen.

### Native HTTPS

- PiWorker serves HTTPS by default on port 8443. On first start it creates a
  local certificate authority (ECDSA P-256, 10 years) and a server certificate
  (397 days) in the `tls` directory next to the database. The certificate
  renews itself 30 days before expiry and when the device's addresses or host
  name change, without a restart. The CA is only replaced with
  `-tls-regenerate-ca`; a missing CA key stops startup instead of silently
  creating a new CA.
- Port 8080 redirects to HTTPS (308) and serves `/piworker-ca.crt`, GET/HEAD
  `/api/health` and, by default (`webhooks_http`), `/webhooks/` for devices
  that cannot trust a local CA; `/mcp` there is refused (400), never
  redirected. Session cookies are always `Secure` with TLS on.
- New **Trust this device** page (download the CA, check its fingerprint,
  install and remove the trust on macOS, Windows, Linux, iOS, Android and
  Firefox, plus curl and Claude Code). `GET /api/tls` reports the mode, CA
  fingerprint, certificate names and expiry. Startup and
  `piworkerctl install` print the HTTPS address and CA fingerprint.
- Configuration: `addr` now defaults to `:8443`; new `http_addr`,
  `webhooks_http` and `[tls]` (`mode` auto/custom/off, `hosts`, `cert_file`,
  `key_file`; custom certificates reload on SIGHUP), with `PIWORKER_TLS_*`,
  `PIWORKER_HTTP_ADDR` and `PIWORKER_WEBHOOKS_HTTP`, and the `-tls`,
  `-http-addr` and `-tls-regenerate-ca` flags. A configuration with `addr` and
  `http_addr` on the same port is rejected at startup.
- Recovery: `-tls=off`, `PIWORKER_TLS_MODE=off` or `sudo piworkerctl tls off`
  serve plain HTTP on `addr`; `piworkerctl tls on` restores HTTPS. Docker
  publishes 8443 and 8080 and keeps `tls/` in the data volume; set
  `PIWORKER_TLS_HOSTS` to the names browsers use for the Docker host.
- Upgrading a manual installation whose configuration sets `addr = ":8080"`:
  either move it to `:8443` (and keep `http_addr = ":8080"`), set
  `http_addr = ""`, or set `[tls] mode = "off"` to keep plain HTTP.

### Host allowlist

- The API, the web UI and the MCP endpoint answer only requests whose `Host`
  is a name of this server (403 otherwise), against DNS rebinding: `localhost`,
  the hostname, `<hostname>.local`, any IP address, plus `allowed_hosts`
  (`PIWORKER_ALLOWED_HOSTS`, `-allowed-hosts`). Webhooks and the CA download
  accept any name. The Compose files set `PIWORKER_ALLOWED_HOSTS`.

### AI agents (MCP)

- Flows can be published as tools for AI agents: an **Agent Tool** node
  (`trigger-tool`) starts the flow with arguments checked against a closed JSON
  Schema subset, and an **Agent Reply** node (`action-reply`) returns the
  result. Tool names are unique across running flows (409 on conflict).
- PiWorker rates each tool `safe`, `external` or `privileged` from the nodes
  it reaches (including through flow variables) and refuses to deploy a tool
  whose arguments reach a privileged node without strict constraints.
- The `/mcp` endpoint is off by default (`[mcp] enabled`, `PIWORKER_MCP_*`)
  and requires authentication; with TLS off it accepts only local clients
  unless `lan_access` is set.
- Agents use scoped tokens (`call`, `read`, `author`, `deploy`), shown once,
  90-day default expiry, accepted only on `/mcp`. Privileged tools need the
  token's privileged flag and are never covered by "all tools". Grants are
  bound to the tool's fingerprint (its risk, annotations, input schema,
  confirmation mode and the ID and type of every node above `safe` it
  reaches): any such change, repointing a tool to another action included,
  suspends them until re-confirmed, and its pending approvals run nothing. Account recovery revokes every token; a password change does
  too unless "keep agent tokens" is ticked.
- Tools with `confirm: admin` wait for approval in the editor (15 minutes);
  an approval runs only the tool version that was requested and keeps its
  result. Every agent call is audited for 30 days.
- Runs record who started them (editor, agent token or trigger) and the
  flow version they ran.
- Built-in tools by scope: `read` gets `pw_list_flows`, `pw_get_flow`,
  `pw_list_runs`, `pw_get_run`, `pw_system_status` and the `diagnose_flow`
  prompt (secrets, typed credentials, settings hidden from agents and
  variables stay hidden; run errors only of versions the admin approved);
  `call` gets `pw_get_result` for calls that waited for approval or
  outlasted their timeout.
- Authoring (`author` scope, only with `[mcp] author_enabled`):
  `pw_list_node_types` (without arguments the structure of every type,
  documentation by category or type; ADR-0024), `pw_validate_flow` (every
  problem a deploy would find, from the same checks), `pw_save_draft`, `pw_get_draft` and the
  `author_flow` prompt. Agents write drafts, never flows: a whole flow or
  operations against the version they read (a stale one is a conflict),
  without changing Agent Tool or Agent Reply nodes, webhook paths or tokens,
  risk switches or the legacy variables, and with only `{{secret.NAME}}`
  references in credential settings. At most 20 drafts per token wait;
  decided drafts are pruned after 30 days.
- `pw_dry_run` runs a flow once in a sandbox: triggers do not start, every
  node that is not `safe` is a stub returning the agent's mock, variables
  are empty and there are no secrets (at most 50 nodes, 10 s).
  `pw_test_node` runs one safe processing node. One dry-run or node test
  runs at a time.
- Agent deploy (`deploy` scope: `pw_deploy_flow`, `pw_stop_flow`) behind
  the opt-in **agent deploy** level, changed with the password: `off`
  (default), `low` or `all`. `low` deploys, stops and applies an agent's
  own drafts only for flows of at most `external` risk that, compared with
  the version the admin last approved, raise no risk, change no destination
  or host, no
  secret reference, risk switch, typed credential, credentialed request,
  rate, global variable, published tool or node reading variables or
  credentialed responses; refusals name the kinds of change, never values.
  `all` allows any flow. Every agent deploy is audited and marked.
- Flow versions: every definition save is a numbered version (the newest
  50 plus the last one the admin approved are kept); approving a draft, an
  agent's deploy of its draft and a rollback each save one.
- What agents read back from drafts, validation, dry-runs and node tests
  never depends on how their text compares with a hidden value. The read
  views and tool results still hide secret values by comparison, so an
  agent whose own text comes back to it can confirm guesses of short or
  predictable secrets: the secrets list marks values under 16 characters
  (ADR-0021).
- `/mcp` serves protocol versions 2025-06-18, 2025-11-25 and 2026-07-28
  (stateless, JSON responses), refuses JSON-RPC batches and bounds what
  decoding a message costs.
- `piworker-mcp`, a stdio bridge for Claude Desktop (and for Claude Code
  without trusting the CA), pins PiWorker's CA and reads the token from a
  private file. Releases attach it for Linux amd64/arm64/ARMv7, macOS
  amd64/arm64 and Windows amd64.

### Agent access pages

- New **Agents** pages: tokens and grants (created with your password, with
  ready-to-paste set-up for Claude Code and for Claude Desktop on macOS/Linux
  and Windows), revoke one or all tokens, the agent deploy level (password;
  it says what `low` still allows without review, such as changing an
  approved flow's MQTT command, and that lowering the level undoes nothing),
  the approval queue with a badge and an app-wide notice, and the audit log
  with rejection totals. The pages show whether MCP is on.
- Text from agents and flows is shown as plain text with hidden and
  direction-changing characters escaped, and the web UI sends a
  Content-Security-Policy that allows only its own scripts.
- The editor's **Test tool** calls an Agent Tool node as an agent would; the
  canvas shows who started each run.
- **Drafts** tab with a badge: waiting, decided or all drafts, and a review
  page with the agent's note, the risk before and after, the alerts, the
  problems found, the node and connection changes (credentials hidden,
  destinations highlighted), a rename, the comparison with the version you
  last approved and the proposed flow. Approve (optionally deploying) or
  reject with a reason the agent reads.
- The agent deploy setting explains each level's risk, what an agent can
  guess at every level and how many secrets are short; the **Secrets**
  dialog marks secrets shorter than 16 characters.
- Flow cards and the editor header show **Deployed by agent** and
  **Changed by agent**. **History** lists a flow's versions and rolls back
  to the version you last approved. Saving or deploying a version that
  changed meanwhile offers to reload instead of overwriting it.
- The [operations guide](docs/operations.md#agents-when-one-misbehaves) has
  a runbook for a misbehaving agent: revoke, turn agent deploy off, roll
  back, read the audit, rotate secrets.

### Security correction

- Command-node payload/topic/metadata values are passed as literal arguments,
  including in quoted placeholders; data is never recursively expanded into code.
  Unsupported shell expansion contexts fail validation before execution.
- Command output reports the configured template instead of inlining message values.
  Positional shell arguments are reserved for bindings; templates using set/shift
  or explicit eval/interpreter re-execution must be reviewed.

### Hardening

- Write requests under `/api/` always require the editor's request header,
  a same-origin (or allowlisted) Origin and a JSON body, even with auth disabled.
- Webhooks are served at `/webhooks/<path>`, outside `/api`, so the session cookie
  is never sent to them. They answer 401/405/413/503 instead of always 200, and
  credentials (cookies, auth headers, the webhook token) never reach the payload.
- Configuration fails closed: empty or unrecognised boolean environment values,
  a missing explicit config file and unknown TOML keys stop startup.
- Metrics are served only at `/api/metrics`, behind the API's authentication.
- CORS fails closed: an empty `cors_origins` means no cross-origin access,
  never `*`, and the default no longer allows `http://localhost:3000` and
  `http://localhost:8080` (the Vite dev proxy is same-origin). Both
  listeners cap the request line and headers at 64 KiB (431).
- Deploys fail (400 invalid flow, 409 still stopping) instead of reporting a
  running flow when the graph is invalid (cycles, duplicate IDs) or a trigger
  cannot start. Network triggers (MQTT, RSS) start even if the network is not up
  yet and connect when it is.
- A slow node no longer stalls other branches, messages keep their order per
  connection, and nodes release their network and database connections when
  their flow stops.

### Compatibility and limits

- Native releases require systemd and glibc 2.35+ for the managed installer.
  Standalone binaries do not require systemd. ARMv6 and native macOS/Windows
  release binaries of PiWorker are not provided (only of the `piworker-mcp`
  bridge). Docker is the alternative on those desktop OSes.
- **Tested CPUs.** The full installer lifecycle (install, failed update and
  rollback, update, uninstall/reinstall, reboot) was validated on a Raspberry
  Pi 4 with ARM64. ARMv7 and x86_64 builds are published and are expected to
  work, but have **not been tested on real devices**: x86_64 passed the
  automated checks natively in a container (no systemd installation or
  reboot), and ARMv7 has only run under emulation (the container smoke test). Please report what you find.
- The Zigbee nodes are covered by automated tests but not yet validated with
  real Zigbee devices and a coordinator.
- Migration from the `v0.1.0-alpha.1` release of 2020 is **not supported**. The
  revival is a new program with a different data model: it does not read the
  old tasks or database, and the installer does not touch an old installation.
  Install it separately and recreate your automations as flows.
- The hardware nodes (GPIO Edge, GPIO Write, I2C Read, DS18B20 Temperature) are
  **experimental**: covered by automated tests, not yet validated on real
  hardware. The editor and the node reference mark them.
- The first publication is a **prerelease**. Prereleases are installed by tag
  (`piworkerctl install vX.Y.Z-…`, or the image tag); they never become
  GitHub's latest release or the image's `latest`.
- Existing accounts from the revival session-authentication migration retain
  their password hashes. Legacy JWT sessions must sign in again; Bearer JWT API
  authentication and the `jwt_secret` setting are no longer supported.
- HTTPS uses a local CA that each device must trust once (or your own
  certificate with `[tls] mode = "custom"`). With `mode = "off"` the server
  listens over HTTP, for example behind a reverse proxy; `session_secure` then
  only controls the cookie's Secure flag.
- Secrets have no application-level encryption at rest (ADR-0030); protect
  the device's disk. A flow export does not include the variable, connection
  or secret stores, which have their own export (ADR-0031) and are included in
  backups. Credentials entered literally in a node can appear in its exported
  configuration.
- One administrator per installation.
- Updates interrupt flows. Restoring local data cannot undo commands or requests
  already sent to devices and external services.
- Editor saves and deploys are optimistic: `PUT /api/flows/{id}`,
  `POST /api/flows/{id}/deploy` and `PATCH /api/flows/{id}/toggle` take the
  `version` the client loaded and answer 409 with `currentVersion` when
  another version was saved since. Requests without a version (scripts)
  are not checked.
- Saving a flow's definition keeps its stored state (the restart intent, or
  **Failed**); only deploy, stop and the list switch change it. Earlier
  versions marked every saved flow stopped.
- Deploy refuses (400, naming node, setting and secret) a flow whose
  Telegram bot token, Notify URL or Database DSN names a secret that does
  not exist, and startup restoration marks such a flow **Failed**; earlier
  versions used an empty string.
- Secret references resolve when the node uses them, so a rotated secret
  applies without a redeploy (except to a Database or MQTT connection that
  is already open); earlier versions resolved them at deploy.
- Expression loops (`filter`, `map`, `reduce`, …) check their deadline in
  every flow, so an expression stops at its 5-second timeout instead of
  running on in the background; this costs about three times as much on
  tight loops. `repeat`, `concat` and `flatten` are held to the
  evaluation's budget of 10⁶ items or bytes before they run, and
  expressions over 16 KiB or nesting brackets more than 256 levels deep
  are refused at deploy and at startup restoration.
- `GET /api/secrets` answers `{"secrets": [{"name", "short"}],
  "shortBelow": 16}` instead of `{"names": […]}`; `short` marks values
  under 16 characters, never a value or length.

See the [README](README.md) for setup, the [operations guide](docs/operations.md)
for recovery, the [MCP design](docs/design/mcp.md) for the agent contract, and
[TODO](TODO.md) for explicitly deferred features.
