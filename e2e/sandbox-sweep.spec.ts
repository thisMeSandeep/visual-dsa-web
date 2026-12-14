import { expect, test, type ConsoleMessage } from '@playwright/test';

import { TOPIC_IDS, TOPIC_SANDBOXES } from '@/content/registry';
import { FIELDS, toolFields, type FieldId } from '@/screens/sandbox/fields';

/**
 * Every sandbox tool (F-601–F-606): loads each preset, runs each operation on the first one with
 * valid input, then Undo and Reset, failing on a step the canvas can't draw or a console error.
 * Operations may end in an error step (popping an empty stack): that's a canvas step, not a fail.
 */
const DRAW_FAILED = 'This step couldn’t be drawn';
const TOOL_TIMEOUT_MS = 120_000;

/** Valid text for each field; values and numbers come from the Random button. */
const SAMPLE: Partial<Record<FieldId, string>> = {
  from: 'A',
  to: 'B',
  index: '0',
  left: '0',
  right: '1',
  loop: '1',
  target: '7',
  key: 'Ann',
  value: '7',
  targetSum: '12',
  p: '6',
  q: '9',
  newInterval: '6-9',
  word: 'Level',
  letters: 'ABC',
  itemA: 'A',
  itemB: 'B',
};

const isFaviconMiss = (message: ConsoleMessage) => message.location().url.endsWith('/favicon.ico');

for (const topicId of TOPIC_IDS) {
  for (const tool of TOPIC_SANDBOXES[topicId] ?? []) {
    test(`${topicId} / ${tool.id}: every preset and operation draws`, async ({ page }) => {
      test.setTimeout(TOOL_TIMEOUT_MS);
      const problems: string[] = [];
      page.on('pageerror', (error) => problems.push(`page error: ${error.message}`));
      page.on('console', (message) => {
        if (message.type() === 'error' && !isFaviconMiss(message)) {
          problems.push(`console error: ${message.text()}`);
        }
      });

      await page.goto(`/topic/${topicId}/play`);
      const main = page.getByRole('main');
      const controls = page.getByRole('form', { name: 'Sandbox controls' });
      const tools = TOPIC_SANDBOXES[topicId]!;
      if (tools.length > 1) {
        await controls.getByRole('radio', { name: tool.label, exact: true }).click();
      }
      const drawn = async (what: string) => {
        await page.keyboard.press('End');
        await expect(main.locator('svg[role="img"] > g'), what).toBeAttached();
        await expect(main.getByText(DRAW_FAILED), what).toHaveCount(0);
      };

      for (const preset of [...tool.presets].reverse()) {
        await controls.getByRole('radio', { name: preset.label, exact: true }).click();
        await drawn(`preset ${preset.id}`);
      }

      const fields = toolFields(tool.operations.map((operation) => operation.input));
      for (const operation of tool.operations) {
        if (operation.input === 'slider') {
          const thumb = controls.getByRole('slider', { name: operation.label });
          await thumb.focus();
          await page.keyboard.press('ArrowRight');
          await page.keyboard.press('ArrowRight');
          await drawn(`slider ${operation.id}`);
          continue;
        }
        for (const id of fields) {
          const field = controls.getByRole('textbox', { name: FIELDS[id].label });
          const sample = SAMPLE[id];
          if (sample !== undefined) await field.fill(sample);
          else if (FIELDS[id].random) {
            const name = FIELDS[id].random.label;
            await controls.getByRole('button', { name, exact: true }).click();
          }
        }
        await controls.getByRole('button', { name: operation.label, exact: true }).click();
        await expect(controls.locator('[aria-invalid="true"]'), operation.id).toHaveCount(0);
        await drawn(`operation ${operation.id}`);
      }

      const undo = page.getByRole('button', { name: 'Undo' });
      if (await undo.isEnabled()) {
        await undo.click();
        await drawn('undo');
      }
      await page.getByRole('button', { name: 'Reset' }).click();
      await drawn('reset');
      expect(problems, `${topicId} / ${tool.id}: errors`).toEqual([]);
    });
  }
}
