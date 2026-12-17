import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { parse } from 'yaml';
import { normalizeConfig } from '../src/config';

it.each(['README.md', 'README.pl.md'])('the example in %s is a valid configuration', (file) => {
  const yaml = /```yaml\n([\s\S]*?)```/.exec(readFileSync(file, 'utf8'))![1];
  expect(normalizeConfig(parse(yaml)).outside.image).toContain('/local/');
});
