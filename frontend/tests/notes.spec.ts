import { test, expect } from '@playwright/test';

const sharePages = [
  { format: 'embedded JSON', id: '00000000-0000-4000-8000-000000000001' },
  { format: 'legacy stream', id: '00000000-0000-4000-8000-000000000002' },
];

for (const { format, id } of sharePages) {
  test('imports a ChatGPT share with ' + format + ' as an editable note', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('button', { name: 'Import ChatGPT chats' }).click();
    const dialog = page.getByRole('dialog');
    await dialog.getByRole('textbox', { name: 'ChatGPT shared link' }).fill('https://chatgpt.com/share/' + id);

    const read = page.waitForResponse((response) =>
      new URL(response.url()).pathname === '/api/imports/chatgpt-link' && response.request().method() === 'POST',
    );
    await dialog.getByRole('button', { name: 'Read shared chat' }).click();
    const response = await read;
    expect(response.ok(), 'Import response: ' + await response.text()).toBe(true);

    const title = 'Local-first storage';
    await expect(dialog.getByText(title, { exact: true })).toBeVisible();
    await dialog.getByRole('button', { name: 'Save as editable note' }).click();
    await expect(page.getByRole('button', { name: title, exact: true })).toBeVisible();

    await page.reload();
    await expect(page.getByRole('textbox', { name: 'Note title', exact: true })).toHaveValue(title);
    await expect(page.getByText('Local-first', { exact: true })).toBeVisible();
    await page.getByRole('button', { name: 'Edit', exact: true }).click();
    await expect(page.getByRole('textbox', { name: 'Question', exact: true })).toHaveValue('What is local-first storage?');
    await expect(page.getByRole('textbox', { name: 'Answer', exact: true })).toHaveValue('**Local-first** storage keeps a copy of your notes on this device.');
  });
}
