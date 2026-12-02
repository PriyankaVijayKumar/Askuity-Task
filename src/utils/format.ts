// The app writes "1 item" but "2 items", "3 items", and so on.
export const cartTitle = (count: number) =>
  count === 1 ? "Your Cart (1 item)" : `Your Cart (${count} items)`;
