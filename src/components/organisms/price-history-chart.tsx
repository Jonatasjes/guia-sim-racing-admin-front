"use client";

import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";

import { Disclosure } from "@/components/molecules";
import { formatDate, formatPrice } from "@/lib/prices/format";
import type { PricePoint } from "@/types/price";

import { DeletePriceButton } from "./delete-price-button";

export type ChartSeries = {
  id: string;
  label: string;
  /** Posição fixa na paleta: a cor segue o anúncio, não a ordem de exibição. */
  colorIndex: number;
  /** Aqui soldBy já vem como texto pronto ("vendido por Fulano"). */
  points: PricePoint[];
};

type PriceHistoryChartProps = {
  series: ChartSeries[];
  /** Início e fim do período, em milissegundos. */
  start: number;
  end: number;
};

const HEIGHT = 260;
const MARGIN = { top: 14, right: 16, bottom: 28, left: 74 };
const color = (index: number) => `var(--series-${index + 1})`;
const axisPrice = (value: number) =>
  value.toLocaleString("pt-BR", { style: "currency", currency: "BRL", maximumFractionDigits: 0 });

/** Limites do eixo em números redondos, com 3 a 6 linhas de grade. */
function priceTicks(prices: number[]) {
  const low = Math.min(...prices);
  const high = Math.max(...prices);
  const spread = high - low || high * 0.1 || 1;
  const rough = spread / 3;
  const power = 10 ** Math.floor(Math.log10(rough));
  const step = Math.max(1, [1, 2, 5, 10].map((factor) => factor * power).find((value) => value >= rough) ?? power * 10);
  const first = Math.max(0, Math.floor((low - spread * 0.05) / step) * step);
  const last = Math.ceil((high + spread * 0.05) / step) * step;
  return Array.from({ length: Math.round((last - first) / step) + 1 }, (_, index) => first + index * step);
}

/** O preço que valia na data: o último coletado até ela. */
const priceAt = (points: PricePoint[], time: number) => points.findLast((point) => Date.parse(point.collectedAt) <= time);

/** Histórico do preço à vista, uma linha por anúncio. Entre duas coletas, vale o último preço visto. */
export function PriceHistoryChart({ series, start, end }: PriceHistoryChartProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(760);
  const [active, setActive] = useState<number | null>(null);

  useEffect(() => {
    if (!ref.current) return;
    const observer = new ResizeObserver(([entry]) => setWidth(Math.max(280, entry.contentRect.width)));
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);

  const ticks = priceTicks(series.flatMap((item) => item.points.map((point) => point.cashPrice)));
  const times = [...new Set(series.flatMap((item) => item.points.map((point) => Date.parse(point.collectedAt))))].sort((a, b) => a - b);

  const plotWidth = width - MARGIN.left - MARGIN.right;
  const plotHeight = HEIGHT - MARGIN.top - MARGIN.bottom;
  const x = (time: number) => MARGIN.left + ((time - start) / (end - start)) * plotWidth;
  const y = (price: number) => MARGIN.top + (1 - (price - ticks[0]) / (ticks[ticks.length - 1] - ticks[0])) * plotHeight;

  const dateTickCount = width < 520 ? 3 : 5;
  const dateTicks = Array.from({ length: dateTickCount }, (_, index) => start + ((end - start) * index) / (dateTickCount - 1));

  function path(points: PricePoint[]) {
    const steps = points.map((point, index) => {
      const px = x(Date.parse(point.collectedAt)).toFixed(1);
      const py = y(point.cashPrice).toFixed(1);
      return index === 0 ? `M${px},${py}` : `H${px}V${py}`;
    });
    return `${steps.join("")}H${x(end).toFixed(1)}`;
  }

  function onPointerMove(event: PointerEvent<SVGSVGElement>) {
    const left = event.clientX - event.currentTarget.getBoundingClientRect().left;
    const nearest = times.reduce((best, time, index) => (Math.abs(x(time) - left) < Math.abs(x(times[best]) - left) ? index : best), 0);
    setActive(nearest);
  }

  function onKeyDown(event: KeyboardEvent) {
    if (event.key === "Escape") return setActive(null);
    const move = event.key === "ArrowLeft" ? -1 : event.key === "ArrowRight" ? 1 : 0;
    if (move === 0) return;
    event.preventDefault();
    setActive((current) => Math.min(times.length - 1, Math.max(0, (current ?? times.length - 1) + (current === null ? 0 : move))));
  }

  const time = active === null ? null : times[Math.min(active, times.length - 1)];
  const readout =
    time === null
      ? []
      : series
          .flatMap((item) => {
            const point = priceAt(item.points, time);
            return point ? [{ item, point }] : [];
          })
          .sort((a, b) => a.point.cashPrice - b.point.cashPrice);

  const rows = series
    .flatMap((item) => item.points.map((point) => ({ item, point })))
    .sort((a, b) => Date.parse(b.point.collectedAt) - Date.parse(a.point.collectedAt));

  return (
    <div className="chart-series">
      {series.length > 1 && (
        <ul className="mb-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted">
          {series.map((item) => (
            <li key={item.id} className="flex items-center gap-1.5">
              <span aria-hidden className="h-0.5 w-3.5 rounded-full" style={{ background: color(item.colorIndex) }} />
              {item.label}
            </li>
          ))}
        </ul>
      )}

      <div ref={ref} className="relative">
        <svg
          width={width}
          height={HEIGHT}
          tabIndex={0}
          role="img"
          aria-label="Gráfico do preço à vista em cada loja. Os valores estão na tabela abaixo."
          className="block max-w-full touch-pan-y rounded-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-muted"
          onPointerMove={onPointerMove}
          onPointerDown={onPointerMove}
          onPointerLeave={() => setActive(null)}
          onKeyDown={onKeyDown}
          onBlur={() => setActive(null)}
        >
          {ticks.map((tick) => (
            <g key={tick}>
              <line x1={MARGIN.left} x2={width - MARGIN.right} y1={y(tick)} y2={y(tick)} stroke="var(--line)" />
              <text x={MARGIN.left - 9} y={y(tick)} dy="0.32em" textAnchor="end" className="fill-muted text-xs tabular-nums">
                {axisPrice(tick)}
              </text>
            </g>
          ))}
          {dateTicks.map((tick, index) => (
            <text
              key={tick}
              x={x(tick)}
              y={HEIGHT - 8}
              textAnchor={index === 0 ? "start" : index === dateTicks.length - 1 ? "end" : "middle"}
              className="fill-muted text-xs tabular-nums"
            >
              {formatDate(tick)}
            </text>
          ))}

          {time !== null && <line x1={x(time)} x2={x(time)} y1={MARGIN.top} y2={HEIGHT - MARGIN.bottom} stroke="var(--strong)" />}

          {series.map((item) => (
            <path key={item.id} d={path(item.points)} fill="none" stroke={color(item.colorIndex)} strokeWidth={2} strokeLinejoin="round" strokeLinecap="round" />
          ))}
          {/* Um ponto só não forma linha visível perto da borda direita; o marcador garante que apareça. */}
          {series.map((item) => {
            const last = item.points[item.points.length - 1];
            return (
              <circle key={item.id} cx={x(Date.parse(last.collectedAt))} cy={y(last.cashPrice)} r={4} fill={color(item.colorIndex)} stroke="var(--surface)" strokeWidth={2} />
            );
          })}
          {time !== null &&
            readout.map(({ item, point }) => (
              <circle key={item.id} cx={x(time)} cy={y(point.cashPrice)} r={5} fill={color(item.colorIndex)} stroke="var(--surface)" strokeWidth={2} />
            ))}
        </svg>

        {time !== null && (
          <div
            role="status"
            className="pointer-events-none absolute top-1 z-10 min-w-[170px] rounded-lg border border-line bg-surface p-2.5 text-xs shadow-[0_5px_18px_#0002]"
            style={x(time) > width / 2 ? { right: width - x(time) + 12 } : { left: x(time) + 12 }}
          >
            <p className="mb-1.5 text-muted">{formatDate(time)}</p>
            <ul className="grid gap-1">
              {readout.map(({ item, point }) => (
                <li key={item.id} className="flex items-center gap-1.5 whitespace-nowrap">
                  <span aria-hidden className="h-0.5 w-3 rounded-full" style={{ background: color(item.colorIndex) }} />
                  <strong className="font-semibold tabular-nums">{formatPrice(point.cashPrice)}</strong>
                  <span className="text-muted">
                    {item.label}
                    {point.soldBy && `, ${point.soldBy}`}
                    {!point.inStock && " (sem estoque)"}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>

      <Disclosure title="Ver ou apagar os valores lançados">
        <div className="relative max-h-[320px] overflow-auto">
          <table className="w-full border-collapse whitespace-nowrap text-sm tabular-nums">
            <thead>
              <tr className="text-left text-xs text-muted [&>th]:border-b [&>th]:border-line [&>th]:py-2 [&>th]:pr-3 [&>th]:font-medium">
                <th>Data</th>
                <th>Loja</th>
                <th className="text-right">À vista</th>
                <th className="w-9">
                  <span className="sr-only">Ações</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {rows.map(({ item, point }) => (
                <tr key={point.id} className="[&>td]:border-b [&>td]:border-line [&>td]:py-2 [&>td]:pr-3">
                  <td>{formatDate(point.collectedAt)}</td>
                  <td>
                    {item.label}
                    {point.soldBy && <span className="text-muted">, {point.soldBy}</span>}
                    {!point.inStock && <span className="text-muted"> (sem estoque)</span>}
                  </td>
                  <td className="text-right">{formatPrice(point.cashPrice)}</td>
                  <td className="py-1! pr-0!">
                    <DeletePriceButton
                      listingId={item.id}
                      priceId={point.id}
                      description={`${formatPrice(point.cashPrice)} de ${item.label} em ${formatDate(point.collectedAt)}`}
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Disclosure>
    </div>
  );
}
