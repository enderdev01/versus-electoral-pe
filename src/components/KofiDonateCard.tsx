const KOFI_URL = "https://ko-fi.com/onilabs";

/** Donation card that opens Ko-fi directly in a new tab. */
export function KofiDonateCard() {
  return (
    <div className="hoja flex h-full flex-col items-center justify-center p-5 text-center">
      <h2 className="titular text-2xl">Ko-fi</h2>
      <p className="mt-2 text-tinta-2">Invítanos un café con tarjeta o PayPal desde cualquier país.</p>
      <a href={KOFI_URL} target="_blank" rel="noopener noreferrer" className="boton mt-4">
        Donar en Ko-fi
        <span className="sr-only">(se abre en otra pestaña)</span>
      </a>
    </div>
  );
}
