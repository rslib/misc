import type { ExpressiveCodePlugin } from '@astrojs/starlight/expressive-code';
import { addClassName, EXIT, h, select, selectAll, visit } from '@astrojs/starlight/expressive-code/hast';

export interface Command {
  /** Index of the command's first line. */
  line: number;
  /** Number of lines, more than one after a trailing backslash. */
  length: number;
  /** The text to copy, with no prompt and no note. */
  code: string;
  note?: string;
}

export const COMMANDS_PLUGIN = 'Harbor commands';

const PROMPT = '$ ';
// Two spaces and a hash start a note. A hash in a quoted string belongs to the command.
const NOTE = /^((?:'[^']*'|"(?:\\[^]|[^"\\])*"|\\[^]|[^'"\\])+?)(?<=\S)\s{2,}#\s*(.+)$/;

/** Find the commands in a `console` block, where each command starts with `$ ` and the rest is output. */
export function consoleCommands(lines: string[]): Command[] {
  return joinLines(lines, (line) => line.startsWith(PROMPT)).map((command) => ({
    ...command,
    code: command.code.slice(PROMPT.length),
  }));
}

/** Find the commands in a `commands` block, where each line is one command with an optional `  # note`. */
export function rowCommands(lines: string[]): Command[] {
  return joinLines(lines, (line) => line.trim() !== '' && !line.startsWith('#')).map((command) => {
    const [, code, note] = command.code.match(NOTE) ?? [];
    return code ? { ...command, code, note } : command;
  });
}

function joinLines(lines: string[], isStart: (line: string) => boolean): Command[] {
  const commands: Command[] = [];
  for (let line = 0; line < lines.length; line++) {
    if (!isStart(lines[line])) continue;
    let end = line;
    while (continues(lines[end]) && end + 1 < lines.length) end++;
    commands.push({ line, length: end - line + 1, code: lines.slice(line, end + 1).join('\n') });
    line = end;
  }
  return commands;
}

/** An even number of backslashes at the end is text, not a line that goes on. */
function continues(line: string): boolean {
  return /(?<!\\)(?:\\\\)*\\$/.test(line);
}

/**
 * Give each command in a terminal block its own copy button.
 *
 * It changes `console` blocks and blocks with the `commands` word after the language.
 */
export function commandsPlugin(): ExpressiveCodePlugin {
  return {
    name: COMMANDS_PLUGIN,
    hooks: {
      postprocessRenderedBlock({ codeBlock, renderData }) {
        const isRows = codeBlock.metaOptions.getBoolean('commands') === true;
        if (!isRows && codeBlock.language !== 'console') return;

        const source = codeBlock.getLines().map((line) => line.text);
        const commands = isRows ? rowCommands(source) : consoleCommands(source);
        if (commands.length === 0) return;

        const block = renderData.blockAst;
        const rows = selectAll('pre > code > .ec-line', block);
        if (rows.length !== source.length) return;

        const copy = select('.copy', block);
        visit(block, (node, index, parent) => {
          if (node !== copy || !parent || index === undefined) return;
          parent.children.splice(index, 1);
          return EXIT;
        });

        addClassName(block, isRows ? 'hb-rows' : 'hb-console');
        for (const { line, length, code, note } of commands) {
          code.split('\n').forEach((text, i) => {
            const row = rows[line + i];
            addClassName(row, 'hb-command');
            if (i === 0) addClassName(row, 'hb-first');
            // A later line keeps its colors, unless it holds the note that moves to the first line.
            if (i > 0 && !(note && i === length - 1)) return;
            select('.code', row)!.children = [
              h('span', { class: i === 0 ? 'hb-text' : undefined }, text),
              ...(note && i === 0 ? [h('span', { class: 'hb-note' }, note)] : []),
            ];
          });
          if (!copy) continue;
          const button = structuredClone(copy);
          // Expressive Code's copy script reads U+007F as a line break.
          select('button', button)!.properties.dataCode = code.replace(/\n/g, '\u007f');
          rows[line].children.push(button);
        }
      },
    },
  };
}
