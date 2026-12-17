import { expect, Page } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { Office, applicant } from '../data/offices';

const pdf = join(__dirname, '../data/sample.pdf');

export class RequestPage {
  constructor(private page: Page, private office: Office) {}

  private field(id: string) {
    return this.page.locator('#' + id);
  }

  private button(name: string) {
    return this.page.getByRole('button', { name, exact: true });
  }

  async fill(amount: number, { document = true, unique = true, partial = false } = {}) {
    await this.field('office').selectOption({ label: this.office.name });
    for (const [id, value] of Object.entries(applicant)) {
      if (partial && id === 'email') continue;
      await this.field(id).fill(value);
    }
    const { id, kind, value } = this.office.extra;
    if (unique) {
      if (kind === 'select') await this.field(id).selectOption({ label: value });
      else await this.field(id).fill(value);
    }
    await this.field('amount').fill(String(amount));
    if (document) {
      await this.field('pdf').setInputFiles(pdf);
      await expect(this.page.getByText('מסמך מצורף: sample.pdf')).toBeVisible();
    }
  }

  async submitSuccessfully(amount: number) {
    await this.button('שליחת בקשה').click();
    const message = this.page.locator('output');
    const success = /הבקשה נשלחה בהצלחה.*מספר בקשה\s+(\d+)/;
    await expect(message).toHaveText(success);
    const number = (await message.innerText()).match(success)![1];
    await this.button('הבקשות שלי').click();
    const record = this.page.locator('dialog article').filter({ hasText: 'בקשה ' + number + ' ·' });
    await expect(record).toBeVisible();
    for (const value of [this.office.name, applicant.applicant, amount.toLocaleString('en-US') + ' ₪', 'נשלחה']) {
      await expect(record).toContainText(value);
    }
    await this.button('סגירה').click();
    return number;
  }

  async expectRejected(id: string) {
    await this.button('שליחת בקשה').click();
    const error = this.field(id + '-err');
    await expect(error).toBeVisible();
    await expect(error).toHaveText(id === 'amount' ? /הסכום חייב להיות בין/ : 'שדה חובה');
    await this.button('הבקשות שלי').click();
    await expect(this.page.getByRole('dialog')).toContainText('עדיין אין בקשות');
  }

  async saveAndReload(amount: number) {
    await this.button('שמירת טיוטה').click();
    await expect(this.page.locator('output')).toHaveText('הטיוטה נשמרה בהצלחה');
    await this.field('email').fill('unsaved@example.com');
    await this.page.reload();
    await expect(this.field('office').locator('option:checked')).toHaveText(this.office.name);
    const extra = this.office.extra;
    const saved = { ...applicant, email: '', amount: String(amount), [extra.id]: extra.value };
    for (const [id, value] of Object.entries(saved)) {
      await expect(this.field(id)).toHaveValue(value);
    }
    const file = await this.field('pdf').evaluate(async (input: HTMLInputElement) => {
      const item = input.files?.[0];
      return item && { name: item.name, bytes: Array.from(new Uint8Array(await item.arrayBuffer())) };
    });
    expect(file).toEqual({ name: 'sample.pdf', bytes: Array.from(readFileSync(pdf)) });
  }
}
