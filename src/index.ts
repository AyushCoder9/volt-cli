#!/usr/bin/env node

import { CLI } from "./core/CLI";
const cli = new CLI();
cli.run(process.argv);
