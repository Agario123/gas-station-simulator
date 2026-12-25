// Scatters trees by a recipe, so they always end up in the same places. A different number gives a different wood
export const makeTrees = seed => {
  const random = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  return (count, x0, x1, z0, z1, skip = () => false) => {
    const list = [];
    for (let tries = 0; list.length < count && tries < count * 20; tries++) {
      const x = Math.round(x0 + random() * (x1 - x0)), z = Math.round(z0 + random() * (z1 - z0));
      if (!skip(x, z) && list.every(t => Math.hypot(t.x - x, t.z - z) > 6)) list.push({ kind: 'tree', x, z, size: 1.3 + random() * 0.8, shade: true });
    }
    return list;
  };
};
