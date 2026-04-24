import { useState } from "react";
import { AlertCircle, GitBranch, Layers, Loader2, Play, RotateCcw, TreePine, Zap } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { TreeView } from "@/components/TreeView";
import { processBfhl, parseInput, type BfhlResponse, type Identity } from "@/lib/bfhl";

const DEFAULT_IDENTITY: Identity = {
  user_id: "shubhankar_raj_03122205",
  email_id: "rajshubhankar606@gmail.com",
  college_roll_number: "355",
};

const SAMPLE = `A->B, A->C, B->D, C->E, E->F,
X->Y, Y->Z, Z->X,
P->Q, Q->R,
G->H, G->H, G->I,
hello, 1->2, A->`;

// Hosted API base URL. Set VITE_API_URL at build time to point at your
// deployed Express backend (e.g. https://your-app.onrender.com). When unset,
// the page falls back to the local in-browser parser so the preview still
// works without a backend.
const API_URL = (import.meta.env.VITE_API_URL as string | undefined)?.replace(/\/$/, "") || "";

const Index = () => {
  const [input, setInput] = useState<string>(SAMPLE);
  const [apiUrl, setApiUrl] = useState<string>(API_URL);
  const [response, setResponse] = useState<BfhlResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [source, setSource] = useState<"api" | "local" | null>(null);

  const handleSubmit = async () => {
    setLoading(true);
    setError(null);
    setSource(null);
    const data = parseInput(input);
    const trimmedUrl = apiUrl.trim().replace(/\/$/, "");

    if (trimmedUrl) {
      try {
        const res = await fetch(`${trimmedUrl}/bfhl`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ data }),
        });
        if (!res.ok) throw new Error(`API responded ${res.status}`);
        const json = (await res.json()) as BfhlResponse;
        setResponse(json);
        setSource("api");
      } catch (e) {
        setError(
          `${e instanceof Error ? e.message : "Network error"} — falling back to local parser.`
        );
        setResponse(processBfhl(data, DEFAULT_IDENTITY));
        setSource("local");
      } finally {
        setLoading(false);
      }
      return;
    }

    try {
      await new Promise((r) => setTimeout(r, 200));
      setResponse(processBfhl(data, DEFAULT_IDENTITY));
      setSource("local");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Unexpected error");
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setInput("");
    setResponse(null);
    setError(null);
  };

  return (
    <div className="min-h-screen">
      {/* Header */}
      <header className="border-b border-border/60 backdrop-blur-sm">
        <div className="container flex items-center justify-between py-5">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-gradient-primary shadow-glow">
              <GitBranch className="h-5 w-5 text-primary-foreground" />
            </div>
            <div>
              <h1 className="text-xl font-bold tracking-tight">BFHL Hierarchy</h1>
              <p className="text-xs text-muted-foreground">POST /bfhl · Tree builder & validator</p>
            </div>
          </div>
          <div className="hidden items-center gap-2 sm:flex">
            <Badge variant="outline" className="font-mono text-xs">v1.0</Badge>
            <Badge className="bg-success/15 text-success hover:bg-success/15 border-success/30">
              <span className="mr-1.5 inline-block h-1.5 w-1.5 animate-pulse rounded-full bg-success" />
              API Ready
            </Badge>
          </div>
        </div>
      </header>

      <main className="container py-8 md:py-12">
        <div className="mx-auto max-w-6xl space-y-8">
          {/* Hero */}
          <section className="space-y-3 text-center">
            <h2 className="text-3xl font-bold tracking-tight md:text-5xl">
              Parse hierarchies in <span className="text-gradient-primary">milliseconds</span>
            </h2>
            <p className="mx-auto max-w-2xl text-sm text-muted-foreground md:text-base">
              Submit edge strings like <code className="rounded bg-muted px-1.5 py-0.5 font-mono text-xs">A-&gt;B</code>.
              Get back validated trees, detected cycles, duplicates, and a structured response.
            </p>
          </section>

          {/* Input */}
          <Card className="shadow-card">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="flex items-center gap-2 text-base">
                  <Zap className="h-4 w-4 text-primary" />
                  Request payload
                </CardTitle>
                <Badge variant="outline" className="font-mono text-xs">POST /bfhl</Badge>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-1.5">
                <Label htmlFor="api-url" className="text-xs uppercase tracking-wider text-muted-foreground">
                  API base URL <span className="normal-case text-muted-foreground/70">(optional — leave blank to run locally)</span>
                </Label>
                <Input
                  id="api-url"
                  value={apiUrl}
                  onChange={(e) => setApiUrl(e.target.value)}
                  placeholder="https://your-app.onrender.com"
                  className="font-mono text-sm"
                  spellCheck={false}
                />
              </div>
              <Textarea
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="A->B, A->C, B->D"
                className="min-h-[160px] font-mono text-sm"
                spellCheck={false}
              />
              <div className="flex flex-wrap items-center gap-3">
                <Button
                  onClick={handleSubmit}
                  disabled={loading || input.trim().length === 0}
                  size="lg"
                  className="bg-gradient-primary text-primary-foreground hover:opacity-90 shadow-glow"
                >
                  {loading ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Processing…
                    </>
                  ) : (
                    <>
                      <Play className="mr-2 h-4 w-4" />
                      Submit
                    </>
                  )}
                </Button>
                <Button variant="outline" size="lg" onClick={handleReset}>
                  <RotateCcw className="mr-2 h-4 w-4" />
                  Reset
                </Button>
                <Button variant="ghost" size="lg" onClick={() => setInput(SAMPLE)}>
                  Load sample
                </Button>
                <p className="ml-auto text-xs text-muted-foreground">
                  Comma or newline separated
                </p>
              </div>
            </CardContent>
          </Card>

          {error && (
            <Alert variant="destructive">
              <AlertCircle className="h-4 w-4" />
              <AlertTitle>Request failed</AlertTitle>
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          {response && (
            <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
              {/* Summary cards */}
              <div className="grid gap-4 sm:grid-cols-3">
                <SummaryCard
                  icon={<TreePine className="h-4 w-4" />}
                  label="Total trees"
                  value={response.summary.total_trees}
                  tone="primary"
                />
                <SummaryCard
                  icon={<RotateCcw className="h-4 w-4" />}
                  label="Total cycles"
                  value={response.summary.total_cycles}
                  tone="warning"
                />
                <SummaryCard
                  icon={<Layers className="h-4 w-4" />}
                  label="Largest tree root"
                  value={response.summary.largest_tree_root || "—"}
                  tone="accent"
                  mono
                />
              </div>

              {/* Hierarchies */}
              <Card className="shadow-card">
                <CardHeader>
                  <CardTitle className="flex items-center justify-between text-base">
                    <span className="flex items-center gap-2">
                      <TreePine className="h-4 w-4 text-primary" />
                      Hierarchies
                    </span>
                    <Badge variant="secondary">{response.hierarchies.length}</Badge>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {response.hierarchies.length === 0 ? (
                    <p className="text-sm text-muted-foreground">No valid hierarchies.</p>
                  ) : (
                    <div className="grid gap-4 md:grid-cols-2">
                      {response.hierarchies.map((h, i) => (
                        <div
                          key={`${h.root}-${i}`}
                          className="rounded-lg border border-border bg-secondary/30 p-4"
                        >
                          <div className="mb-3 flex items-center justify-between">
                            <div className="flex items-center gap-2">
                              <span className="text-xs uppercase tracking-wider text-muted-foreground">Root</span>
                              <span className="font-mono text-sm font-semibold">{h.root}</span>
                            </div>
                            {h.has_cycle ? (
                              <Badge className="bg-warning/15 text-warning border border-warning/30 hover:bg-warning/15">
                                Cycle detected
                              </Badge>
                            ) : (
                              <Badge variant="outline" className="font-mono">
                                depth {h.depth}
                              </Badge>
                            )}
                          </div>
                          {h.has_cycle ? (
                            <div className="rounded-md border border-dashed border-warning/40 bg-warning/5 p-3 text-xs text-muted-foreground">
                              This component contains a cycle — no tree could be built.
                            </div>
                          ) : (
                            <TreeView tree={h.tree} />
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>

              {/* Invalid + Duplicate */}
              <div className="grid gap-4 md:grid-cols-2">
                <BadgeListCard
                  title="Invalid entries"
                  items={response.invalid_entries}
                  tone="destructive"
                />
                <BadgeListCard
                  title="Duplicate edges"
                  items={response.duplicate_edges}
                  tone="warning"
                />
              </div>

              {/* Raw JSON */}
              <Card className="shadow-card">
                <CardHeader className="pb-3">
                  <CardTitle className="flex items-center justify-between text-base">
                    <span>Raw response</span>
                    {source && (
                      <Badge variant="outline" className="font-mono text-xs">
                        source: {source === "api" ? "hosted API" : "local parser"}
                      </Badge>
                    )}
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <pre className="max-h-96 overflow-auto rounded-lg bg-muted/40 p-4 font-mono text-xs leading-relaxed">
                    {JSON.stringify(response, null, 2)}
                  </pre>
                </CardContent>
              </Card>
            </div>
          )}
        </div>
      </main>

      <footer className="mt-16 border-t border-border/60 py-6">
        <div className="container text-center text-xs text-muted-foreground">
          Built with React + TypeScript · Parser logic in <code className="font-mono">src/lib/bfhl.ts</code>
        </div>
      </footer>
    </div>
  );
};

interface SummaryCardProps {
  icon: React.ReactNode;
  label: string;
  value: string | number;
  tone: "primary" | "warning" | "accent";
  mono?: boolean;
}

const SummaryCard = ({ icon, label, value, tone, mono }: SummaryCardProps) => {
  const toneClass =
    tone === "primary"
      ? "border-primary/30 bg-primary/5"
      : tone === "warning"
      ? "border-warning/30 bg-warning/5"
      : "border-accent/30 bg-accent/5";
  const iconToneClass =
    tone === "primary" ? "text-primary" : tone === "warning" ? "text-warning" : "text-accent";

  return (
    <Card className={`shadow-card ${toneClass}`}>
      <CardContent className="p-5">
        <div className="flex items-center justify-between">
          <p className="text-xs uppercase tracking-wider text-muted-foreground">{label}</p>
          <span className={iconToneClass}>{icon}</span>
        </div>
        <p className={`mt-2 text-3xl font-bold ${mono ? "font-mono" : ""}`}>{value}</p>
      </CardContent>
    </Card>
  );
};

interface BadgeListCardProps {
  title: string;
  items: string[];
  tone: "destructive" | "warning";
}

const BadgeListCard = ({ title, items, tone }: BadgeListCardProps) => {
  const badgeClass =
    tone === "destructive"
      ? "bg-destructive/15 text-destructive border border-destructive/30 hover:bg-destructive/15"
      : "bg-warning/15 text-warning border border-warning/30 hover:bg-warning/15";
  return (
    <Card className="shadow-card">
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center justify-between text-base">
          <span>{title}</span>
          <Badge variant="secondary">{items.length}</Badge>
        </CardTitle>
      </CardHeader>
      <CardContent>
        {items.length === 0 ? (
          <p className="text-sm text-muted-foreground">None — clean input ✨</p>
        ) : (
          <div className="flex flex-wrap gap-2">
            {items.map((item, i) => (
              <Badge key={`${item}-${i}`} className={`${badgeClass} font-mono`}>
                {item || "(empty)"}
              </Badge>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default Index;
