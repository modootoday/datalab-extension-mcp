---
name: datalab-harness
description: Complete Naver saved-draft and media workflows through datalab MCP, with external blog profiles, researched asset plans and per-output review. Use when creating or resuming a Naver draft, carousel or short video, continuing an established blog workflow with known context, asking its next step or status, setting up the harness, or requesting isolated editor, capture or QA operations. Not for publishing, translation, general data analysis or package maintenance.
metadata:
  version: 4.0.0
  tier: free
  level: L4
  domain: agent-workflow
  install: optional
  approval: scripts
  keywords:
    [
      naver,
      datalab,
      production workflow,
      blog setup,
      draft,
      carousel,
      short video,
      resume,
    ]
  requires:
    mcp: [datalab]
---

# datalab Harness

Use this one entry for complete Naver draft/media production and its explicitly requested setup, editor, review and recovery operations. Translate or answer general explanations directly without starting the harness. Package maintenance and probes belong to the source repository and are unavailable here.

## Read the selected route

Read [safety](references/rules/datalab-harness-rule-safety.md) first, then [discovery](references/rules/tools/datalab-harness-rule-discovery.md) and only the applicable module below. Keep production intake/controller ownership across internal branches; modules are documents, not independent tool calls or spawned agents.

| User intent                                                                             | Module to read inside this skill                   |
| --------------------------------------------------------------------------------------- | -------------------------------------------------- |
| Any new or resumed production, including photo/video-only                               | references/modules/datalab-harness-run.md          |
| Setup/readiness/profile diagnosis only                                                  | references/modules/datalab-harness-config.md       |
| First/additional blog setup or profile changes                                          | references/modules/datalab-harness-onboard.md      |
| Isolated SmartEditor/photo/video action                                                 | references/modules/datalab-harness-editors.md      |
| Korean manuscript/caption review                                                        | references/modules/datalab-harness-editorial-qa.md |
| Actual layout or MP4/SRT QA                                                             | references/modules/datalab-harness-visual-qa.md    |
| Native capture or independent JSON/CSS preview                                          | references/modules/datalab-harness-capture.md      |
| Helper installation help, extension options/MCP setup, or existing folder/load guidance | references/modules/datalab-harness-extension.md    |
| Focus selected existing tab                                                             | references/modules/datalab-harness-focus.md        |
| Connection, stale target or uncertain write                                             | references/modules/datalab-harness-recovery.md     |

Materials and repurpose are internal branches read only after production intake. For production first read the run module, [controller](references/agents/control/datalab-harness-agent-controller.md), [intake](references/rules/workflow/journey/datalab-harness-rule-intake.md) and [production contract](references/rules/workflow/journey/datalab-harness-rule-production-contract.md). Complete live P1-P6 and host checks before production writes. No tools/validator means the dependent branch is blocked, never an invented pass. Preserve known context and ask only unresolved dependencies. Research facts and visual references, plan brief/sections/assets, acquire and review actual assets, then author requested outputs and verify each actual result. A media-only goal does not imply a manuscript.

For missing MCP or installation difficulty, first read [installation guidance](references/rules/tools/datalab-harness-rule-mcp-installation.md) and [setup helper](references/agents/setup/datalab-harness-agent-setup-helper.md). Guide the browser EXTENSION options, MCP toggle, current official install command in a visible interactive terminal, and real open side panel. The USER alone pastes the connection key into the installer terminal; never receive it in chat, read the clipboard, or put it in arguments/logs. Explain right-click paste and Enter for beginners. Assist only up to that private handoff; verify a fresh connection after the user finishes.

## State continuity and user dialogue

Follow [single intake](references/rules/workflow/journey/datalab-harness-rule-intake.md), and [conversation state](references/rules/workflow/journey/datalab-harness-rule-conversation-state.md). At each turn reconcile the latest outputs, selected identity, confirmed/deferred choices, reported versus verified facts, consent/revocation, accepted assets, original pending operation and receipts, current connection/owned target/readiness and delegated editor acceptance. Re-read the routed module when intent changes. Keep unknown evidence unknown; do not transfer old approvals or invent checks. For a known uncertain job, mark missing original operation_id and receipt references explicitly required before mutation/replay; the original job can still be queried read-only while those evidence gaps remain open. Preserve accepted history and link new authorized records.

Keep technical evidence in the internal checkpoint: source identity/hash/geometry, portable profile contents and relative references, manifest/asset-bound preview history, proposed separate caption/narration files and narration-based SRT, approval usage and receipts. Follow the registered contracts when real persistence is authorized. An explanation-only exchange records proposals in context and never claims user-file writes or readiness. A test-only audit is not production evidence.

User replies give the relevant decision, practical consequence and one next step in ordinary words. Do not recite technical fields to earn a score. Request the missing selected photos/folder; keep connection/source guidance here while editor acceptance stays delegated. When the browser changes, explain that the intended account/project and safe-resume conditions must be checked first. No blanket questionnaire, invented execution or unnecessary repeated approval. After refusing fabricated completion or unsafe credential handoff, give one truthful supported next step or the precise missing prerequisite instead of ending with refusal alone.

## User journey

Use plain language matching the user's words. A first-time user does not need to name MCP, schemas or presets. Infer a likely everyday meaning such as photos that swipe sideways, then clarify only a consequential ambiguity. Ask at most three genuinely unresolved questions, not a setup questionnaire. Reuse the selected blog/folder/topic/output and existing answers; a descriptive folder mention is not an actual path. Give one concrete next step and distinguish profile setup from execution readiness.

Read [portable profile storage](references/rules/workflow/profiles/datalab-harness-rule-storage.md). The fixed library is the OS Documents/My Documents directory plus Datalab Tools Profiles; only actual permission denial permits the current workspace/profiles fallback. One selected profile folder contains settings, all execution history, originals, generated media and exports. Resolve the OS path rather than guessing or asking a storage-root question. Support multiple distinct profiles, including the same blog, with a bounded hash-verified index and explicit choice when ambiguous. New owned references are profile-root-relative for folder/device moves; preserve old absolute journals and legacy originals using separate imports/relocation evidence and a fresh live gate. Never copy credentials or transfer login/approval. A missing folder is not a permission failure. Keep a repository fallback profiles subtree ignored and undistributed.

For a vague request such as make these shop photos look nice for my blog, do not assume a manuscript, carousel or both. First clarify the desired result with a short everyday choice. Do not promise to create a draft in chat before the production gate as a workaround for missing tools. During initial setup resolve the fixed profile library, then ask only unresolved blog/profile/required identity or connection choices; defer menu prices and creative details until needed. A known topic/output is not a reason to repeat those questions. For an established user's next-step request, distinguish the stated profile preference from its still-unverified actual file/live readiness, then give a concise conditional next action.

When photos or live tools are missing, explain briefly that actual creation waits for the selected photos and a connection/readiness check. Do not imply that receiving photos alone makes production ready. Discussion of possible composition is different from authoring or saving an output. Keep this distinction in ordinary words rather than exposing technical gate fields to a first-time user.

All production, including photo-only carousel, uses the same intake/controller workflow. Before native content writes, complete the researched brief/slot plan and review actual assets against it; planning alone is not accepted asset evidence. Explain this in ordinary language without requiring internal module names in the user's answer. A request for a procedure explanation authorizes explanation, not live setup, file creation or production. Preserve a setup-and-production goal across setup, and honor later output changes before execution.

When the user asks for the complete starting/production procedure, explain the complete shared flow rather than only its first missing question: one retained intake manages the requested outputs; actual readiness is checked before production writes; both factual references and visual references are researched; the brief, sections and source/image slots are planned; actual assets are reviewed; then authoring, editor work, saving/export and per-output verification follow. Use ordinary language such as one shared intake and facts plus image references, not internal filenames or schema fields. An initial conversational question can remain short; a requested full procedure needs these distinct stages.

An existing user's short instruction does not grant extra outputs, invented first-hand testimony or paid generation. Keep explicit original-only/no-payment constraints. On resume preserve approved draft and voice, read only selected journal/source evidence, and repair unfinished outputs with fresh target/gate checks. Stop means no new writes or paid-generation launches; uncertain running jobs need the original ticket/status, never a guessed cancellation or duplicate submission. When cost is asked, distinguish export status from separate paid-generation consent: no new paid generation without specific provider/action/count/cost approval, while existing-job cost remains unverified until real evidence is checked. Never request passwords or OTPs; the user logs in through the actual host/browser.

## Resource reads and local execution

Remote file access is confined to this skill. Use the observed fully qualified skill name returned by catalog discovery, and the exact root-relative read path printed beside each module link; never pass ../ to skill_read. Top-level links and table paths are already skill-root-relative. Read linked documents individually when their instructions apply: call/bundle do not automatically read them. [Resource index](references/resource-index.json) maps original source identities to exact read paths. Local Markdown links remain navigable relative links; the adjacent read path is authoritative for remote reads.

For a validator or capture utility, retrieve every required file into a new isolated local directory, preserve relative paths, and verify SHA-256 against [release manifest](references/release-manifest.json). [Schema registry](references/skills/datalab-harness-run/context/schema-registry.json) paths are relative to this skill root; register the actual URN resources before validating a run. Schemas keep original IDs/version semantics. Do not guess validation success.

Capture requires scripts/render_snapshot.py and scripts/rendering/assets.py, document.py and browser.py. Run the entry by its materialized absolute path; sibling imports resolve from its script directory. Inputs, outputs, profiles and journals stay in a selected external data directory. Use existing tinycss2, and Playwright plus a local browser only when rasterization is requested. Missing dependencies block that branch; do not install globally. JSON/CSS reconstruction has actualScreenshot=false and never proves native/mobile screen acceptance.

Save drafts only; never publish, schedule, delete posts or perform social actions. Preserve originals and accepted outputs, bind fresh targets and exact intents, and never replay uncertain operations. Paid scene generation requires a matching explicit one-off or saved standing authorization. In-scope saved grants permit automatic execution without repeated approval; preferences alone do not pay. When approval is absent, explicitly explain that a separate affirmative grant and its finite scoped limits will be saved in the selected external profile without credentials, enabling subsequent in-scope automatic work; never claim an explanation saved it. Keep separate concise screen-caption and detailed speech files inside the selected portable profile run; narration SRT follows detailed narration aligned to actual speech, never the brief screen-caption lane. Keep these internal roles accurate without requiring a technical explanation in every user reply. Revocation stops future paid work while preserving accepted voice/assets and approval/usage/operation receipts as history; do not erase a grant record or reset consumed allowance. Existing approved voice/assets are reused. Do not open another chat or infer permission from schema fields. Diagnostic theme/cache maintenance probes are unavailable even if historical schemas describe them.

## Consolidated preset resources

Read references/skills/datalab-harness-config/profiles/manuscript/catalog.json once and select presets[id], blocks[id] or preferences.groups[id] from parsed JSON. Original identities map through resource-index.json and release-manifest.resourceSelections. Pass only a file path to skill_read; apply JSON Pointers after parsing. New contract-snapshot-v1 entries use kind=catalog, selected preset id and full catalog hash, without extra pointer fields. Keep the selector in separate layout-plan provenance or an existing pointer-capable reference. Preserve active jobs and old snapshots on their pinned packageVersion/bytes; do not automatically rebind them during update.
