// Finds text anywhere in a field, ignoring case. Special characters are escaped,
// so user input is never run as a pattern.
export const containsText = (text) => ({
  $regex: text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'),
  $options: 'i',
});

// A page past the end becomes the last page, such as after deleting its last item.
export function getPageInfo(total, requestedPage, pageSize) {
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const page = Math.min(requestedPage, totalPages);
  return { total, totalPages, page, skip: (page - 1) * pageSize };
}
