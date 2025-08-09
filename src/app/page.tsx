"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import confetti from "canvas-confetti";
import { Repeat, Trash2 } from "lucide-react";

type DrawType = "numbers" | "list";

type HistoryEntry = {
  id: string;
  type: DrawType;
  input: {
    totalNumbers?: number;
    quantity?: number;
    listText?: string;
  };
  result: string[];
  createdAt: number;
};

function useLocalStorage<T>(key: string, initialValue: T) {
  const [value, setValue] = useState<T>(initialValue);
  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(key);
      if (raw != null) setValue(JSON.parse(raw) as T);
    } catch {}
  }, [key]);
  useEffect(() => {
    try {
      window.localStorage.setItem(key, JSON.stringify(value));
    } catch {}
  }, [key, value]);
  return [value, setValue] as const;
}

function sleep(ms: number) {
  return new Promise((res) => setTimeout(res, ms));
}

export default function Home() {
  const [tab, setTab] = useState<DrawType>("numbers");
  const [history, setHistory] = useLocalStorage<HistoryEntry[]>(
    "ms_history",
    []
  );

  const [totalNumbers, setTotalNumbers] = useState<number>(10);
  const [quantityNumbers, setQuantityNumbers] = useState<number>(1);

  const [listText, setListText] = useState<string>("");
  const [quantityList, setQuantityList] = useState<number>(1);

  const [isDrawing, setIsDrawing] = useState(false);
  const [rollingItems, setRollingItems] = useState<string[]>([]);
  const rollingIntervalRef = useRef<number | null>(null);
  const [currentResult, setCurrentResult] = useState<string[]>([]);

  const parsedList = useMemo(() => {
    return listText
      .split(/[,;\n]/g)
      .map((s) => s.trim())
      .filter(Boolean);
  }, [listText]);

  const startRolling = useCallback((pool: string[]) => {
    if (rollingIntervalRef.current)
      window.clearInterval(rollingIntervalRef.current);
    setRollingItems([]);
    const id = window.setInterval(() => {
      const picks = sampleUnique(pool, Math.min(5, pool.length));
      setRollingItems(picks);
    }, 100);
    rollingIntervalRef.current = id;
  }, []);

  const stopRolling = useCallback(() => {
    if (rollingIntervalRef.current) {
      window.clearInterval(rollingIntervalRef.current);
      rollingIntervalRef.current = null;
    }
  }, []);

  useEffect(() => {
    return () => stopRolling();
  }, [stopRolling]);

  // Keep the highlighted result in sync with latest history when not drawing
  useEffect(() => {
    if (!isDrawing) {
      setCurrentResult(history[0]?.result ?? []);
    }
  }, [history, isDrawing]);

  const onDrawNumbers = useCallback(async () => {
    const total = Math.max(1, Math.floor(totalNumbers));
    const qty = Math.min(Math.max(1, Math.floor(quantityNumbers)), total);
    const pool = Array.from({ length: total }, (_, i) => String(i + 1));
    setIsDrawing(true);
    startRolling(pool);
    await sleep(1200);
    stopRolling();
    const result = sampleUnique(pool, qty);
    setIsDrawing(false);
    fireConfetti();
    setCurrentResult(result);
    const entry: HistoryEntry = {
      id: crypto.randomUUID(),
      type: "numbers",
      input: { totalNumbers: total, quantity: qty },
      result,
      createdAt: Date.now(),
    };
    setHistory([entry, ...history].slice(0, 50));
  }, [
    history,
    quantityNumbers,
    setHistory,
    startRolling,
    stopRolling,
    totalNumbers,
  ]);

  const onDrawList = useCallback(async () => {
    const pool = parsedList;
    if (pool.length === 0) return;
    const qty = Math.min(Math.max(1, Math.floor(quantityList)), pool.length);
    setIsDrawing(true);
    startRolling(pool);
    await sleep(1200);
    stopRolling();
    const result = sampleUnique(pool, qty);
    setIsDrawing(false);
    fireConfetti();
    setCurrentResult(result);
    const entry: HistoryEntry = {
      id: crypto.randomUUID(),
      type: "list",
      input: { listText, quantity: qty },
      result,
      createdAt: Date.now(),
    };
    setHistory([entry, ...history].slice(0, 50));
  }, [
    history,
    listText,
    parsedList,
    quantityList,
    setHistory,
    startRolling,
    stopRolling,
  ]);

  const clearHistory = useCallback(() => setHistory([]), [setHistory]);

  return (
    <div className="mx-auto max-w-3xl px-6 py-10">
      <header className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight">Meu Sorteio</h1>
        <p className="text-sm text-gray-500 dark:text-gray-400">
          Sorteios por número e por lista, com animação e histórico local.
        </p>
      </header>

      <Tabs value={tab} onValueChange={(v) => setTab(v as DrawType)}>
        <TabsList>
          <TabsTrigger value="numbers">Números</TabsTrigger>
          <TabsTrigger value="list">Lista</TabsTrigger>
        </TabsList>

        <TabsContent value="numbers">
          <Card>
            <CardHeader>
              <CardTitle>Sorteio por número</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <Label htmlFor="total">Quantidade de números</Label>
                  <Input
                    id="total"
                    type="number"
                    min={1}
                    value={totalNumbers}
                    onChange={(e) => setTotalNumbers(Number(e.target.value))}
                  />
                </div>
                <div>
                  <Label htmlFor="qty">Quantos sortear</Label>
                  <Input
                    id="qty"
                    type="number"
                    min={1}
                    max={totalNumbers}
                    value={quantityNumbers}
                    onChange={(e) => setQuantityNumbers(Number(e.target.value))}
                  />
                </div>
              </div>
              <div className="mt-4 flex items-center gap-3">
                <Button onClick={onDrawNumbers} disabled={isDrawing} type="button">
                  {isDrawing ? "Sorteando..." : "Sortear"}
                </Button>
                <Button
                  variant="secondary"
                  size="icon"
                  onClick={() => {
                    setQuantityNumbers(1);
                    setTotalNumbers(10);
                  }}
                  title="Resetar"
                  type="button"
                >
                  <Repeat className="h-5 w-5" />
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="list">
          <Card>
            <CardHeader>
              <CardTitle>Sorteio por lista</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid gap-4">
                <div>
                  <Label htmlFor="list">
                    Itens (separe por vírgula, ponto e vírgula ou quebra de
                    linha)
                  </Label>
                  <Textarea
                    id="list"
                    rows={6}
                    placeholder="Ex.: Ana, Bruno, Carla\nou\nAna; Bruno; Carla"
                    value={listText}
                    onChange={(e) => setListText(e.target.value)}
                  />
                </div>
                <div className="sm:max-w-xs">
                  <Label htmlFor="listqty">Quantos sortear</Label>
                  <Input
                    id="listqty"
                    type="number"
                    min={1}
                    max={parsedList.length || 1}
                    value={quantityList}
                    onChange={(e) => setQuantityList(Number(e.target.value))}
                  />
                </div>
              </div>
              <div className="mt-4 flex items-center gap-3">
                <Button
                  onClick={onDrawList}
                  disabled={isDrawing || parsedList.length === 0}
                  type="button"
                >
                  {isDrawing ? "Sorteando..." : "Sortear"}
                </Button>
                <Button
                  variant="secondary"
                  size="icon"
                  onClick={() => {
                    setListText("");
                    setQuantityList(1);
                  }}
                  title="Resetar"
                  type="button"
                >
                  <Repeat className="h-5 w-5" />
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {currentResult.length > 0 && !isDrawing ? (
        <Card className="mt-6 border-2 border-yellow-300 dark:border-yellow-400">
          <CardHeader>
            <CardTitle>Último resultado</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap items-center gap-3">
              {currentResult.map((t, i) => (
                <span
                  key={`${t}-${i}`}
                  className="rounded-xl bg-yellow-300 px-4 py-2 text-lg font-semibold text-black shadow-sm ring-1 ring-yellow-400/60 dark:bg-yellow-400 dark:text-black"
                >
                  {t}
                </span>
              ))}
            </div>
          </CardContent>
        </Card>
      ) : null}

      <section className="mt-10">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-lg font-semibold">Histórico</h2>
          {history.length > 0 ? (
            <Button variant="outline" size="sm" onClick={clearHistory} type="button">
              <Trash2 className="mr-2 h-4 w-4" /> Limpar
            </Button>
          ) : null}
        </div>
        {history.length === 0 ? (
          <p className="text-sm text-gray-500 dark:text-gray-400">
            Nenhum sorteio ainda.
          </p>
        ) : (
          <ul className="grid gap-3">
            {history.map((h) => (
              <li
                key={h.id}
                className="rounded-md border border-gray-200 p-3 dark:border-gray-800"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="text-sm text-gray-500 dark:text-gray-400">
                    {new Date(h.createdAt).toLocaleString()}
                  </div>
                  <div className="text-xs uppercase tracking-wide text-gray-500 dark:text-gray-400">
                    {h.type === "numbers" ? "Números" : "Lista"}
                  </div>
                </div>
                <div className="mt-2 text-sm">
                  <span className="text-gray-500 dark:text-gray-400">
                    Resultado:
                  </span>{" "}
                  <span className="font-medium">{h.result.join(", ")}</span>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>

      <RollingArea items={rollingItems} visible={isDrawing} />
    </div>
  );
}

function fireConfetti() {
  const duration = 1200;
  const end = Date.now() + duration;
  (function frame() {
    confetti({
      particleCount: 3,
      angle: 60,
      spread: 55,
      origin: { x: 0 },
    });
    confetti({
      particleCount: 3,
      angle: 120,
      spread: 55,
      origin: { x: 1 },
    });
    if (Date.now() < end) requestAnimationFrame(frame);
  })();
}

function sampleUnique<T>(array: T[], k: number): T[] {
  const pool = array.slice();
  const n = Math.min(k, pool.length);
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  return pool.slice(0, n);
}

function RollingArea({
  items,
  visible,
}: {
  items: string[];
  visible: boolean;
}) {
  if (!visible || items.length === 0) return null;
  return (
    <div className="pointer-events-none fixed inset-0 z-50 flex items-center justify-center bg-white/70 backdrop-blur-sm dark:bg-black/40">
      <div className="flex max-w-xl flex-wrap items-center justify-center gap-2">
        {items.map((t, i) => (
          <span
            key={`${t}-${i}`}
            className="animate-pulse rounded-lg bg-black px-3 py-2 text-sm font-medium text-white shadow dark:bg-white dark:text-black"
          >
            {t}
          </span>
        ))}
      </div>
    </div>
  );
}
