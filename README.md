# Graypes Compendium

Private D&D 5e compendium packs and the `setAbility` API for Foundry VTT.
This is a personal-use module. The Dev data-directory copy is the authoritative coding workspace.

## Install and enable

In Foundry Setup, choose Add-on Modules > Install Module and paste:

https://raw.githubusercontent.com/tmoreland72/morelord-compendium/master/module.json

Launch a D&D 5e world, open Manage Modules, enable Graypes Compendium, and save.
Repeat enabling it in each world where it is needed. The packs appear under
the separate top-level Graypes Compendium folder in the Compendium sidebar. Import documents into a world when
world-specific edits are needed; module updates can replace module pack data.

The Adventures pack stores adventures. Players cannot open it. Assistant GMs own it. The database is bundled in `packs/adventures`.

The manifest verifies Foundry 14.368 and retains Foundry 13 as the minimum. Representative nonempty compendium indexes and documents were exercised on Foundry 14.368 / D&D5e 6.0.3 in an isolated test world. This does not certify every content item or external asset.
See INSTALLATION-NOTES.md for external content and asset requirements.

## Development and Git

The existing public repository is https://github.com/tmoreland72/morelord-compendium.
The local master branch tracks origin/master and preserves existing history.
Stop Foundry before committing or packaging packs so LevelDB files are consistent.
Track the complete packs, including CURRENT, MANIFEST files, .ldb files and
numbered .log files. Only LOCK, LOG, and LOG.old are disposable diagnostics.
Pack files are marked binary to prevent Git line-ending conversion.

Review `git status` and `git diff`, then commit intended changes and push master.

## GitHub manifest installation and release synchronization

The personal-use workflow is to install through Foundry using the
manifest URL above, with GitHub generating the download ZIP directly from master.
The `Sync manifest release` GitHub Action creates a matching version tag and
release after pushes to master and verifies that GitHub's latest release agrees
with the manifest. It can also be run manually from Actions to
repair missing metadata. Website publication and a Foundry package-directory
listing are not part of this personal-use workflow. There is no need to copy the
module folder manually.

The manifest fields for this workflow are:

```json
{
  "manifest": "https://raw.githubusercontent.com/tmoreland72/morelord-compendium/master/module.json",
  "download": "https://github.com/tmoreland72/morelord-compendium/archive/refs/heads/master.zip"
}
```

Stop Foundry before saving database changes to Git, increment
module.json's version when an update should be detected, commit the complete
module changes, and push master. GitHub generates the ZIP from the pushed branch.
Wait for `Sync manifest release` to pass before considering publication complete.
The workflow uses the repository's built-in token with contents-write permission;
no separate publishing secret is needed. It preserves existing tags and release
notes, refuses conflicting tag versions, draft/prerelease entries and version
downgrades, and fails visibly on API errors. Review a failed run and rerun it after
correcting the cause. Do not move an existing version tag to publish new content;
bump the manifest version instead. Test synchronization logic locally with
`node --test test/release-sync.test.cjs`. After editing
`release-notes/RELEASE-NOTES-<version>.md`, regenerate the root changelog with
`node scripts/release-sync.cjs`. `node scripts/release-sync.cjs --check` fails
when `CHANGELOG.md` is stale. The release workflow runs that check before it
publishes, and it does not publish when the changelog is out of date.

Release entries record the already-published branch version; they do not certify
new Foundry compatibility or replace required compatibility verification before
publishing a new module version. No additional release ZIP is uploaded.

In Foundry Setup, use the module update check to install the newer version.
For a new Foundry installation, paste the same manifest URL into Install Module.
For a new world on an installation that already has the module, simply enable it
in that world's Manage Modules screen.

## API

`game.modules.get("morelord-compendium").api.setAbility(actor, "str")` rolls 3d6,
posts the roll to chat, and updates that ability score. It is available after init.

The visible module title and folder are Graypes Compendium. The internal `morelord-compendium` ID, pack names, and document IDs remain unchanged to preserve existing UUID links. This personal collection is not placed beneath or bundled with Morelord Gaming tools. Existing-world folder migration is limited to this module’s packs, preserves other folders and packs, and runs once per world.

Per-version release notes live in `release-notes/RELEASE-NOTES-<version>.md` and are excluded from GitHub installation archives. The root `CHANGELOG.md` is the cumulative history, newest version first, and is included in the installed module so in-Foundry changelog viewers and GitHub can read it. The manifest `changelog` field links to that file. Temporary working files belong in ignored `/tmp/`, which is also excluded from installation archives.

## Adjust volume of all songs

The **Adjust volume of all songs** macro requires a GM. Its `percent` constant defaults to `25`; accepted values are finite numbers from `0` to `100`. It applies Foundry's audio volume curve to every PlaylistSound in every playlist, including stopped tracks. Edit the constant in an imported copy to choose another level. It changes saved track volumes; it does not start or stop playback. Player use or invalid values shows a warning and leaves tracks unchanged.

In verified Dev1, run `playlistVolumeCheck` from `scripts/testing/playlist-volume.mjs` through Core's shared runner. The check scopes the macro to a disposable native playlist and never changes campaign audio.


## Content Integrity

As GM, open **Game Settings → Graypes Compendium → Content Integrity → Inspect Personal Content**. This optional inspection requires updated Morelord Core with Integration Health and its shared report UI. The collection itself does not acquire a required Core dependency.

The inspection reads allowed personal compendium packs and reports broken document references, missing local assets, possible duplicate names/types, and incomplete or unverified checks. D&D5e Configure Sources exclusions are respected. Remote assets can remain unverified. No document is changed or deleted.

**Show** defaults to **Needs attention**; **All findings** includes informational results. **Technical details** expands record identifiers. **Open Document** opens an available affected document. **Scan Again** repeats the read-only scan. **Export Report** downloads a local report, which may contain private names and references; nothing is uploaded automatically. **Close** closes the report and cancels an active scan. The inspection adds no campaign-wide persistent log and no public Morelord Tools entry.
