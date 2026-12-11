import * as fs from 'fs';
import * as os from 'os';
import * as path from 'path';

/**
 * THE WATCH MODE REBUILDS A PACKAGE WITH NODE'S OWN FILE WATCHER. The package installs no task runner for it, so the
 * suite stands one in that cannot be loaded: a watch that still asks for it fails every case here.
 *
 * The first case watches a real folder with the system's own watcher and waits for each build it must bring. The
 * others stand the system's watchers in, so that the case itself says what a watcher tells of and when, and counts
 * builds exactly on any machine, however busy.
 */
jest.mock(
  'gulp',
  () => {
    throw new Error('the watch mode asked for a task runner, and the package installs none');
  },
  { virtual: true }
);
jest.mock('child_process');

import { exec } from 'child_process';
import { watch } from '../src/watch';

/** One build the watch asked for: the command it ran, and the hand that ends it. */
type AskedBuild = { command: string; end: (failed?: boolean) => void };

/** What the watch is expected to hand back: a hold on its watching that a caller can let go. */
type Watching = { close(): void };

/** What a watcher tells its listener: the kind of change, and the name of what changed beside the watched folder. */
type Told = (event: string, name: string | null) => void;

/** One of the system's watchers, stood in for: the folder it watches, its listener, and whether it was let go. */
type StoodIn = { folder: string; tell: Told; closed: boolean };

describe('the watch mode', () => {
  const asked: AskedBuild[] = [];
  let root: string;
  let watching: Watching | undefined;
  let buildScript: string | undefined;

  /** Whether a build the watch asks for ends at once; a case that holds one sets it false. */
  let endAtOnce = true;

  beforeEach(() => {
    asked.length = 0;
    endAtOnce = true;
    buildScript = process.env.BUILD_SCRIPT;
    delete process.env.BUILD_SCRIPT;
    root = fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(), 'reflection-watch-')));
    fs.mkdirSync(path.join(root, 'src', 'deep'), { recursive: true });
    fs.writeFileSync(path.join(root, 'src', 'a.ts'), 'export const a = 1;\n');
    fs.writeFileSync(path.join(root, 'src', 'deep', 'b.ts'), 'export const b = 1;\n');
    fs.writeFileSync(path.join(root, 'index.ts'), "export * from './src/a';\n");
    jest.spyOn(console, 'log').mockImplementation(() => undefined);
    jest.spyOn(process, 'cwd').mockReturnValue(root);
    (exec as unknown as jest.Mock).mockImplementation(
      (command: string, done: (error: Error | null, stdout: string, stderr: string) => void) => {
        const build: AskedBuild = {
          command,
          end: (failed) => done(failed ? new Error('the build failed') : null, '', ''),
        };
        asked.push(build);
        if (endAtOnce) {
          build.end();
        }
      }
    );
  });

  afterEach(() => {
    watching?.close();
    watching = undefined;
    jest.restoreAllMocks();
    (exec as unknown as jest.Mock).mockReset();
    if (buildScript === undefined) {
      delete process.env.BUILD_SCRIPT;
    } else {
      process.env.BUILD_SCRIPT = buildScript;
    }
    // The package's node types are older than `rmSync`; the node it runs on has it.
    (fs as unknown as { rmSync(target: string, how: { recursive: boolean; force: boolean }): void }).rmSync(root, {
      recursive: true,
      force: true,
    });
  });

  const pause = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

  /** Waits until the watch has asked for `count` builds, looking every few milliseconds; fails after five seconds. */
  const builds = async (count: number, what: string): Promise<void> => {
    const began = Date.now();
    while (asked.length < count) {
      if (Date.now() - began > 5000) {
        throw new Error(`waited five seconds for ${what}: ${asked.length} of ${count} builds were asked`);
      }
      await pause(20);
    }
  };

  /** Waits well past the watch's own quiet moment: long enough for a build to have been asked, had one been due. */
  const aQuietWhile = () => pause(600);

  /** Starts the watch and waits for the build it makes at the start. */
  const started = async (): Promise<void> => {
    // The package's files were written a moment ago: the watch begins after them, never in their millisecond.
    await pause(30);
    watching = watch() as unknown as Watching;
    await builds(1, 'the build at the start');
  };

  /** Stands the system's watchers in (the suite's doc) and answers them as the watch asks for each. */
  const watchersStoodIn = (): StoodIn[] => {
    const stood: StoodIn[] = [];
    jest.spyOn(jest.requireActual<typeof fs>('fs'), 'watch').mockImplementation(((
      folder: string,
      _how: unknown,
      tell: Told
    ) => {
      const one: StoodIn = { folder, tell, closed: false };
      stood.push(one);
      return { on: () => undefined, close: () => void (one.closed = true) };
    }) as unknown as typeof fs.watch);
    return stood;
  };

  /** Saves a file of the package now, so that the file system says it changed since the watch began. */
  const saved = (...beside: string[]): string => {
    fs.writeFileSync(path.join(root, ...beside), `// saved at ${Date.now()}\n`);
    return path.join(...beside.slice(1));
  };

  it('with the system’s own watcher: builds at the start, then for a save deep under src, for index.ts, and under a test folder made later', async () => {
    await started();
    expect(asked[0].command).toBe('npm run --silent build');

    fs.writeFileSync(path.join(root, 'src', 'deep', 'b.ts'), 'export const b = 2;\n');
    await builds(2, 'the build after a save deep under src');

    fs.writeFileSync(path.join(root, 'index.ts'), "export * from './src/deep/b';\n");
    await builds(3, 'the build after a save of index.ts');

    fs.mkdirSync(path.join(root, 'test'));
    await builds(4, 'the build after a test folder was made');
    fs.writeFileSync(path.join(root, 'test', 'a.test.ts'), "it('holds', () => undefined);\n");
    await builds(5, 'the build after a save under the test folder made later');
  }, 30000);

  it('builds once more, not once each, for what changes while a build runs, and runs the script the package names', async () => {
    process.env.BUILD_SCRIPT = 'build:dev';
    const stood = watchersStoodIn();
    await started();
    expect(asked[0].command).toBe('npm run --silent build:dev');
    const ofSrc = stood.find((one) => one.folder === path.join(root, 'src'));
    endAtOnce = false;

    ofSrc?.tell('change', saved('src', 'a.ts'));
    await builds(2, 'the build after the first save');
    ofSrc?.tell('change', saved('src', 'a.ts'));
    ofSrc?.tell('change', saved('src', 'deep', 'b.ts'));
    stood.find((one) => one.folder === root)?.tell('change', saved('.', 'index.ts'));
    await aQuietWhile();
    expect(asked).toHaveLength(2);

    asked[1].end(true);
    await builds(3, 'the one build after the running build ended');
    asked[2].end();
    await aQuietWhile();
    expect(asked).toHaveLength(3);
  }, 15000);

  it('counts only what changed since the watch began, and a file that is gone', async () => {
    const stood = watchersStoodIn();
    await started();
    const ofTheFolder = stood.find((one) => one.folder === root);
    const ofSrc = stood.find((one) => one.folder === path.join(root, 'src'));
    expect(stood).toHaveLength(2);

    // Told of files that were written before the watch began: the build at the start has read them.
    ofSrc?.tell('change', 'a.ts');
    ofSrc?.tell('change', path.join('deep', 'b.ts'));
    ofTheFolder?.tell('change', 'index.ts');
    ofTheFolder?.tell('rename', 'src');
    await aQuietWhile();
    expect(asked).toHaveLength(1);

    // The same file, saved now.
    ofSrc?.tell('change', saved('src', 'a.ts'));
    await builds(2, 'the build after a file changed since the watch began');
    await aQuietWhile();
    expect(asked).toHaveLength(2);

    // A file that is no longer there.
    fs.unlinkSync(path.join(root, 'src', 'deep', 'b.ts'));
    ofSrc?.tell('rename', path.join('deep', 'b.ts'));
    await builds(3, 'the build after a file was removed');
  }, 15000);

  it('builds nothing for what changes outside src, test and index.ts, and lets go of every watcher when it is closed', async () => {
    const stood = watchersStoodIn();
    await started();
    const ofTheFolder = stood.find((one) => one.folder === root);
    const ofSrc = stood.find((one) => one.folder === path.join(root, 'src'));

    fs.mkdirSync(path.join(root, 'dist'));
    ofTheFolder?.tell('rename', 'dist');
    ofTheFolder?.tell('change', saved('.', 'package.json'));
    ofTheFolder?.tell('change', saved('.', 'index.d.ts'));
    await aQuietWhile();
    expect(asked).toHaveLength(1);

    watching?.close();
    expect(stood.map((one) => one.closed)).toEqual([true, true]);
    ofSrc?.tell('change', saved('src', 'a.ts'));
    await aQuietWhile();
    expect(asked).toHaveLength(1);
  }, 15000);
});
