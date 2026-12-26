// Porównanie wyjścia programu z oczekiwanym wynikiem.
// Zasada: każda oczekiwana linia musi pojawić się (w kolejności) na końcu którejś
// linii wyjścia – dzięki temu komunikaty typu "Podaj liczbę: " nie psują testu.
export function checkOutput(output, expected) {
  const norm = (s) => s.replace(/\r/g, '').split('\n').map((l) => l.replace(/\s+/g, ' ').trim()).filter((l) => l.length);
  const outLines = norm(output);
  const expLines = norm(expected);
  let k = 0;
  for (const exp of expLines) {
    let found = false;
    while (k < outLines.length) {
      const line = outLines[k++];
      if (line === exp) { found = true; break; }
      if (line.endsWith(exp)) {
        const before = line[line.length - exp.length - 1];
        if (!/[\p{L}\p{N}.,-]/u.test(before) || !/^[\p{L}\p{N}]/u.test(exp)) { found = true; break; }
      }
    }
    if (!found) return false;
  }
  return true;
}
