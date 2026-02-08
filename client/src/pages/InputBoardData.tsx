import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Layout } from "@/components/layout/Layout";
import { CircuitBoard, Cpu, Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import { useQuery } from "@tanstack/react-query";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { useState } from "react";
import type { Board } from "@shared/schema";

export default function InputBoardData() {
  const [search, setSearch] = useState("");

  const { data: boards = [], isLoading } = useQuery<Board[]>({
    queryKey: ["/api/boards"],
    queryFn: async () => {
      const res = await fetch("/api/boards");
      if (!res.ok) throw new Error("Failed to fetch boards");
      return res.json();
    },
    refetchInterval: 2000,
  });

  const filteredBoards = boards.filter(b =>
    b.id.toLowerCase().includes(search.toLowerCase())
  );

  const activeCount = boards.filter(b => b.status === "ONLINE").length;

  const handleSeed = async () => {
    await fetch("/api/seed", { method: "POST" });
  };

  return (
    <Layout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-foreground flex items-center gap-3">
              <CircuitBoard className="h-8 w-8 text-primary" />
              INPUT BOARD DATA
            </h1>
            <p className="text-muted-foreground mt-2 font-mono">
              Real-time telemetry from remote CAN devices.
            </p>
          </div>
          
          <div className="flex gap-4 items-center">
            {boards.length === 0 && !isLoading && (
              <Button data-testid="button-seed" onClick={handleSeed} variant="outline" size="sm">
                Load Demo Data
              </Button>
            )}
            <div className="relative w-64">
              <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input
                data-testid="input-search"
                placeholder="SEARCH DEVICE ID..."
                className="pl-8 bg-card border-primary/20 font-mono text-sm"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Card className="bg-card/50 border-primary/20 backdrop-blur">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">ACTIVE NODES</CardTitle>
            </CardHeader>
            <CardContent>
              <div data-testid="text-active-nodes" className="text-2xl font-mono font-bold text-primary">
                {isLoading ? <Skeleton className="h-8 w-16" /> : `${activeCount}/${boards.length}`}
              </div>
            </CardContent>
          </Card>
          <Card className="bg-card/50 border-primary/20 backdrop-blur">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">BUS LOAD</CardTitle>
            </CardHeader>
            <CardContent>
              <div data-testid="text-bus-load" className="text-2xl font-mono font-bold text-primary">34.2%</div>
            </CardContent>
          </Card>
          <Card className="bg-card/50 border-primary/20 backdrop-blur">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">ERRORS (24H)</CardTitle>
            </CardHeader>
            <CardContent>
              <div data-testid="text-errors" className="text-2xl font-mono font-bold text-destructive">0</div>
            </CardContent>
          </Card>
          <Card className="bg-card/50 border-primary/20 backdrop-blur">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">SYNC STATE</CardTitle>
            </CardHeader>
            <CardContent>
              <div data-testid="text-sync" className="text-2xl font-mono font-bold text-green-500">LOCKED</div>
            </CardContent>
          </Card>
        </div>

        <Card className="border-primary/20 bg-card/40 backdrop-blur">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Cpu className="h-5 w-5 text-primary" />
              DEVICE REGISTRY
            </CardTitle>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="space-y-2">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Skeleton key={i} className="h-10 w-full" />
                ))}
              </div>
            ) : filteredBoards.length === 0 ? (
              <div className="text-center py-12 text-muted-foreground font-mono">
                {boards.length === 0
                  ? 'No boards found. Click "Load Demo Data" to populate sample devices.'
                  : "No matching devices found."}
              </div>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow className="border-border hover:bg-transparent">
                    <TableHead className="font-mono text-primary">DEVICE ID</TableHead>
                    <TableHead className="font-mono text-primary">STATUS</TableHead>
                    <TableHead className="font-mono text-primary">PHASE (°)</TableHead>
                    <TableHead className="font-mono text-primary">VOLTAGE</TableHead>
                    <TableHead className="font-mono text-primary">CURRENT</TableHead>
                    <TableHead className="font-mono text-primary">TEMP</TableHead>
                    <TableHead className="font-mono text-primary">LAST HEX</TableHead>
                    <TableHead className="font-mono text-primary text-right">UPTIME</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredBoards.map((board) => (
                    <TableRow key={board.id} data-testid={`row-board-${board.id}`} className="border-border/50 hover:bg-primary/5 font-mono text-sm group">
                      <TableCell className="font-bold">{board.id}</TableCell>
                      <TableCell>
                        <Badge
                          variant="outline"
                          className={board.status === 'ONLINE'
                            ? 'border-green-500/50 text-green-500 bg-green-500/10'
                            : 'border-destructive/50 text-destructive bg-destructive/10'
                          }
                        >
                          {board.status}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <div className="relative w-8 h-8 rounded-full border border-border bg-black/20 flex items-center justify-center">
                            <div
                              className="absolute w-full h-0.5 bg-primary/50 top-1/2 left-1/2 origin-left transition-transform duration-500"
                              style={{ transform: `rotate(${board.phaseShift}deg)` }}
                            />
                            <div className="w-1 h-1 bg-primary rounded-full z-10" />
                          </div>
                          <span className="text-primary font-bold w-12 text-right">{board.phaseShift}°</span>
                        </div>
                      </TableCell>
                      <TableCell>{board.voltage.toFixed(2)}V</TableCell>
                      <TableCell>{board.current.toFixed(0)}mA</TableCell>
                      <TableCell className={board.temperature > 50 ? "text-yellow-500" : ""}>{board.temperature.toFixed(1)}°C</TableCell>
                      <TableCell className="text-primary/80 font-bold tracking-wider">{board.lastMessage}</TableCell>
                      <TableCell className="text-right text-muted-foreground">{board.uptimeHours}h {board.uptimeMinutes}m</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>
      </div>
    </Layout>
  );
}
