# Portable profile homes

The default library is the operating system's actual Documents/My Documents directory plus `Datalab Tools Profiles`. On Windows use the Known Folder result (`[Environment]::GetFolderPath('MyDocuments')`), including redirected/OneDrive locations. Do not hardcode an English display name, search alternate home folders, or routinely ask users to choose another storage path. Explicitly selected legacy inputs remain readable and unchanged.

## Permission-only fallback

For authorized setup resolve the OS Documents path, create the missing library if its parent permits it, and test write/read/delete using one uniquely named owned probe. Missing directories are normal initialization. Use `<current workspace>/profiles` ONLY after actual EACCES, EPERM, UnauthorizedAccessException or equivalent permission denial at the default path. Record the real failure and selected fallback. Missing profiles, malformed JSON, stale hashes, disk-full/offline storage and native gate failure do not authorize fallback. If both roots deny access, stop; never elevate or change permissions. Diagnosis-only does not create profiles.

The workspace fallback is an explicit exception to the repository-data prohibition for that private profiles subtree, including its runs and media. In a Git workspace ensure the root-level profiles directory is ignored before saving; never stage, export or publish it. An ignored folder is not a security boundary. Never place instance data in .agents or installed caches. If the selected root later becomes unwritable, stop rather than silently switching roots mid-run.

## One movable directory per profile

```text
Datalab Tools Profiles/                 # or workspace/profiles after permission denial
  profiles-index.json
  <profileId>/
    workspace-index.json
    settings/revisions/profile-0001.json
    settings/selections/selection-0001.json
    settings/overrides/override-0001.json # only when needed
    ledger/topics.json
    runs/<runId>/
      journal.json
      resolved-profile.json
      inputs/
      assets/
      authored/
      intents/
      exports/
      evidence/
    history/imports/<legacyRunId>/       # selected history only
```

The selected profile directory is the new `journey.context.dataRoot`. Settings, original copies, generated images, MP4/SRT, authored drafts, checkpoints, evidence, ledgers and execution history all remain inside it. This replaces separate media/run roots. [Profile library schema](../../../skills/datalab-harness-config/profiles/library.schema.json) (read `references/skills/datalab-harness-config/profiles/library.schema.json`) defines profiles-index. profileId is globally unique, blogId is not: multiple profiles may belong to one blog. Resolve the explicitly requested profile; several matches require one short labeled choice. Never silently choose the newest. Read only this fixed library/index and selected verified entries, not unrelated user storage.

Library entry root is relative to the library; its selection.path is relative to that profile root. Selection base/override paths and the profile-local workspace-index are also profile-root-relative. Reject traversal, absolute internal refs, secret-like names, out-of-root real paths and symlinks before opening files. Verify actual hashes and blogId, plus unique profileId/root and root/profileId equality. Preserve all other entries; compare the prior index hash, save a new candidate and re-read. This is advisory single-controller coordination, not an atomic lock.

## Moving and legacy records

NEW owned file references are profile-root-relative, including journals, profile selections, sources, receipts and artifacts. Copy selected external originals into inputs without overwriting, preserving provenance and hashes; a generated derivative is not an original. Freeze used package defaults/schemas in the run's evidence/contracts rather than depending on another machine's plugin cache. Never put credentials in the portable folder.

Do not rewrite old journals, absolute paths, native IDs or source profiles to make them appear portable. Authorized import copies only selected legacy inputs/history into a new profile folder and records a separate relocation manifest mapping old roots to verified relative copies and their original hashes. Old files remain untouched. Missing references are reported, never silently matched by filename.

After moving the folder or changing devices, select its NEW actual root and verify all index/selection references and byte hashes there. Old journal dataRoot strings are historical: record relocation separately and create a fresh linked v5 run, never patch the old journal. Rediscover browser, account access, host tools and native targets and pass a fresh P1-P6. Folder portability never transfers login or a live editor session. A saved explicit standing grant is portable profile evidence, not a new grant: revalidate its provider/account scope, revocation, remaining limits and pending usage on the new host before charging; never broaden it to a different account or assume a missing grant.

Existing explicitly selected external profiles/runs need no automatic mass migration. New settings/outputs use the portable home; import only what the current authorized task selects. A profile-local workspace-index uses the existing schema and only references known files below that profile. The global library never indexes arbitrary external runs.
