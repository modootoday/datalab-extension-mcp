# Blog-grounded onboarding recommendations

After selecting the actual blog/browser, inspect its verified profile, then read recent and popular published posts before recommending default tone and manuscript presets. Preserve confirmed settings. This is read-only onboarding, not permission to rewrite/publish posts or inspect another chat. Follow [discovery](../../tools/datalab-harness-rule-discovery.md) (read `references/rules/tools/datalab-harness-rule-discovery.md`) and [resolution](datalab-harness-rule-resolution.md) (read `references/rules/workflow/profiles/datalab-harness-rule-resolution.md`).

## Discover and bound evidence

Use datalab_find_tools for understanding the selected blog's recent/popular writing, then datalab_list_tools for returned benchmark/blog-insights toolsets if candidates are insufficient. Read current schemas before calling. These observed contracts describe support, not fetched results:

- blog_posts({blogId,limit:5,page:1}) returns the latest list; page 1 is most recent. Analyze at most five returned dated posts. Do not invent sort arguments.
- blog_popular({blogId}) returns popular entries; it accepts no limit/period/sort. Analyze at most five returned entries in returned order. Preserve its actual popularity basis, period and metrics; missing definitions stay unknown.
- my_top_content({}) reports yesterday's view leaders. As an explicit fallback label it “어제 조회수 상위”, not all-time popularity. Verify the returned own-blog identity matches the selection; never silently analyze another channel.
- my_content_read({contentId}) reads the actual returned post URL's published title/body markdown/word count. my_content_info metadata alone is not a body read. Pass the observed browser on scoped datalab_call calls and follow discovered argument schemas.

Deduplicate URLs across sets: at most ten distinct bodies. Record set membership and actual fetched counts. A title/list proves neither full text nor layout. Fetch supported body text; denied, truncated or unsupported reads remain explicit gaps. Offer user-selected text/URLs or a manual interview when needed; read URLs through supported tools only. Do not fake screenshots, fill missing paragraphs, infer popularity from dates/search position or retry unrelated analytics. Public blog targeting does not establish ownership.

Keep evidence inside the selected profile's private onboarding history: tool/schema identity, browser/blog binding, retrieval time, returned URLs/dates, ranking basis/metrics/unknowns and selected text evidence with hash/reference. Screenshots establish visible layout only when actually captured; text establishes wording/structure only. No account-inventory cache, secrets or prior-chat lookup follows from this step.

## Recommend, preview and confirm

Describe observed endings/formality, first-person usage, paragraph density, warmth, opening/closing patterns and audience. Separate observation, suggestion and confidence; engagement correlation does not prove tone caused performance. Preserve identity and factual/disclosure obligations.

Recommend fitting layouts from the authoritative [fifteen manuscript presets](../../../skills/datalab-harness-config/profiles/manuscript/catalog.json) (read `references/skills/datalab-harness-config/profiles/manuscript/catalog.json`), explaining actual structure/material fit. They are composition presets, not tone IDs. Recommendations do not replace the full preset tour or the user's preferred-set/automatic choice.

There is currently no canonical tone-ID registry. The pinned blog tone is resolved editorial.toneGuidance. Save confirmed natural-language instructions there; per-output variations use mediaPreferences.textTone.overrides.{kind}.guidance. Use presetId only if an actual accessible tone registry and exact ID are observed, recording its source; otherwise omit it. Never reuse layout IDs as tone IDs.

Show two or three short alternatives side by side on the SAME neutral topic with the SAME verified facts. Label each proposed tone and actual manuscript preset ID/name. An openly hypothetical “사진 파일 정리 방법” can compare concise informational, warm explanatory and reflective wording without claiming the owner visited, bought, tried or achieved anything. Label examples as previews, not blog quotations; keep comparable length and distinguish wording from layout.

Ask stable question blog.style-choice for an example, combination, existing settings or manual instructions; allow combinations without forcing a single-choice widget. Then tone.scope chooses unified/per-output tone and preset.manuscript chooses preferred types/automatic selection. Ask at most three unresolved questions per turn; reuse answers and retain deferred items. Recommendation is never confirmation. Save only explicit choices in a new verified revision/sidecar, keeping source evidence separate. Report actual sample coverage and unsupported reads without claiming analysis of unseen text.
