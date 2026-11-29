# Official version and manual update loop

Official source: https://chromewebstore.google.com/detail/ldoknfkedngbdfgdkeicojmhnojgpdcb . Follow a redirect only to the same official listing/ID. At execution time read its Version and Updated fields, retain source URL and check time with timezone, and distinguish a live retrieval from a cached search/index snapshot. No hardcoded latest version, update date, CRX endpoint or unofficial mirror.

Report `officialVersion`, `officialUpdated`, `checkedAt`, `sourceUrl` and freshness (`live-observed`, `cached`, `partial`, `unavailable`). An HTTP success alone does not establish fresh fields; inspect the actual page. If a supported web reader exposes only cached data, a direct credential-free HTTPS read of this same public official page is acceptable. Never attach a browser profile, send cookies or execute page code to obtain it. A missing field is unknown; do not substitute a prior run or a search snippet. If freshness cannot be established or the page fails/hides version, mark latest status unconfirmed and avoid upgrade/downgrade conclusions from that observation. Missing update date is reported explicitly; a partial read cannot establish current latest.

## Numeric comparison

Validate one to four decimal components, each 0–65535. Compare integer components left-to-right, padding missing trailing components with zero; thus 1.1.9 < 1.1.37 and 1.2 = 1.2.0. Compare manifest.version, never a directory's `_0`/`_1` suffix or filename order. Invalid versions stay unverified.

| Conditions                                   | Candidate result                               | Guidance                                                                                                                                  |
| -------------------------------------------- | ---------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------- |
| Fresh official fields; local equals official | Same as observed official                      | This on-disk candidate matches; active/loaded version still unverified                                                                    |
| Fresh official fields; local lower           | Older candidate found                          | Do not equate an old residual folder with active installation. Check all candidates for the chosen profile and user-observed extension UI |
| Fresh official fields; local higher          | Ahead of observed official; latest unconfirmed | Channel/listing propagation differences are possible, not proven. Do not call it erroneous, obsolete or downgrade it                      |
| Cached/partial/missing official fields       | Latest unconfirmed                             | Show available observed values/freshness and request later/manual official verification; do not label current                             |

## Manual update and rediscovery

If the selected source profile has only older verified candidates, or the user confirms its active helper is old, guide them to the source Chrome/Whale/Edge extension manager/official store's available update controls. The user performs updates; this skill never clicks update/install, reinstalls/removes, edits preferences or fetches CRX packages. A newer candidate existing elsewhere is not evidence that this profile updated.

After the user reports completion, rerun bounded manifest discovery. Re-read actual versions and return the new manifest parent directory; do not construct a path by substituting the official version. If the source folder was already loaded unpacked in another/embedded browser, the source update does not guarantee the loaded reference updates. Ask the user to reselect the newly discovered path or manually reload as their target UI requires. Preserve the old registration/project state; do not remove it automatically. A path that disappeared remains an explicit missing-path condition, not permission to copy/repair silently.

After user-controlled loading/reloading, use datalab_browsers to identify actual new connection(s), then selected read-only channel/session checks. Never infer blog/account/approval from source folder, manifest version, connection name or the research experiment. Opening editors and producing content require a separate requested production goal and datalab-harness-run/controller's live gates.
