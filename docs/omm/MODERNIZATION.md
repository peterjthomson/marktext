# Modernization and upstream review

Reviewed 29 December 2026. The fork's published release remains 0.20.0-omm.4; the current upstream base in `upstream.json` remains v0.20.0-rc.6. The candidate version is 0.20.0-omm.6; the .5 tag remains an unpublished failed build attempt and the upstream base is unchanged.

## Upstream release

[MarkText v0.24.0](https://github.com/marktext/marktext/releases/tag/v0.24.0), published 1 December 2026, adds multiple workspace roots, session restoration, preferences/shortcut search, editing improvements, parser and performance work, translations and Electron 45. Compared with the fork's main at the start of this work, its history contains 275 upstream-only commits, while the fork has 39 commits after the common base. This is a substantive port, not a small dependency refresh.

The standing fork contract is [EXTENSIONS.md](EXTENSIONS.md): preserve the product/app identifier, fork-only update feed, signing/notarization, Light Touch save semantics, theme and UX deltas. Backport narrow fixes independently; do not change upstream.json until the release itself is integrated and the delta ledger is verified.

- Upstream [#5904](https://github.com/marktext/marktext/pull/5904) rejects silent character loss in legacy encodings, including when saving an existing document.
- Upstream [#6094](https://github.com/marktext/marktext/pull/6094) uses a replacement function to preserve literal dollar-sign patterns in image folder names. Its fixture is adapted to the fork's existing preference IPC test helper.
- Upcoming integration: [#5844](https://github.com/marktext/marktext/pull/5844) enables production window web security. Port together with the native diagram/media request boundaries and verify local/remote images, PlantUML and HTML/PDF export. Treat this as a release hardening priority, not something to claim complete merely from the newer runtime.

## Dependency and build care

Keep a supported runtime and use the smallest compatible security patch rather than automatically migrating CodeMirror, Mermaid major lines. Electron 42 is no longer supported ([official schedule](https://releases.electronjs.org/schedule)). Electron 44+ requires macOS 13 Ventura; a release on the modern runtime must explicitly retire Monterey support and update the published installation instructions. This branch updates the runtime to Electron 45.8.2 and the Node floor to 22.12; the old published binary's requirements are unchanged. Test the bundled native modules and clipboard/image pathways on actual target platforms before release.

From a fresh checkout:

```sh
corepack enable
pnpm install --frozen-lockfile
pnpm --filter marktext build
pnpm --filter marktext exec playwright test test/e2e/launch.spec.ts test/e2e/editor-input.spec.ts --grep 'Empty MarkText|Initial markdown is loaded|Toggling source mode preserves|Typing into the editor appends'
pnpm audit --prod
```

The initial production audit reported 3 critical, 82 high, 56 moderate and 18 low advisories. After the updates it reports 0 critical, 56 high, 34 moderate and 15 low. The Playwright harness uses temporary user data. Production advisory totals cover the entire workspace, including the website. The initial Next.js 15 patch was rejected by the OpenNext support check, so this branch moves the website to supported Next.js 16. Prioritize the website security fixes and desktop runtime/dependency paths separately; an advisory match is not proof of exploitability. Regenerate the lockfile with the pinned package manager, rather than editing resolved versions manually.

## macOS icon and release

Apple's [current icon guidance](https://developer.apple.com/design/human-interface-guidelines/app-icons/) permits a flat bitmap as well as layered [Icon Composer](https://developer.apple.com/icon-composer/) files. The fork's 1024×1024 source and ICNS packaging remain supported. A follow-up layered icon should preserve the existing identity, preview the system's default/dark/mono appearances, and preserve the ICNS fallback and DMG icon for compatible builders. Test a packaged bundle on the intended Xcode/macOS build host; do not substitute an unverified .icon directory for the current artifact.

Follow the existing [release protocol](RELEASE-PROTOCOL.md). Keep published versions, notarization credentials, release-feed identity, and release assets out of maintenance PRs.

## Linux release compatibility

The .5 tag's package job failed because the release ran Ubuntu 22.04 (GCC 11), while the successful PR package ran Ubuntu 26.04. Electron 45's V8 headers reject the older GCC attribute syntax. Use the same explicit Ubuntu 22.04 and Clang 15 package toolchain for PR and release, with identical Node and Python versions; preserving the glibc baseline avoids an unintentional Linux support change. GitHub's [Jammy-hosted runner retirement](https://github.com/actions/runner-images/issues/14254) is scheduled for April 2027; evaluate a pinned Jammy container or declared higher compatibility floor before retirement.
