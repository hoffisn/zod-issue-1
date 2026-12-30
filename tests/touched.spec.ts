import { expect, test, type Page } from '@playwright/test';

const bothFields = { text: true, number: true };

function form(page: Page) {
    const state = page.getByTestId('form-state');
    return {
        text: page.getByLabel('Текст'),
        number: page.getByLabel('Число'),
        submit: page.getByRole('button', { name: 'Отправить' }),
        readState: () => state.evaluate((el) => JSON.parse(el.textContent!)),
    };
}

test.beforeEach(async ({ page }) => {
    await page.goto('/tests/fixtures/form.html');
});

test('потеря фокуса отмечает только посещённое поле', async ({ page }) => {
    const { text, number, readState } = form(page);
    await expect.poll(async () => (await readState()).touched).toEqual({});

    await text.focus();
    await text.blur();
    await expect
        .poll(async () => (await readState()).touched)
        .toEqual({ text: true });
    await expect(text).toHaveAttribute('aria-invalid', 'true');
    await expect(number).toHaveAttribute('aria-invalid', 'false');
});

test('первая отправка отмечает оба поля, включая отсутствующее во входных данных', async ({
    page,
}) => {
    const { text, number, submit, readState } = form(page);
    await submit.click();

    await expect(text).toHaveAccessibleDescription(/\S/);
    await expect(number).toHaveAccessibleDescription(/\S/);
    await expect.poll(readState).toEqual({
        touched: bothFields,
        values: { number: -1 },
        undefinedFields: ['text'],
        isSubmitting: false,
    });
});

test('очистка одного поля сохраняет его ключ и значение соседнего поля', async ({
    page,
}) => {
    const { text, number, readState } = form(page);
    await text.fill('Пример');
    await number.fill('7');
    await text.clear();
    await expect.poll(readState).toMatchObject({
        values: { number: 7 },
        undefinedFields: ['text'],
    });

    await text.fill('Новый текст');
    await number.clear();
    await expect.poll(readState).toMatchObject({
        values: { text: 'Новый текст' },
        undefinedFields: ['number'],
    });
});

test('повторная отправка после очистки отмечает оба поля', async ({ page }) => {
    const { text, number, submit, readState } = form(page);
    await submit.click();
    await text.fill('Пример');
    await number.fill('7');
    await text.clear();
    await number.clear();
    await number.press('Enter');

    await expect(text).toHaveAccessibleDescription(/\S/);
    await expect(number).toHaveAccessibleDescription(/\S/);
    await expect.poll(readState).toEqual({
        touched: bothFields,
        values: {},
        undefinedFields: ['number', 'text'],
        isSubmitting: false,
    });
});

test('ноль проходит проверку и отправка завершается', async ({ page }) => {
    const { text, number, submit, readState } = form(page);
    await text.fill('Пример');
    await number.fill('0');
    await submit.click();

    const result = page.getByRole('region', { name: 'Отправленные данные' });
    await expect(result.locator('strong')).toHaveText(['Пример', '0']);
    await expect.poll(readState).toEqual({
        touched: bothFields,
        values: { text: 'Пример', number: 0 },
        undefinedFields: [],
        isSubmitting: false,
    });
});
