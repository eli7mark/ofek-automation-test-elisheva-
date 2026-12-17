import { test, expect } from '@playwright/test';
import { offices } from '../data/offices';
import { RequestPage } from '../pages/RequestPage';

for (const office of offices) {
  test.describe(office.name, { tag: '@' + office.key }, () => {
    const { min, max } = office;
    const valid = Math.floor((min + max) / 2);
    let form: RequestPage;

    test.beforeEach(async ({ page }) => {
      await page.goto('./', { waitUntil: 'domcontentloaded' });
      form = new RequestPage(page, office);
    });

    test('הגשה בגבולות המותרים ואימות ברשימת הבקשות', async () => {
      const numbers = new Set<string>();
      for (const amount of [min, max]) {
        await test.step('הגשת סכום ' + amount, async () => {
          await form.fill(amount);
          numbers.add(await form.submitSuccessfully(amount));
        });
      }
      expect(numbers.size).toBe(2);
    });

    test('חסר שדה ייחודי למשרד', async () => {
      await form.fill(valid, { unique: false });
      await form.expectRejected(office.extra.id);
    });

    for (const [title, amount] of [['מעל המקסימום', max + 1], ['מתחת למינימום', min - 1]] as const) {
      test('סכום ' + title, async () => {
        await form.fill(amount);
        await form.expectRejected('amount');
      });
    }

    test('הגשה ללא מסמך', async () => {
      await form.fill(valid, { document: false });
      if (office.pdfRequired) await form.expectRejected('pdf');
      else await form.submitSuccessfully(valid);
    });

    test('שחזור טיוטה חלקית לאחר רענון', async () => {
      await form.fill(valid, { partial: true });
      await form.saveAndReload(valid);
    });
  });
}
