import geoipLite from 'geoip-lite';

// Optionally: call geoipLite.reloadData() when updating DB
export function lookup(ip?: string) {
  if (!ip) return null;
  try {
    const info = geoipLite.lookup(ip);
    if (!info) return null;
    return {
      country: info.country,
      region: info.region,
      city: info.city,
      ll: info.ll
    };
  } catch (err) {
    return null;
  }
}

export default { lookup };
