/**
 * Dia do calendário no fuso do aparelho, no formato AAAA-MM-DD.
 *
 * Existe porque `toISOString().slice(0, 10)` devolve o dia em UTC: no Brasil
 * (UTC-3), das 21h à meia-noite ele já responde "amanhã". O registro do jantar
 * caía no dia seguinte e a marcação de ferro de "hoje" sumia à noite.
 *
 * Toda data de "hoje" que é gravada ou comparada passa por aqui.
 * Sem imports de propósito: o teste roda este arquivo direto no Node.
 */
export function dataLocalISO(data: Date = new Date()): string {
  const ano = String(data.getFullYear()).padStart(4, '0');
  const mes = String(data.getMonth() + 1).padStart(2, '0');
  const dia = String(data.getDate()).padStart(2, '0');
  return `${ano}-${mes}-${dia}`;
}
