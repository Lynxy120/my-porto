import { Card, CardContent, CardHeader } from "@/components/ui/card";

function Block({ className }: { className: string }) {
  return <div className={`animate-pulse rounded-md bg-slate-200/80 dark:bg-slate-800/80 ${className}`} />;
}

export default function AdminLoading() {
  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <Block className="h-4 w-32" />
        <Block className="h-8 w-72" />
        <Block className="h-4 w-full max-w-xl" />
      </div>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <Card key={i} className="border-white/60 bg-white/70 backdrop-blur-md dark:border-sky-500/10 dark:bg-slate-900/60">
            <CardHeader className="pb-2 space-y-2">
              <Block className="h-4 w-24" />
              <Block className="h-6 w-36" />
            </CardHeader>
            <CardContent><Block className="h-3 w-40" /></CardContent>
          </Card>
        ))}
      </div>
      <Card className="border-white/60 bg-white/70 backdrop-blur-md dark:border-sky-500/10 dark:bg-slate-900/60">
        <CardContent className="space-y-3 p-6">
          {Array.from({ length: 6 }).map((_, i) => (
            <Block key={i} className="h-10 w-full" />
          ))}
        </CardContent>
      </Card>
    </div>
  );
}
