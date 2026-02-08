import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Layout } from "@/components/layout/Layout";
import { Activity, CircuitBoard, Cpu, Search } from "lucide-react";
import { Input } from "@/components/ui/input";

// Mock data generator
const generateMockData = (count: number) => {
  return Array.from({ length: count }).map((_, i) => ({
    id: `BRD-${(i + 1).toString().padStart(3, '0')}`,
    status: Math.random() > 0.1 ? 'ONLINE' : 'OFFLINE',
    voltage: (3.3 + Math.random() * 0.2).toFixed(2) + 'V',
    current: (120 + Math.random() * 50).toFixed(0) + 'mA',
    temp: (45 + Math.random() * 10).toFixed(1) + '°C',
    lastMessage: `0x${Math.floor(Math.random() * 65535).toString(16).toUpperCase().padStart(4, '0')}`,
    uptime: `${Math.floor(Math.random() * 100)}h ${(Math.floor(Math.random() * 60))}m`,
    phaseShift: Math.floor(Math.random() * 361) // 0-360 degrees
  }));
};

const boards = generateMockData(12);

export default function InputBoardData() {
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
          
          <div className="flex gap-4">
             <div className="relative w-64">
               <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
               <Input placeholder="SEARCH DEVICE ID..." className="pl-8 bg-card border-primary/20 font-mono text-sm" />
             </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Card className="bg-card/50 border-primary/20 backdrop-blur">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">ACTIVE NODES</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-mono font-bold text-primary">11/12</div>
            </CardContent>
          </Card>
          <Card className="bg-card/50 border-primary/20 backdrop-blur">
             <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">BUS LOAD</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-mono font-bold text-primary">34.2%</div>
            </CardContent>
          </Card>
           <Card className="bg-card/50 border-primary/20 backdrop-blur">
             <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">ERRORS (24H)</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-mono font-bold text-destructive">0</div>
            </CardContent>
          </Card>
           <Card className="bg-card/50 border-primary/20 backdrop-blur">
             <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">SYNC STATE</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-mono font-bold text-green-500">LOCKED</div>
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
                {boards.map((board) => (
                  <TableRow key={board.id} className="border-border/50 hover:bg-primary/5 font-mono text-sm group">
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
                          {/* Radial indicator */}
                          <div 
                            className="absolute w-full h-0.5 bg-primary/50 top-1/2 left-1/2 origin-left transition-transform duration-500"
                            style={{ transform: `rotate(${board.phaseShift}deg)` }} 
                          />
                          <div className="w-1 h-1 bg-primary rounded-full z-10" />
                        </div>
                        <span className="text-primary font-bold w-12 text-right">{board.phaseShift}°</span>
                      </div>
                    </TableCell>
                    <TableCell>{board.voltage}</TableCell>
                    <TableCell>{board.current}</TableCell>
                    <TableCell className={parseFloat(board.temp) > 50 ? "text-yellow-500" : ""}>{board.temp}</TableCell>
                    <TableCell className="text-primary/80 font-bold tracking-wider">{board.lastMessage}</TableCell>
                    <TableCell className="text-right text-muted-foreground">{board.uptime}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>
    </Layout>
  );
}
