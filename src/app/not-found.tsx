import Link from "next/link";

export default function NotFound() {
  return (
    <div className="py-16 text-center space-y-4">
      <h1 className="text-3xl font-bold text-white">Página não encontrada</h1>
      <p className="text-sm text-slate-400">
        O recurso solicitado não existe ou foi movido.
      </p>
      <Link
        href="/"
        className="inline-block px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-sm font-medium text-white"
      >
        Voltar ao início
      </Link>
    </div>
  );
}
