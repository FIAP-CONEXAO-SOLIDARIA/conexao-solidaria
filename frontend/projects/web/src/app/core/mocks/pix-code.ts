/**
 * Gera um código Pix "copia e cola" (BR Code, padrão EMV) com aparência real para o mock.
 * Não é pagável: a chave e o recebedor são fictícios.
 */
export function mockPixCode(amount: number, txid: string): string {
  const field = (id: string, value: string) => id + String(value.length).padStart(2, '0') + value;
  const merchantAccount =
    field('00', 'br.gov.bcb.pix') + field('01', 'pix@esperancasolidaria.org.br');
  const payload =
    field('00', '01') +
    field('26', merchantAccount) +
    field('52', '0000') +
    field('53', '986') +
    field('54', amount.toFixed(2)) +
    field('58', 'BR') +
    field('59', 'ESPERANCA SOLIDARIA') +
    field('60', 'SAO PAULO') +
    field('62', field('05', txid.replace(/-/g, '').slice(0, 25))) +
    '6304';
  return payload + crc16(payload);
}

/** CRC16-CCITT (polinômio 0x1021, início 0xFFFF), exigido no fim do BR Code. */
function crc16(text: string): string {
  let crc = 0xffff;
  for (const char of text) {
    crc ^= char.charCodeAt(0) << 8;
    for (let bit = 0; bit < 8; bit++) {
      crc = crc & 0x8000 ? (crc << 1) ^ 0x1021 : crc << 1;
      crc &= 0xffff;
    }
  }
  return crc.toString(16).toUpperCase().padStart(4, '0');
}
