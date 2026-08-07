export const formatPrice = (value: number) => {
  if (value >= 1000000) {
    const val = (value / 1000000).toFixed(2).replace(/\.0$/, "");
    return `£ ${val}M`;
  }

  if (value >= 1000) {
    const val = (value / 1000).toFixed(2).replace(/\.0$/, "");
    return `£ ${val}K`;
  }

  return `£ ${value}`;
};
