export type Office = {
  key: string;
  name: string;
  min: number;
  max: number;
  pdfRequired: boolean;
  extra: { id: string; kind: 'input' | 'select'; value: string };
};

export const offices: Office[] = [
  {
    key: 'culture', name: 'משרד התרבות', min: 1000, max: 100000, pdfRequired: true,
    extra: { id: 'participants', kind: 'input', value: '25' },
  },
  {
    key: 'sport', name: 'משרד הספורט', min: 500, max: 50000, pdfRequired: false,
    extra: { id: 'activity', kind: 'select', value: 'שחייה' },
  },
  {
    key: 'science', name: 'משרד המדע', min: 5000, max: 200000, pdfRequired: true,
    extra: { id: 'institution', kind: 'input', value: 'מכללת הדוגמה' },
  },
];

export const applicant = {
  applicant: 'בדיקה לדוגמה',
  identity: '000000000',
  email: 'ofek-test@example.com',
};
