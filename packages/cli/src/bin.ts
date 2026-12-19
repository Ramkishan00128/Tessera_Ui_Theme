#!/usr/bin/env node
import { createCliProgram } from './index.ts';

const program = createCliProgram();
await program.parseAsync(process.argv);
