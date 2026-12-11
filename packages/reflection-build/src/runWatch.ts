#!/usr/bin/env node

import { watch } from './watch';

// Run the watch in this process, on node's own file watcher.
watch();
