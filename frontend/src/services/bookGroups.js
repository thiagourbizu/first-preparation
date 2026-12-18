export const BOOK_GROUPS = [
  { id: 'old', label: 'Old sources' },
  { id: 'new', label: 'New sources' },
];

const NEW_BOOKS = new Set([
  'EnglishRevealed',
  'KSE Academy',
  'Autoenglish',
  'UsingEnglish',
  'EnglishSmarts',
]);

export function getBookGroup(key) {
  return NEW_BOOKS.has(key) ? 'new' : 'old';
}

export function groupBooks(books) {
  return BOOK_GROUPS
    .map((group) => ({
      ...group,
      books: books.filter((book) => book.group === group.id),
    }))
    .filter((group) => group.books.length > 0);
}
