export function getMTUsNumber(item) {
  // Extract the hour and minute from mtu_from
  const date = new Date(item.mtu_from);
  const hours = date.getHours();
  const minutes = date.getMinutes();

  // Calculate the MTU number per 15 minutes (4 intervals per hour)
  return hours * 4 + Math.floor(minutes / 15) + 1;
}
