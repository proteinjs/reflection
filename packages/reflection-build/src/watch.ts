import { exec } from 'child_process';
import * as fs from 'fs';
import * as path from 'path';

/**
 * THE WATCH MODE OF ONE PACKAGE: it builds the package once, then builds it again after every change of its sources.
 * The sources are what the package's own build reads: everything under `src`, everything under `test`, and
 * `index.ts`, each beside the folder the watch was started in.
 *
 * IT WATCHES WITH NODE'S OWN FILE WATCHER (`fs.watch`) and installs nothing for it. `src` and `test` are each watched
 * whole. The package's own folder is watched one level deep, for `index.ts` and for a `src` or a `test` folder that
 * is made, removed or put back after the start. Nothing else in the package's folder starts a build: what a build
 * writes (`dist`, `generated`) and what an install writes (`node_modules`) are never watched. Node watches a folder
 * whole on every system from node 20 on; the library's checks run node 22.
 *
 * ONE BUILD AT A TIME. A change starts a build once the sources have been quiet for a moment ({@link QUIET_MS}): one
 * save often writes more than once. Changes made while a build runs are built once more when it ends, not once each.
 * A build that fails is said in the log and the watch goes on.
 *
 * ONLY A CHANGE MADE SINCE THE WATCH BEGAN COUNTS. A file watcher may also tell of what happened to a file shortly
 * before it was asked to watch, and the build at the start has already read that. So a file that is told of counts
 * only where the file system says it changed since the watching began (its change time, which no tool can set
 * back), or where it is no longer there.
 */
export class PackageWatch {
  /** How long the sources must be quiet before a build starts. */
  private static readonly QUIET_MS = 200;
  /** The folders watched whole, by their names beside the package's own folder. */
  private static readonly SOURCE_FOLDERS = ['src', 'test'];
  /** The one file watched beside them. */
  private static readonly SOURCE_FILE = 'index.ts';

  private readonly watchers = new Map<string, fs.FSWatcher>();
  /** When the watching began, by the clock in milliseconds: what changed before it is the first build's. */
  private since = 0;
  private quiet: ReturnType<typeof setTimeout> | undefined;
  private building = false;
  private changedWhileBuilding = false;
  private closed = false;

  /** `root`: the package's own folder; the folder the watch was started in unless a caller names another. */
  constructor(private readonly root: string = process.cwd()) {}

  /** Builds the package once, then watches its sources. Answers itself, so a caller can {@link close} it. */
  start(): this {
    this.build(() => this.watchTheSources());
    return this;
  }

  /** Stops watching. A build that is running ends by itself and starts no other. */
  close(): void {
    this.closed = true;
    if (this.quiet) {
      clearTimeout(this.quiet);
      this.quiet = undefined;
    }
    for (const folder of Array.from(this.watchers.keys())) {
      this.unwatch(folder);
    }
  }

  // ─── Helpers ──────────────────────────────────────────────────────────────

  /** The package's own folder one level deep, and each source folder that stands, whole. */
  private watchTheSources(): void {
    if (this.closed) {
      return;
    }
    this.since = Date.now();
    this.watchFolder('.', false, (name) => {
      if (name === undefined) {
        // The watcher could not say what changed: watch what stands now, and build for it.
        this.watchTheSourceFolders();
        this.changed();
      } else if (PackageWatch.SOURCE_FOLDERS.includes(name)) {
        // A source folder was made, removed or put back.
        if (this.watchTheSourceFolders()) {
          this.changed();
        }
      } else if (name === PackageWatch.SOURCE_FILE && this.changedSinceTheWatchBegan(name)) {
        this.changed();
      }
    });
    this.watchTheSourceFolders();
  }

  /**
   * Each source folder is watched whole while it stands, and let go once it is gone. Answers whether a folder came
   * or went.
   */
  private watchTheSourceFolders(): boolean {
    let cameOrWent = false;
    for (const folder of PackageWatch.SOURCE_FOLDERS) {
      const stands = PackageWatch.isFolder(path.join(this.root, folder));
      if (stands && !this.watchers.has(folder)) {
        this.watchFolder(folder, true, (name) => {
          if (name === undefined || this.changedSinceTheWatchBegan(path.join(folder, name))) {
            this.changed();
          }
        });
        cameOrWent = true;
      } else if (!stands && this.watchers.has(folder)) {
        this.unwatch(folder);
        cameOrWent = true;
      }
    }
    return cameOrWent;
  }

  /** Whether what the watcher told of changed since the watching began, or is no longer there (the class doc). */
  private changedSinceTheWatchBegan(beside: string): boolean {
    try {
      return fs.statSync(path.join(this.root, beside)).ctimeMs >= this.since;
    } catch {
      return true;
    }
  }

  /** One watcher on one folder of the package. A watcher that fails says so, is let go, and the watch goes on. */
  private watchFolder(folder: string, whole: boolean, heard: (name: string | undefined) => void): void {
    if (this.closed) {
      return;
    }
    try {
      const watcher = fs.watch(path.join(this.root, folder), { recursive: whole }, (_event, changed) => {
        heard(changed === null || changed === undefined ? undefined : changed.toString());
      });
      watcher.on('error', (error: unknown) => {
        console.log(`[${PackageWatch.timestamp()}] watch error: ${String(error)}`);
        this.unwatch(folder);
      });
      this.watchers.set(folder, watcher);
    } catch (error) {
      console.log(`[${PackageWatch.timestamp()}] watch error: ${String(error)}`);
    }
  }

  private unwatch(folder: string): void {
    const watcher = this.watchers.get(folder);
    this.watchers.delete(folder);
    try {
      watcher?.close();
    } catch {
      // Already closed.
    }
  }

  /** A source changed: a build starts once the sources have been quiet, or once the running build has ended. */
  private changed(): void {
    if (this.closed) {
      return;
    }
    if (this.building) {
      this.changedWhileBuilding = true;
      return;
    }
    if (this.quiet) {
      clearTimeout(this.quiet);
    }
    this.quiet = setTimeout(() => {
      this.quiet = undefined;
      this.build(() => undefined);
    }, PackageWatch.QUIET_MS);
  }

  /**
   * Runs the package's build script and always goes on afterwards, so the watch stays alive. `--silent` suppresses
   * npm's per-script banner (and propagates to nested `npm run` calls), so each build reduces to a clear start and
   * end line plus any real build output.
   */
  private build(then: () => void): void {
    if (this.closed) {
      return;
    }
    this.building = true;
    this.changedWhileBuilding = false;
    const start = Date.now();
    console.log(`[${PackageWatch.timestamp()}] build started`);

    exec(`npm run --silent ${PackageWatch.buildScript()}`, (err, stdout, stderr) => {
      const output = [stdout, stderr]
        .map((stream) => stream.trim())
        .filter(Boolean)
        .join('\n');
      if (output) {
        console.log(output);
      } else if (err) {
        console.log(err.message);
      }

      // Trailing newline separates consecutive builds into discrete, scannable blocks.
      const result = err ? 'FAILED' : 'succeeded';
      console.log(`[${PackageWatch.timestamp()}] build ${result} in ${PackageWatch.elapsed(Date.now() - start)}\n`);

      this.building = false;
      then();
      if (this.changedWhileBuilding) {
        this.changedWhileBuilding = false;
        this.changed();
      }
    });
  }

  private static buildScript(): string {
    return process.env.BUILD_SCRIPT || 'build';
  }

  private static isFolder(target: string): boolean {
    try {
      return fs.statSync(target).isDirectory();
    } catch {
      return false;
    }
  }

  private static timestamp(): string {
    return new Date().toTimeString().slice(0, 8);
  }

  private static elapsed(ms: number): string {
    return ms >= 1000 ? `${(ms / 1000).toFixed(2)} s` : `${ms} ms`;
  }
}

/** Builds the package in the folder the command was started in, then watches its sources ({@link PackageWatch}). */
export function watch(): PackageWatch {
  return new PackageWatch().start();
}
