import { Layout } from "@/components/layout/Layout";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar } from 'recharts';
import { Activity, TrendingUp, AlertTriangle } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import type { Board } from "@shared/schema";

const throughputData = [
  { time: '00:00', rx: 4000, tx: 2400 },
  { time: '01:00', rx: 3000, tx: 1398 },
  { time: '02:00', rx: 2000, tx: 9800 },
  { time: '03:00', rx: 2780, tx: 3908 },
  { time: '04:00', rx: 1890, tx: 4800 },
  { time: '05:00', rx: 2390, tx: 3800 },
  { time: '06:00', rx: 3490, tx: 4300 },
  { time: '07:00', rx: 3490, tx: 4300 },
  { time: '08:00', rx: 4490, tx: 5300 },
  { time: '09:00', rx: 5490, tx: 6300 },
  { time: '10:00', rx: 6490, tx: 7300 },
  { time: '11:00', rx: 7490, tx: 8300 },
];

const errorData = [
  { id: 'CRC', count: 12 },
  { id: 'TIMEOUT', count: 4 },
  { id: 'FRAME', count: 8 },
  { id: 'OVERFLOW', count: 2 },
  { id: 'PARITY', count: 1 },
];

export default function Statistics() {
  const { data: boards = [] } = useQuery<Board[]>({
    queryKey: ["/api/boards"],
    queryFn: async () => {
      const res = await fetch("/api/boards");
      if (!res.ok) throw new Error("Failed to fetch boards");
      return res.json();
    },
    refetchInterval: 5000,
  });

  const activeCount = boards.filter(b => b.status === "ONLINE").length;
  const avgTemp = boards.length > 0
    ? (boards.reduce((sum, b) => sum + b.temperature, 0) / boards.length).toFixed(1)
    : "—";
  const avgVoltage = boards.length > 0
    ? (boards.reduce((sum, b) => sum + b.voltage, 0) / boards.length).toFixed(2)
    : "—";

  return (
    <Layout>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold text-foreground flex items-center gap-3">
            <Activity className="h-8 w-8 text-primary" />
            SYSTEM STATISTICS
          </h1>
          <p className="text-muted-foreground mt-2 font-mono">
            Network performance analysis and error tracking.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <Card className="lg:col-span-2 bg-card/40 border-primary/20 backdrop-blur">
            <CardHeader>
              <CardTitle className="text-primary flex items-center gap-2">
                <TrendingUp className="h-4 w-4" />
                NETWORK THROUGHPUT (KB/s)
              </CardTitle>
              <CardDescription>RX/TX Data flow over last 12 hours</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="h-[300px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={throughputData}>
                    <defs>
                      <linearGradient id="colorRx" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.3}/>
                        <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0}/>
                      </linearGradient>
                      <linearGradient id="colorTx" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#8884d8" stopOpacity={0.3}/>
                        <stop offset="95%" stopColor="#8884d8" stopOpacity={0}/>
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" opacity={0.5} />
                    <XAxis dataKey="time" stroke="hsl(var(--muted-foreground))" fontSize={12} />
                    <YAxis stroke="hsl(var(--muted-foreground))" fontSize={12} />
                    <Tooltip
                      contentStyle={{ backgroundColor: 'hsl(var(--card))', borderColor: 'hsl(var(--border))', color: 'hsl(var(--foreground))' }}
                      itemStyle={{ color: 'hsl(var(--primary))' }}
                    />
                    <Area type="monotone" dataKey="rx" stroke="hsl(var(--primary))" fillOpacity={1} fill="url(#colorRx)" />
                    <Area type="monotone" dataKey="tx" stroke="#8884d8" fillOpacity={1} fill="url(#colorTx)" />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-card/40 border-primary/20 backdrop-blur">
            <CardHeader>
              <CardTitle className="text-destructive flex items-center gap-2">
                <AlertTriangle className="h-4 w-4" />
                ERROR DISTRIBUTION
              </CardTitle>
              <CardDescription>Cumulative errors by type</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="h-[300px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={errorData} layout="vertical">
                    <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="hsl(var(--border))" opacity={0.5} />
                    <XAxis type="number" stroke="hsl(var(--muted-foreground))" fontSize={12} />
                    <YAxis dataKey="id" type="category" stroke="hsl(var(--muted-foreground))" fontSize={12} width={80} />
                    <Tooltip
                      cursor={{fill: 'hsl(var(--accent)/0.1)'}}
                      contentStyle={{ backgroundColor: 'hsl(var(--card))', borderColor: 'hsl(var(--border))' }}
                    />
                    <Bar dataKey="count" fill="hsl(var(--destructive))" radius={[0, 4, 4, 0]} barSize={32} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-5 gap-6">
          <div className="p-4 border border-primary/20 bg-card/20 rounded-lg flex flex-col items-center justify-center gap-2">
            <span className="text-muted-foreground text-sm font-mono">AVG LATENCY</span>
            <span data-testid="text-avg-latency" className="text-3xl font-bold font-mono text-primary">12ms</span>
          </div>
          <div className="p-4 border border-primary/20 bg-card/20 rounded-lg flex flex-col items-center justify-center gap-2">
            <span className="text-muted-foreground text-sm font-mono">PACKET LOSS</span>
            <span data-testid="text-packet-loss" className="text-3xl font-bold font-mono text-green-500">0.02%</span>
          </div>
          <div className="p-4 border border-primary/20 bg-card/20 rounded-lg flex flex-col items-center justify-center gap-2">
            <span className="text-muted-foreground text-sm font-mono">ACTIVE / TOTAL</span>
            <span data-testid="text-active-total" className="text-3xl font-bold font-mono text-primary">{activeCount}/{boards.length}</span>
          </div>
          <div className="p-4 border border-primary/20 bg-card/20 rounded-lg flex flex-col items-center justify-center gap-2">
            <span className="text-muted-foreground text-sm font-mono">AVG TEMP</span>
            <span data-testid="text-avg-temp" className="text-3xl font-bold font-mono text-yellow-500">{avgTemp}°C</span>
          </div>
          <div className="p-4 border border-primary/20 bg-card/20 rounded-lg flex flex-col items-center justify-center gap-2">
            <span className="text-muted-foreground text-sm font-mono">AVG VOLTAGE</span>
            <span data-testid="text-avg-voltage" className="text-3xl font-bold font-mono text-primary">{avgVoltage}V</span>
          </div>
        </div>
      </div>
    </Layout>
  );
}
