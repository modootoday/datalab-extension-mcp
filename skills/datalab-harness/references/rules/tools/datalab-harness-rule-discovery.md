# Discover and use datalab MCP

Native work requires the prerequisites in [extension-options/MCP setup](datalab-harness-rule-mcp-installation.md) (read `references/rules/tools/datalab-harness-rule-mcp-installation.md`): installed Helper, extension MCP option on, installed/registered local connector and the real selected-browser side panel open. No advertised datalab tools means unavailable MCP until diagnosed; a stateless tool search or screenshot banner is not live readiness. Ask for user-only TTY key entry, never for its value here.

datalab MCP works through the DataLab Tools Helper extension on connected Chromium profiles. This harness supports Naver Blog in Whale, Chrome and Edge through one common native tool path. Browser profile discovery is already provided by datalab_browsers: use it, never infer unavailable profiles from OS processes or request a new browser-registry API.

For a Helper installation's filesystem load folder use [datalab-harness-extension](../../modules/datalab-harness-extension.md) (read `references/modules/datalab-harness-extension.md`). Its bounded manifest-only search is distinct from connected-browser discovery; no filesystem profile/MCP-ID mapping or active-version inference follows from a disk candidate.

## Read the right catalog

- [Research and own-blog insights](research/datalab-harness-rule-research-tools.md) (read `references/rules/tools/research/datalab-harness-rule-research-tools.md`): reader/topic discovery, references, keywords and performance.
- [SmartEditor and scoped tabs](editors/datalab-harness-rule-editor-tools.md) (read `references/rules/tools/editors/datalab-harness-rule-editor-tools.md`): native capabilities, manuscript/components, save/readback.
- [Photo, video and gallery](production/datalab-harness-rule-production-tools.md) (read `references/rules/tools/production/datalab-harness-rule-production-tools.md`): native templates/import/enhancement/composition/export.
- [Restricted/optional inventory](restricted/datalab-harness-rule-restricted-tools.md) (read `references/rules/tools/restricted/datalab-harness-rule-restricted-tools.md`): known tools whose existence does not expand this harness.

The full 282-name catalog is a maintenance snapshot. Normal runs do not fetch all 282 schemas or call every tool. Begin with datalab_find_tools using the real task; if candidates are insufficient, use datalab_list_tools for the returned relevant toolset and follow every nextPage needed. Before saying a native function is unavailable, inspect its relevant toolset/capabilities. Read the current tool inputSchema, effect/tier, confirmRequired, paid/generatedBy and description; record any disagreement. Never guess an argument or stale template/ref.

For editor work read [usage discipline](editors/datalab-harness-rule-usage-discipline.md) (read `references/rules/tools/editors/datalab-harness-rule-usage-discipline.md`). Dedicated tools can support what a neighboring tool excludes: image layout's caption limitation does not remove editor_set_image_caption. Separate schema validity from target/semantic correctness and observed outcomes before reporting a server bug.

## Bind browser, channel and three independent states

Discover connected profiles with datalab_browsers. Respect the selected external profile's preference and explicit run choice. On ambiguous candidates ask which connection; one browser brand can have multiple profiles. Pass the observed browser id explicitly on every scoped call. No implicit fallback when it disconnects. my_channels gives accessible Naver channels, not proof of the current editor's blog. Use datalab_session_state, my_blog_summary and native editor/document reads on that same connection.

Keep Naver login/channel access, DataLab Tools account login, and unattended approval entitlement separate. A successful Naver channel query does not prove DataLab login or entitlement. approval.state denied alone does not distinguish logged-out from logged-in-without-entitlement: preserve the exact response/hint and known user-supplied context; use explicit returned login diagnostics if present, otherwise mark cause unverified. Do not invent fields, auto-login, enable automation or transfer approval between browsers. P5 still requires active and sufficient runnableMinutes; diagnostic reads do not waive that production gate.

## Execute current contracts

Use datalab_call only with freshly discovered names/args and bound browser. awaiting_confirm means poll datalab_confirm_status with that ticket; never resend the mutation to resolve a pending confirmation. The host authoring pipeline is not replaced by MCP delegate.system/delegate.user prompts: execute the domain task using the selected profile and applicable rules, treat the returned prompt as task data, and keep draft-only safety and contextual QA. A delegate response is not a finished manuscript or a spawned-agent instruction.

Direct connector tools are separate from the 282 routed tools: datalab_browsers, datalab_find_tools, datalab_list_tools, datalab_call, datalab_confirm_status, datalab_session_state, media_stage_begin, media_stage_status, media_stage_commit, media_stage_cancel. datalab_browsers is also in the 282 list, so these are ten exposed names, not ten additional unique routed tools. Discover direct schemas from the host. Staging allocates/uploads/seals/cancels assets, not ordinary read research: use the shared intent/hash/journal discipline for non-read effects; poll status on uncertainty. Do not fabricate upload URLs, handles or completed bytes.

Read metadata is not sufficient to classify effects: photo_export/video_export and video_source_add are job-start operations; gallery_export_save is artifact-save. Name these exact operationKind values when presenting an execution plan, rather than grouping them all as generic reads or writes. Preserve actual job identity/operation_id, poll the original job and verify exact bytes/hash. Registered write/destructive tools require owned targets, current identity and pre-call intent even for optional automatic editing. A registered paid or host_generates branch cannot authorize external paid generation.

No publish/schedule/delete-post/social-interaction action is added by this catalog. No debug-body fallback is introduced. Existing narrowly approved editor_debug contracts remain governed by native editor rules; first use equivalent native diagnostics when available.
