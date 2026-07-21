const rand = (len: number) =>
  Math.random()
    .toString(36)
    .slice(2, 2 + len)
    .toUpperCase();

export const newId = (prefix: string) =>
  `${prefix}-${Date.now().toString(36)}${rand(3)}`.toLowerCase();

export const newAdId = () => `ad-${Math.floor(1000 + Math.random() * 9000)}`;

export const newPaymentId = () =>
  `pay-${Math.floor(90000 + Math.random() * 9999)}`;

export const newReference = () => `REF-${rand(6)}`;

export const newReceipt = () =>
  `RCPT-${new Date().getFullYear()}-${String(
    Math.floor(1000 + Math.random() * 9000)
  )}`;
