export const mergeMap = <K, V>(map1: Map<K, V>, map2: Map<K, V>): Map<K, V> => {
  const map3 = new Map<K, V>(map1);

  for (const [key, value] of map2) {
    map3.set(key, value);
  }

  return map3;
};
