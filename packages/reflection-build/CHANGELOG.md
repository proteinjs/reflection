# Change Log

All notable changes to this project will be documented in this file.
See [Conventional Commits](https://conventionalcommits.org) for commit guidelines.

## [2.1.2](https://github.com/proteinjs/reflection/compare/@proteinjs/reflection-build@2.1.1...@proteinjs/reflection-build@2.1.2) (2026-12-12)


### Bug Fixes

* **reflection-build:** the watch mode rebuilds a package on node's own file watcher ([4c2310c](https://github.com/proteinjs/reflection/commit/4c2310cf7e20d86490abef99c7425478ad7e097a))





## [2.1.1](https://github.com/proteinjs/reflection/compare/@proteinjs/reflection-build@2.1.0...@proteinjs/reflection-build@2.1.1) (2026-10-19)

**Note:** Version bump only for package @proteinjs/reflection-build





# [2.1.0](https://github.com/proteinjs/reflection/compare/@proteinjs/reflection-build@2.0.3...@proteinjs/reflection-build@2.1.0) (2026-09-24)


### Bug Fixes

* reproducible generated index — sources parse in package-relative path order, the source graph is emitted in canonical order ([82db62e](https://github.com/proteinjs/reflection/commit/82db62ec245e25797b3c79bdb52a192b94d70d44))


### Features

* reflection-build refuses a name exported by two files when it reaches the generated index ([f024328](https://github.com/proteinjs/reflection/commit/f024328f879e71df665ce1731585a84288d28b37))





## [2.0.3](https://github.com/proteinjs/reflection/compare/@proteinjs/reflection-build@2.0.2...@proteinjs/reflection-build@2.0.3) (2026-09-13)

**Note:** Version bump only for package @proteinjs/reflection-build





## [2.0.2](https://github.com/proteinjs/reflection/compare/@proteinjs/reflection-build@2.0.1...@proteinjs/reflection-build@2.0.2) (2026-08-24)

**Note:** Version bump only for package @proteinjs/reflection-build





## [2.0.1](https://github.com/proteinjs/reflection/compare/@proteinjs/reflection-build@2.0.0...@proteinjs/reflection-build@2.0.1) (2026-08-22)


### Bug Fixes

* never instantiate abstract classes from objects(); stamp class-level isAbstract in the parser ([b971030](https://github.com/proteinjs/reflection/commit/b971030f42b8660cc2f0688848ecfe8599ca1dcf))





# [2.0.0](https://github.com/proteinjs/reflection/compare/@proteinjs/reflection-build@1.5.0...@proteinjs/reflection-build@2.0.0) (2026-08-18)


### Bug Fixes

* **reflection-build:** emit package-relative filePaths in the source graph — kills the build-machine path disclosure ([df453e5](https://github.com/proteinjs/reflection/commit/df453e5433a6d085686c0818ec66d4826a7de6f2))


### Features

* **reflection-build:** reflection-doctor CLI — inventory, orphan detection, --explain parent-edge traces ([ab53c39](https://github.com/proteinjs/reflection/commit/ab53c39df976feeb46ce9d6130bcf397b0d48a5e))
* **reflection-build:** validate-don't-mutate package-config contract + generalized ./test subpath contract (BuildContract, --fix) ([88b0a2b](https://github.com/proteinjs/reflection/commit/88b0a2b011fcf817fad6fbdff7fa5078422f4ba1))


### BREAKING CHANGES

* **reflection-build:** reflection-build no longer rewrites package.json/tsconfig.json on
every build. It validates them as a contract: absent config is completed (including
the ./test subpath's root stubs, exports/typesVersions, tsconfig excludes), but
CONFLICTING config now FAILS the build with a friendly error (nothing changed on
disk) instead of being silently overwritten. Run `reflection-build --fix` once to
adopt the contract on out-of-sync packages.

Co-Authored-By: Claude Fable 5 <noreply@anthropic.com>





# [1.5.0](https://github.com/proteinjs/reflection/compare/@proteinjs/reflection-build@1.4.12...@proteinjs/reflection-build@1.5.0) (2026-08-14)


### Bug Fixes

* no-constant-condition in dependencyHasSourceGraph — rule-exempt for(;;) for the upward fs walk ([9ce4332](https://github.com/proteinjs/reflection/commit/9ce43325d0a75a7913b1c90baf86ebc2b23ca10a))


### Features

* generated indexes import only reflection-built dependencies ([229277f](https://github.com/proteinjs/reflection/commit/229277f0c9c26716cee8a1a80f2aaa7587cdb839))





## [1.4.12](https://github.com/proteinjs/reflection/compare/@proteinjs/reflection-build@1.4.11...@proteinjs/reflection-build@1.4.12) (2026-08-13)

**Note:** Version bump only for package @proteinjs/reflection-build





## [1.4.11](https://github.com/proteinjs/reflection/compare/@proteinjs/reflection-build@1.4.10...@proteinjs/reflection-build@1.4.11) (2026-08-13)

**Note:** Version bump only for package @proteinjs/reflection-build





## [1.4.9](https://github.com/proteinjs/reflection/compare/@proteinjs/reflection-build@1.4.8...@proteinjs/reflection-build@1.4.9) (2026-07-23)


### Bug Fixes

* demote the vendored typescript-parser from installable package — its own manifest+lock resurrected typescript 3.9.10 on every fresh install ([d620104](https://github.com/proteinjs/reflection/commit/d62010437759c9991aaa72373fb58325610440c4))
* parser handles tuple-typed destructured params under modern TypeScript; unify parser runtime ([6aac8b8](https://github.com/proteinjs/reflection/commit/6aac8b864cf41a14e6aaa6c5dded8b3e8fee611b))
* tuple-params parser test uses the parser's file-based API — no typescript import in the test ([d022d44](https://github.com/proteinjs/reflection/commit/d022d44b7219316e5be705ee2727c9ba73103cdf))





## [1.4.7](https://github.com/proteinjs/reflection/compare/@proteinjs/reflection-build@1.4.6...@proteinjs/reflection-build@1.4.7) (2026-05-21)


### Performance Improvements

* **reflection-build:** run watch in-process and clean up build logging ([d7f21f7](https://github.com/proteinjs/reflection/commit/d7f21f7c5fa233b423af27f6f90e728c0b193a34))





## [1.4.4](https://github.com/proteinjs/reflection/compare/@proteinjs/reflection-build@1.4.3...@proteinjs/reflection-build@1.4.4) (2026-04-08)


### Bug Fixes

* add --passWithNoTests to jest test script ([16167be](https://github.com/proteinjs/reflection/commit/16167bead41afc749f715420c822b8f16076f9d9))





# [1.4.0](https://github.com/proteinjs/reflection/compare/@proteinjs/reflection-build@1.3.0...@proteinjs/reflection-build@1.4.0) (2025-11-11)


### Features

* `refelction-build` added `REFLECTION_EXPORT_FROM` so consumers can use reflection to build a generated test index and specify where test code is exported from (ie. `from ./test/index instead of ./index which was the hardcoded default). ([3a1411d](https://github.com/proteinjs/reflection/commit/3a1411dfdf7ba53c923ba46efe6c0ddf651373c4))





# [1.3.0](https://github.com/proteinjs/reflection/compare/@proteinjs/reflection-build@1.2.1...@proteinjs/reflection-build@1.3.0) (2025-11-08)


### Features

* `relfection-build` now supports `REFLECTION_SOURCE_DIRS` and `REFLECTION_DIST_DIR` env vars. ([#3](https://github.com/proteinjs/reflection/issues/3)) ([95d6836](https://github.com/proteinjs/reflection/commit/95d68364859e8526f2218cfeda85c23ade9a210f))





# [1.2.0](https://github.com/proteinjs/reflection/compare/@proteinjs/reflection-build@1.1.1...@proteinjs/reflection-build@1.2.0) (2025-06-03)


### Features

* Support `SKIP_REFLECTION_LOAD` env var to skip loading source graphs for a comma-separated list of package names. ([16fdd28](https://github.com/proteinjs/reflection/commit/16fdd288c1ff3bd979595dafcab9d7c2d803d1b1))





## [1.1.1](https://github.com/proteinjs/reflection/compare/@proteinjs/reflection-build@1.1.0...@proteinjs/reflection-build@1.1.1) (2025-05-22)


### Bug Fixes

* `writeGeneratedIndex` should respect `exports` in dependency package.jsons when generating an import statement. ([8046dc4](https://github.com/proteinjs/reflection/commit/8046dc47eec4394decb7b78cfe2d78f1c0f9fd42))





# [1.1.0](https://github.com/proteinjs/reflection/compare/@proteinjs/reflection-build@1.0.25...@proteinjs/reflection-build@1.1.0) (2025-04-21)


### Features

* `watch` now just calls the npm `build` script for the package instead of hardcoding `reflection-build && tsc`. ([e781fac](https://github.com/proteinjs/reflection/commit/e781facf8d3e010c4decd44659f12e971da7c96c))





## [1.0.18](https://github.com/proteinjs/reflection/compare/@proteinjs/reflection-build@1.0.17...@proteinjs/reflection-build@1.0.18) (2024-05-10)


### Bug Fixes

* add .md file type to lint ignore files ([d7bdf6b](https://github.com/proteinjs/reflection/commit/d7bdf6baa50f93781e71abac3c2732e87cb21999))





## [1.0.17](https://github.com/proteinjs/reflection/compare/@proteinjs/reflection-build@1.0.16...@proteinjs/reflection-build@1.0.17) (2024-05-10)


### Bug Fixes

* add linter and lint files ([5d39eef](https://github.com/proteinjs/reflection/commit/5d39eef78a5a1d8ab24b188d23ff9220b595e885))





## [1.0.16](https://github.com/proteinjs/reflection/compare/@proteinjs/reflection-build@1.0.15...@proteinjs/reflection-build@1.0.16) (2024-05-09)

### Bug Fixes

- only write new package json file when fields are missing ([#1](https://github.com/proteinjs/reflection/issues/1)) ([038a3ef](https://github.com/proteinjs/reflection/commit/038a3ef7c764770c781de00d30ed74b7f610408e))

## [1.0.15](https://github.com/proteinjs/reflection/compare/@proteinjs/reflection-build@1.0.14...@proteinjs/reflection-build@1.0.15) (2024-05-08)

### Bug Fixes

- `SourceRepository.filterObjects` should omit objects for which any filter returns `false`, not `true`; this is inline with general filter semantics ([5f2f4c1](https://github.com/proteinjs/reflection/commit/5f2f4c133f47e447d08bc061f2b7177a767e977b))

## [1.0.14](https://github.com/proteinjs/reflection/compare/@proteinjs/reflection-build@1.0.13...@proteinjs/reflection-build@1.0.14) (2024-05-08)

**Note:** Version bump only for package @proteinjs/reflection-build

## [1.0.12](https://github.com/proteinjs/reflection/compare/@proteinjs/reflection-build@1.0.11...@proteinjs/reflection-build@1.0.12) (2024-04-27)

### Bug Fixes

- `runWatch` now requires gulp with `require.resolve`. when reflection-build is published, its node_modules are not included. therefore reflection-build (`runWatch` in this case) can't require with a relative path into its own node_modules/ ([f536405](https://github.com/proteinjs/reflection/commit/f53640589efcbb0c85643c357606cc0f989771af))

## [1.0.10](https://github.com/proteinjs/reflection/compare/@proteinjs/reflection-build@1.0.8...@proteinjs/reflection-build@1.0.10) (2024-04-23)

**Note:** Version bump only for package @proteinjs/reflection-build

## [1.0.7](https://github.com/proteinjs/reflection/compare/@proteinjs/reflection-build@1.0.6...@proteinjs/reflection-build@1.0.7) (2024-04-21)

**Note:** Version bump only for package @proteinjs/reflection-build

## [1.0.6](https://github.com/proteinjs/reflection/compare/@proteinjs/reflection-build@1.0.5...@proteinjs/reflection-build@1.0.6) (2024-04-19)

**Note:** Version bump only for package @proteinjs/reflection-build

## [1.0.5](https://github.com/proteinjs/reflection/compare/@proteinjs/reflection-build@1.0.4...@proteinjs/reflection-build@1.0.5) (2024-04-17)

**Note:** Version bump only for package @proteinjs/reflection-build

## [1.0.4](https://github.com/proteinjs/reflection/compare/@proteinjs/reflection-build@1.0.3...@proteinjs/reflection-build@1.0.4) (2024-04-17)

**Note:** Version bump only for package @proteinjs/reflection-build

## [1.0.3](https://github.com/proteinjs/reflection/compare/@proteinjs/reflection-build@1.0.2...@proteinjs/reflection-build@1.0.3) (2024-04-17)

**Note:** Version bump only for package @proteinjs/reflection-build

## [1.0.2](https://github.com/proteinjs/reflection/compare/@proteinjs/reflection-build@1.0.1...@proteinjs/reflection-build@1.0.2) (2024-04-17)

**Note:** Version bump only for package @proteinjs/reflection-build

## 1.0.1 (2024-04-12)

**Note:** Version bump only for package @proteinjs/reflection-build
