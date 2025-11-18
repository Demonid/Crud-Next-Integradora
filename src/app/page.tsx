"use client";

import { useState } from "react";
import useSWR from "swr";

const fetcher = (url: string) => fetch(url).then((res) => res.json());

export default function Home() {
  const [btcInput, setBtcInput] = useState("");
  const [compras, setCompras] = useState<
    { btc: number; fecha: string; id: string }[]
  >([]);
  const [editandoId, setEditandoId] = useState<string | null>(null);

  // Precio actual de Bitcoin
  const { data } = useSWR(
    "https://api.coingecko.com/api/v3/simple/price?ids=bitcoin&vs_currencies=usd",
    fetcher,
    { refreshInterval: 60000 }
  );
  const precioActual = data?.bitcoin?.usd || 95000;

  const totalBtc = compras.reduce((sum, c) => sum + c.btc, 0);
  const valorActualUsd = totalBtc * precioActual;

  // Formatear BTC a máximo 4 decimales (sin ceros innecesarios)
  const fmt = (num: number) => {
    const str = num.toFixed(4);
    return str.replace(/\.?0+$/, "");
  };

  const agregarOActualizar = (e: React.FormEvent) => {
    e.preventDefault();
    if (!btcInput || Number(btcInput) <= 0) return;

    const btcValue = Number(btcInput);

    if (editandoId) {
      // Actualizar existente
      setCompras(
        compras.map((c) => (c.id === editandoId ? { ...c, btc: btcValue } : c))
      );
      setEditandoId(null);
    } else {
      // Agregar nueva
      const nueva = {
        id: Date.now().toString(),
        btc: btcValue,
        fecha: new Date().toLocaleString("es-MX", {
          year: "numeric",
          month: "2-digit",
          day: "2-digit",
          hour: "2-digit",
          minute: "2-digit",
          second: "2-digit",
        }),
      };
      setCompras([...compras, nueva]);
    }
    setBtcInput("");
  };

  const editar = (compra: { id: string; btc: number }) => {
    setBtcInput(compra.btc.toString());
    setEditandoId(compra.id);
  };

  const eliminar = (id: string) => {
    setCompras(compras.filter((c) => c.id !== id));
  };

  const cancelarEdicion = () => {
    setEditandoId(null);
    setBtcInput("");
  };

  return (
    <div className="min-h-screen bg-gray-900 text-gray-100 p-6">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-4xl font-bold text-center mb-10">
          Mi Portafolio BTC
        </h1>

        {/* Resumen */}
        <div className="bg-gray-800 rounded-2xl p-8 mb-10 text-center shadow-xl">
          <p className="text-gray-400 mb-2">Precio actual del BTC</p>
          <p className="text-5xl font-bold mb-8">
            ${precioActual.toLocaleString("es-MX")}
          </p>

          <div className="grid grid-cols-2 gap-8 text-3xl">
            <div>
              <p className="text-gray-400 text-lg">Total BTC</p>
              <p className="font-bold text-orange-400">{fmt(totalBtc)}</p>
            </div>
            <div>
              <p className="text-gray-400 text-lg">Valor actual</p>
              <p className="font-bold text-green-400">
                $
                {valorActualUsd.toLocaleString("es-MX", {
                  maximumFractionDigits: 0,
                })}
              </p>
            </div>
          </div>
        </div>

        {/* Formulario */}
        <form onSubmit={agregarOActualizar} className="mb-12">
          <div className="flex flex-col sm:flex-row gap-4 items-center justify-center">
            <input
              type="number"
              step="any"
              placeholder={
                editandoId
                  ? "Modifica la cantidad de BTC y presiona Actualizar"
                  : "¿Cuántos BTC compraste esta vez? (ejemplo: 0.1234)"
              }
              value={btcInput}
              onChange={(e) => setBtcInput(e.target.value)}
              className="w-full max-w-3xl px-8 py-6 bg-gray-800 rounded-2xl text-2xl text-center focus:outline-none focus:ring-4 focus:ring-orange-500 placeholder-gray-500"
              required
            />
            <div className="flex gap-3">
              <button
                type="submit"
                className="px-12 py-6 bg-orange-600 hover:bg-orange-700 rounded-2xl font-bold text-xl whitespace-nowrap"
              >
                {editandoId ? "Actualizar" : "+ Agregar"}
              </button>
              {editandoId && (
                <button
                  type="button"
                  onClick={cancelarEdicion}
                  className="px-8 py-6 bg-gray-700 hover:bg-gray-600 rounded-2xl font-bold text-xl"
                >
                  Cancelar
                </button>
              )}
            </div>
          </div>
        </form>

        {/* Historial con Editar y Eliminar */}
        {compras.length > 0 && (
          <div className="bg-gray-800 rounded-2xl p-6">
            <h2 className="text-2xl font-bold mb-6 text-center">
              Historial de compras
            </h2>
            <div className="space-y-4">
              {compras
                .slice()
                .reverse()
                .map((c) => (
                  <div
                    key={c.id}
                    className="flex flex-col sm:flex-row justify-between items-center bg-gray-700/50 rounded-xl px-6 py-4 gap-4"
                  >
                    <div className="text-center sm:text-left">
                      <span className="font-mono text-2xl">
                        {fmt(c.btc)} BTC
                      </span>
                      <p className="text-gray-400 text-sm mt-1">{c.fecha}</p>
                    </div>
                    <div className="flex gap-3">
                      <button
                        onClick={() => editar(c)}
                        className="px-6 py-2 bg-yellow-600 hover:bg-yellow-700 rounded-lg font-medium"
                      >
                        Editar
                      </button>
                      <button
                        onClick={() => eliminar(c.id)}
                        className="px-6 py-2 bg-red-600 hover:bg-red-700 rounded-lg font-medium"
                      >
                        Eliminar
                      </button>
                    </div>
                  </div>
                ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
