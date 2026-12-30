import assert from 'node:assert/strict';
import { test } from 'node:test';
import { ExpressiveCode, pluginFrames } from '@astrojs/starlight/expressive-code';
import { toHtml, toText } from '@astrojs/starlight/expressive-code/hast';
import { commandsPlugin, consoleCommands, rowCommands } from '../commands.ts';

test('a console block copies commands, not prompts or output', () => {
  const lines = ['$ rgit status', 'On branch main', '', '$ rgit add \\', '    README.md', 'done'];
  assert.deepEqual(consoleCommands(lines), [
    { line: 0, length: 1, code: 'rgit status' },
    { line: 3, length: 2, code: 'rgit add \\\n    README.md' },
  ]);
});

test('two backslashes at the end of a line do not join the next line', () => {
  assert.deepEqual(consoleCommands(['$ echo hi\\\\', 'hi\\']), [{ line: 0, length: 1, code: 'echo hi\\\\' }]);
});

test('a hash in a quoted string is not a note', () => {
  assert.deepEqual(rowCommands(['echo "a  # b"', "echo 'a  # b'  # don't"]), [
    { line: 0, length: 1, code: 'echo "a  # b"' },
    { line: 1, length: 1, code: "echo 'a  # b'", note: "don't" },
  ]);
});

test('a commands block splits the note from the command', () => {
  assert.deepEqual(rowCommands(['rgit agent install   # every app', '', 'echo "a # b"', '# only a note']), [
    { line: 0, length: 1, code: 'rgit agent install', note: 'every app' },
    { line: 2, length: 1, code: 'echo "a # b"' },
  ]);
});

test('a command on two lines shows its note once', async () => {
  const engine = new ExpressiveCode({ plugins: [pluginFrames(), commandsPlugin()] });
  const code = 'rgit commit \\\n  -m "hi"  # save work';
  const { renderedGroupAst } = await engine.render({ language: 'sh', meta: 'commands', code });
  const text = toText(renderedGroupAst);
  assert.equal(text.split('save work').length, 2);
  assert.match(text, /-m "hi"/);
});

test('each copy button of a rendered block holds one command', async () => {
  const engine = new ExpressiveCode({ plugins: [pluginFrames(), commandsPlugin()] });
  const copied = async (language: string, meta: string, code: string) => {
    const { renderedGroupAst } = await engine.render({ language, meta, code });
    return [...toHtml(renderedGroupAst).matchAll(/data-code="([^"]*)"/g)].map((match) => match[1]);
  };

  assert.deepEqual(await copied('console', '', '$ rgit log\nabc\n$ rgit \\\n  diff'), [
    'rgit log',
    'rgit \\\u007f  diff',
  ]);
  assert.deepEqual(await copied('sh', 'commands', 'rgit log  # history\nrgit diff'), ['rgit log', 'rgit diff']);
  assert.deepEqual(await copied('sh', '', 'rgit log\nrgit diff'), ['rgit log\u007frgit diff']);
});
