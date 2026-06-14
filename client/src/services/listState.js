export function upsertById(items, nextItem) {
  const index = items.findIndex((item) => Number(item.id) === Number(nextItem.id));
  if (index === -1) {
    return [...items, nextItem];
  }

  const copy = [...items];
  copy[index] = nextItem;
  return copy;
}

export function removeById(items, id) {
  return items.filter((item) => Number(item.id) !== Number(id));
}

export function sortById(items, direction = 'ASC') {
  const sorted = [...items].sort((a, b) => Number(a.id) - Number(b.id));
  if (String(direction).toUpperCase() === 'DESC') {
    sorted.reverse();
  }

  return sorted;
}
