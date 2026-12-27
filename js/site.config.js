// Paste a link between the quotes and every button for it on the page goes there.
// For example: discord: 'https://discord.gg/yourcode',
// While a link is empty, its buttons open a short note that says it isn't open yet.
window.SITE_LINKS = {
  standard: '',  // store page, Standard Edition
  deluxe: '',    // store page, Deluxe Edition
  founding: '',  // store page, Founding Crew Edition. Let the store stop at 15 copies too
  early: '',     // early access sign-up form
  discord: '',
  youtube: '',
  x: '',
  account: ''
};

// How many copies of a limited edition exist, and how many of them are really sold or reserved.
// The page shows the rest, for example "11 of 15 available" when 4 are taken.
window.SITE_STOCK = {
  founding: { total: 15, taken: 0 }
};
