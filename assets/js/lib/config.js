// Gop cau hinh chung + rieng tung ben.
export function mergeConfig(common, side) {
  return { ...(common || {}), ...(side || {}) };
}

// Lay doi tuong le ma dong ho dem nguoc se nham toi.
export function getEventForCountdown(config) {
  const key = config.dem_nguoc_toi || 'le_chinh';
  return config[key] || config.le_chinh;
}
