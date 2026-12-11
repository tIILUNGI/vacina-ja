/**
 * Imprime apenas o cartão de vacinação indicado.
 * O CSS de impressão esconde tudo o resto e mostra o cartão em A4 horizontal.
 */
export function printVaccinationCard(elementId: string): void {
  const element = document.getElementById(elementId);
  if (!element) {
    window.print();
    return;
  }

  document.body.classList.add('vc-printing');
  element.classList.add('vc-print-active');

  const cleanup = () => {
    document.body.classList.remove('vc-printing');
    element.classList.remove('vc-print-active');
    window.removeEventListener('afterprint', cleanup);
  };

  window.addEventListener('afterprint', cleanup);
  // Pequenão atraso para o browser aplicar as classes antes de abrir a impressão.
  window.setTimeout(() => window.print(), 80);
}
