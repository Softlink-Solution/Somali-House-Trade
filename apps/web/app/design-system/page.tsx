'use client';

import { useState } from 'react';
import { notFound } from 'next/navigation';
import {
  ArrowRight, Bank, ChartLineUp, CheckCircle, CreditCard, DeviceMobile,
  GraduationCap, Handshake, MagnifyingGlass, Package, Sparkle, Storefront,
  UserCircle, Wallet, WarningCircle, X,
} from '@phosphor-icons/react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger,
} from '@/components/ui/dialog';
import {
  Drawer, DrawerContent, DrawerDescription, DrawerHeader, DrawerTitle, DrawerTrigger,
} from '@/components/ui/drawer';
import {
  Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList, CommandShortcut,
} from '@/components/ui/command';
import { Dialog as CmdDialog, DialogContent as CmdDialogContent, DialogTrigger as CmdDialogTrigger } from '@/components/ui/dialog';
import { Toaster } from '@/components/ui/sonner';
import { toast } from 'sonner';
import { Skeleton } from '@/components/ui/skeleton';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Switch } from '@/components/ui/switch';
import { Separator } from '@/components/ui/separator';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import {
  Area, AreaChart, Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip as RTooltip, XAxis, YAxis,
} from 'recharts';

if (process.env.NODE_ENV === 'production') notFound();

const SECTIONS = [
  ['tokens', 'Tokens'], ['type', 'Typography'], ['buttons', 'Buttons'],
  ['forms', 'Form controls'], ['badges', 'Badges'], ['cards', 'Cards'],
  ['table', 'Tables'], ['tabs', 'Tabs & accordion'], ['overlays', 'Overlays'],
  ['data', 'Data display'], ['icons', 'Icons'], ['motion', 'Motion'],
];

const COLORS = [
  ['navy', '#001C53'], ['blue', '#0178D7'], ['gold', '#DC8E06'],
  ['ink', '#0B1220'], ['muted', '#5B6472'], ['surface', '#F7F9FC'],
  ['border', '#E9EDF3'], ['green', '#12B76A'], ['red', '#F04438'],
];

const TINTS = [
  ['tint-blue', '#EEF6FE'], ['tint-green', '#ECFDF3'], ['tint-gold', '#FFF6E5'],
];

const CHART_DATA = [
  { d: 'Mon', v: 42 }, { d: 'Tue', v: 58 }, { d: 'Wed', v: 51 },
  { d: 'Thu', v: 74 }, { d: 'Fri', v: 68 }, { d: 'Sat', v: 89 }, { d: 'Sun', v: 96 },
];

const TABLE_ROWS = [
  { id: 'ORD-1042', customer: 'Fartun Ali', course: 'Import-Export Basics', gateway: 'Zaad', amount: '$29.00', status: 'Paid' },
  { id: 'ORD-1041', customer: 'Ahmed Nur', course: 'E-commerce in Hargeisa', gateway: 'eDahab', amount: '$49.00', status: 'Pending' },
  { id: 'ORD-1040', customer: 'Yusuf Osman', course: 'Bookkeeping for Shops', gateway: 'M-Pesa', amount: '$19.00', status: 'Paid' },
];

const ICONS = [
  Bank, ChartLineUp, CheckCircle, CreditCard, DeviceMobile, GraduationCap,
  Handshake, Package, Sparkle, Storefront, UserCircle, Wallet,
];

function Section({ id, title, children }: { id: string; title: string; children: React.ReactNode }) {
  return (
    <section id={id} className="scroll-mt-24 border-t border-border py-12 first:border-t-0">
      <h2 className="font-heading text-2xl font-bold text-ink">{title}</h2>
      <div className="mt-6">{children}</div>
    </section>
  );
}

function Swatch({ name, hex, fg = '#fff' }: { name: string; hex: string; fg?: string }) {
  return (
    <div className="overflow-hidden rounded-(--radius-card) border border-border bg-card">
      <div className="flex h-20 items-end p-3" style={{ background: hex }}>
        <code className="text-[11px] font-semibold" style={{ color: fg }}>{hex}</code>
      </div>
      <div className="p-3">
        <p className="text-sm font-semibold text-ink">{name}</p>
        <p className="text-xs text-muted">--color-{name}</p>
      </div>
    </div>
  );
}

export default function DesignSystemPage() {
  const [checked, setChecked] = useState(true);
  const [radio, setRadio] = useState('monthly');
  const [sw, setSw] = useState(true);
  const [count, setCount] = useState(0);

  return (
    <div className="min-h-screen bg-surface">
      <div className="mx-auto max-w-6xl px-4 py-10 min-[768px]:px-6">
        <header className="mb-8">
          <Badge variant="gold">Development only</Badge>
          <h1 className="mt-3 font-heading text-3xl font-bold text-ink min-[768px]:text-4xl">Somali Trade House — Design System</h1>
          <p className="mt-2 max-w-2xl text-[15px] text-muted">
            White theme · navy #001C53 · blue #0178D7 · gold #DC8E06 (accent) · Plus Jakarta Sans + Inter ·
            cards 20px · inputs 12px · pill buttons · Phosphor icons · Radix primitives.
          </p>
        </header>

        {/* Section nav */}
        <nav className="sticky top-0 z-30 -mx-4 mb-4 flex gap-1.5 overflow-x-auto bg-surface/90 px-4 py-3 backdrop-blur min-[768px]:-mx-6 min-[768px]:px-6">
          {SECTIONS.map(([id, label]) => (
            <a key={id} href={`#${id}`} className="whitespace-nowrap rounded-(--radius-pill) border border-border bg-card px-3.5 py-1.5 text-xs font-semibold text-muted transition-colors hover:border-blue/40 hover:text-blue">
              {label}
            </a>
          ))}
        </nav>

        <Section id="tokens" title="01 — Color tokens">
          <div className="grid grid-cols-2 gap-4 min-[640px]:grid-cols-3 min-[1024px]:grid-cols-5">
            {COLORS.map(([n, h]) => <Swatch key={n} name={n} hex={h} fg={n === 'surface' || n === 'border' || n === 'tint-blue' ? '#0B1220' : '#fff'} />)}
            {TINTS.map(([n, h]) => <Swatch key={n} name={n} hex={h} fg="#0B1220" />)}
          </div>
          <div className="mt-6 grid gap-4 min-[768px]:grid-cols-3">
            <Card><CardContent className="p-5">
              <p className="text-xs font-semibold uppercase tracking-wide text-muted">Radius</p>
              <div className="mt-3 space-y-2 text-sm text-ink">
                <p>Card — <code className="rounded bg-shell px-1.5 py-0.5 text-xs">20px</code></p>
                <p>Input — <code className="rounded bg-shell px-1.5 py-0.5 text-xs">12px</code></p>
                <p>Button — <code className="rounded bg-shell px-1.5 py-0.5 text-xs">pill</code></p>
              </div>
            </CardContent></Card>
            <Card><CardContent className="p-5">
              <p className="text-xs font-semibold uppercase tracking-wide text-muted">Shadow</p>
              <div className="mt-3 space-y-3">
                <div className="rounded-xl border border-border bg-card p-4 shadow-card"><p className="text-sm">shadow-card — hairline lift</p></div>
                <div className="rounded-xl border border-border bg-card p-4 shadow-menu"><p className="text-sm">shadow-menu — overlays & menus</p></div>
              </div>
            </CardContent></Card>
            <Card><CardContent className="p-5">
              <p className="text-xs font-semibold uppercase tracking-wide text-muted">Mesh gradient (hero)</p>
              <div className="mt-3 h-24 rounded-xl border border-border" style={{ background: 'radial-gradient(60% 90% at 15% 10%, rgba(1,120,215,0.14), transparent 60%), radial-gradient(50% 80% at 85% 90%, rgba(220,142,6,0.16), transparent 60%), #fff' }} />
            </CardContent></Card>
          </div>
        </Section>

        <Section id="type" title="02 — Typography">
          <Card><CardContent className="space-y-5 p-6">
            <div>
              <p className="text-xs text-muted">Display / hero — Plus Jakarta Sans 700 · 56–72px desktop</p>
              <p className="mt-1 font-heading text-4xl font-bold tracking-tight text-ink min-[768px]:text-5xl">Trade skills that pay for themselves</p>
            </div>
            <Separator />
            <div>
              <p className="text-xs text-muted">H1 — 30–36px</p>
              <h1 className="font-heading text-3xl font-bold text-ink">Course showroom</h1>
            </div>
            <div>
              <p className="text-xs text-muted">H2 — 24px</p>
              <h2 className="font-heading text-2xl font-bold text-ink">Featured courses</h2>
            </div>
            <div>
              <p className="text-xs text-muted">Body — Inter 16px / 1.6</p>
              <p className="max-w-prose text-base leading-relaxed text-ink">
                Practical courses on importing, e-commerce, mobile money and business growth — taught by Somali traders,
                in Somali and English, on any device.
              </p>
            </div>
            <div>
              <p className="text-xs text-muted">Small / caption — 13–14px muted</p>
              <p className="text-sm text-muted">12 modules · 48 lessons · 6h 20m</p>
            </div>
          </CardContent></Card>
        </Section>

        <Section id="buttons" title="03 — Buttons">
          <Card><CardContent className="flex flex-wrap items-center gap-3 p-6">
            <Button>Primary</Button>
            <Button variant="dark">Dark</Button>
            <Button variant="secondary">Secondary</Button>
            <Button variant="outline">Outline</Button>
            <Button variant="ghost">Ghost</Button>
            <Button variant="destructive">Destructive</Button>
            <Button variant="gold">Gold</Button>
            <Button variant="link">Link</Button>
          </CardContent></Card>
          <Card className="mt-4"><CardContent className="flex flex-wrap items-center gap-3 p-6">
            <Button size="sm">Small</Button>
            <Button>Default</Button>
            <Button size="lg">Large</Button>
            <Button size="icon" aria-label="Search"><MagnifyingGlass /></Button>
            <Button loading>Loading</Button>
            <Button disabled>Disabled</Button>
          </CardContent></Card>
          <p className="mt-3 text-xs text-muted">Hover lifts shadow, press scales 0.98, focus shows 2px blue ring, gold reserved for accents on navy.</p>
        </Section>

        <Section id="forms" title="04 — Form controls">
          <div className="grid gap-6 min-[1024px]:grid-cols-2">
            <Card><CardContent className="space-y-4 p-6">
              <div className="space-y-1.5">
                <Label htmlFor="ds-name">Full name</Label>
                <Input id="ds-name" placeholder="Fartun Ali" />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="ds-mail">Email</Label>
                <Input id="ds-mail" type="email" placeholder="you@example.com" />
              </div>
              <div className="space-y-1.5">
                <Label>Category (Radix select — no native dropdown)</Label>
                <Select>
                  <SelectTrigger><SelectValue placeholder="Choose a category" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="import">Import &amp; Export</SelectItem>
                    <SelectItem value="ecom">E-commerce</SelectItem>
                    <SelectItem value="finance">Finance</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </CardContent></Card>
            <Card><CardContent className="space-y-5 p-6">
              <div className="flex items-center gap-3">
                <Checkbox id="ds-cb" checked={checked} onCheckedChange={(v) => setChecked(v === true)} />
                <Label htmlFor="ds-cb" className="font-normal">Email me course updates</Label>
              </div>
              <div className="flex items-center gap-3">
                <Switch checked={sw} onCheckedChange={setSw} />
                <Label className="font-normal">Marketing notifications</Label>
              </div>
              <RadioGroup value={radio} onValueChange={setRadio} className="gap-3">
                <div className="flex items-center gap-3">
                  <RadioGroupItem value="monthly" id="r1" /><Label htmlFor="r1" className="font-normal">Monthly billing</Label>
                </div>
                <div className="flex items-center gap-3">
                  <RadioGroupItem value="yearly" id="r2" /><Label htmlFor="r2" className="font-normal">Yearly billing (save 20%)</Label>
                </div>
              </RadioGroup>
              <div className="space-y-1.5">
                <Label htmlFor="ds-search">Search field with icon</Label>
                <div className="relative">
                  <MagnifyingGlass className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
                  <Input id="ds-search" className="pl-10" placeholder="Search courses…" />
                </div>
              </div>
            </CardContent></Card>
          </div>
        </Section>

        <Section id="badges" title="05 — Badges & status">
          <div className="flex flex-wrap gap-2">
            <Badge>Beginner</Badge>
            <Badge variant="navy">Advanced</Badge>
            <Badge variant="secondary">Intermediate</Badge>
            <Badge variant="gold">Sample</Badge>
            <Badge variant="green">Paid</Badge>
            <Badge variant="red">Refunded</Badge>
            <Badge variant="outline">Draft</Badge>
          </div>
        </Section>

        <Section id="cards" title="06 — Cards">
          <div className="grid gap-5 min-[768px]:grid-cols-3">
            <Card className="transition-all duration-200 hover:-translate-y-1 hover:shadow-menu">
              <div className="h-32 rounded-t-(--radius-card) bg-gradient-to-br from-blue/20 to-navy/10" />
              <CardHeader>
                <CardTitle>Import-Export Basics</CardTitle>
                <CardDescription>Landed cost, freight and customs for Somali traders.</CardDescription>
              </CardHeader>
              <CardContent className="flex items-center justify-between">
                <span className="font-heading text-lg font-bold text-navy">$15</span>
                <Badge variant="green">Free preview</Badge>
              </CardContent>
            </Card>
            <Card>
              <CardHeader>
                <CardTitle>KPI card</CardTitle>
                <CardDescription>Total revenue this month</CardDescription>
              </CardHeader>
              <CardContent>
                <p className="num font-heading text-3xl font-bold text-ink">$12,480</p>
                <p className="mt-1 flex items-center gap-1 text-xs font-semibold text-green-text"><ChartLineUp className="h-3.5 w-3.5" /> +12.4%</p>
              </CardContent>
            </Card>
            <Card className="border-blue/30 bg-tint-blue">
              <CardHeader>
                <CardTitle className="flex items-center gap-2"><Sparkle className="h-5 w-5 text-blue" /> Featured</CardTitle>
                <CardDescription>Tinted card for highlights and insights.</CardDescription>
              </CardHeader>
            </Card>
          </div>
        </Section>

        <Section id="table" title="07 — Data table">
          <Card><CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Order</TableHead><TableHead>Customer</TableHead>
                  <TableHead>Course</TableHead><TableHead>Gateway</TableHead>
                  <TableHead className="text-right">Amount</TableHead><TableHead>Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {TABLE_ROWS.map((r) => (
                  <TableRow key={r.id}>
                    <TableCell className="font-mono text-xs">{r.id}</TableCell>
                    <TableCell className="font-medium">{r.customer}</TableCell>
                    <TableCell className="max-w-[200px] truncate">{r.course}</TableCell>
                    <TableCell><Badge variant="secondary">{r.gateway}</Badge></TableCell>
                    <TableCell className="text-right num font-semibold">{r.amount}</TableCell>
                    <TableCell><Badge variant={r.status === 'Paid' ? 'green' : 'gold'}>{r.status}</Badge></TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent></Card>
        </Section>

        <Section id="tabs" title="08 — Tabs & disclosure">
          <Tabs defaultValue="overview">
            <TabsList>
              <TabsTrigger value="overview">Overview</TabsTrigger>
              <TabsTrigger value="curriculum">Curriculum</TabsTrigger>
              <TabsTrigger value="reviews">Reviews</TabsTrigger>
            </TabsList>
            <TabsContent value="overview"><p className="text-sm text-muted">Shared-layout pill tabs — active tab gets a white card surface.</p></TabsContent>
            <TabsContent value="curriculum"><p className="text-sm text-muted">Curriculum content swaps in place without layout jump.</p></TabsContent>
            <TabsContent value="reviews"><p className="text-sm text-muted">Reviews appear when real ratings exist.</p></TabsContent>
          </Tabs>
          <div className="mt-6 max-w-2xl space-y-3">
            {['What is included?', 'Do I get a certificate?', 'Which payment methods work?'].map((q, i) => (
              <details key={q} className="group rounded-(--radius-card) border border-border bg-card p-4 open:shadow-card">
                <summary className="flex cursor-pointer list-none items-center justify-between text-sm font-semibold text-ink">
                  {q}<span className="text-muted transition-transform group-open:rotate-45">+</span>
                </summary>
                <p className="mt-2 text-sm text-muted">Accordion via native details — keyboard accessible, zero JS.</p>
              </details>
            ))}
          </div>
        </Section>

        <Section id="overlays" title="09 — Overlays & feedback">
          <div className="flex flex-wrap gap-3">
            <Dialog>
              <DialogTrigger asChild><Button variant="outline">Dialog</Button></DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Confirm action</DialogTitle>
                  <DialogDescription>Radix dialog with navy scrim, 20px radius, focus trap.</DialogDescription>
                </DialogHeader>
                <div className="flex justify-end gap-2">
                  <DialogTrigger asChild><Button variant="ghost">Cancel</Button></DialogTrigger>
                  <Button onClick={() => toast.success('Saved successfully')}>Confirm</Button>
                </div>
              </DialogContent>
            </Dialog>

            <Drawer>
              <DrawerTrigger asChild><Button variant="outline">Bottom sheet (vaul)</Button></DrawerTrigger>
              <DrawerContent>
                <DrawerHeader>
                  <DrawerTitle>Filter courses</DrawerTitle>
                  <DrawerDescription>Mobile filter sheet — drag handle, rounded top.</DrawerDescription>
                </DrawerHeader>
                <div className="space-y-3 px-4 pb-6">
                  <Input placeholder="Search…" />
                  <Button className="w-full">Apply filters</Button>
                </div>
              </DrawerContent>
            </Drawer>

            <CmdDialog>
              <CmdDialogTrigger asChild><Button variant="outline"><MagnifyingGlass className="mr-1" />Command (cmdk)</Button></CmdDialogTrigger>
              <CmdDialogContent>
                <Command>
                  <CommandInput placeholder="Type a command or search…" />
                  <CommandList>
                    <CommandEmpty>No results.</CommandEmpty>
                    <CommandGroup heading="Actions">
                      <CommandItem>Add course<CommandShortcut>⌘N</CommandShortcut></CommandItem>
                      <CommandItem>New report<CommandShortcut>⌘R</CommandShortcut></CommandItem>
                    </CommandGroup>
                    <CommandGroup heading="Pages">
                      <CommandItem>Dashboard</CommandItem>
                      <CommandItem>Courses</CommandItem>
                      <CommandItem>Teachers</CommandItem>
                    </CommandGroup>
                  </CommandList>
                </Command>
              </CmdDialogContent>
            </CmdDialog>

            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger asChild><Button variant="outline">Tooltip</Button></TooltipTrigger>
                <TooltipContent>Navy tooltip, 150ms</TooltipContent>
              </Tooltip>
            </TooltipProvider>

            <Button variant="secondary" onClick={() => toast.success('Course published', { description: 'Students can now see it.' })}>Toast (sonner)</Button>
            <Button variant="secondary" onClick={() => toast.error('Payment failed', { description: 'Try another method.' })}>Error toast</Button>
          </div>
        </Section>

        <Section id="data" title="10 — Data display">
          <div className="grid gap-5 min-[768px]:grid-cols-2">
            <Card><CardContent className="space-y-3 p-6">
              <p className="text-xs font-semibold uppercase tracking-wide text-muted">Skeleton loading</p>
              <div className="flex items-center gap-3">
                <Skeleton className="h-10 w-10 rounded-full" />
                <div className="flex-1 space-y-2">
                  <Skeleton className="h-3.5 w-3/4" />
                  <Skeleton className="h-3 w-1/2" />
                </div>
              </div>
              <Skeleton className="h-9 w-full" />
            </CardContent></Card>
            <Card><CardContent className="space-y-4 p-6">
              <p className="text-xs font-semibold uppercase tracking-wide text-muted">Avatar & separator</p>
              <div className="flex items-center gap-3">
                <Avatar><AvatarFallback>FA</AvatarFallback></Avatar>
                <Avatar><AvatarFallback>AN</AvatarFallback></Avatar>
                <Avatar><AvatarFallback>YO</AvatarFallback></Avatar>
                <span className="text-sm text-muted">Fartun Ali · online</span>
              </div>
              <Separator />
              <div className="flex items-center gap-2 text-sm text-muted">
                <WarningCircle className="h-4 w-4 text-gold-text" /> Horizontal rule above
              </div>
            </CardContent></Card>
          </div>
          <div className="mt-5 grid gap-5 min-[768px]:grid-cols-2">
            <Card><CardContent className="p-5">
              <p className="mb-3 text-xs font-semibold uppercase tracking-wide text-muted">Bar chart (animated)</p>
              <div className="h-44">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={CHART_DATA} margin={{ top: 4, right: 4, bottom: 0, left: -18 }}>
                    <XAxis dataKey="d" tickLine={false} axisLine={false} tick={{ fontSize: 11, fill: '#5B6472' }} />
                    <YAxis hide />
                    <Bar dataKey="v" fill="#0178D7" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </CardContent></Card>
            <Card><CardContent className="p-5">
              <p className="mb-3 text-xs font-semibold uppercase tracking-wide text-muted">Area chart (animated)</p>
              <div className="h-44">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={CHART_DATA} margin={{ top: 4, right: 4, bottom: 0, left: -18 }}>
                    <defs>
                      <linearGradient id="dsFill" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#0178D7" stopOpacity={0.25} />
                        <stop offset="100%" stopColor="#0178D7" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <XAxis dataKey="d" tickLine={false} axisLine={false} tick={{ fontSize: 11, fill: '#5B6472' }} />
                    <YAxis hide />
                    <Area type="monotone" dataKey="v" stroke="#0178D7" strokeWidth={2} fill="url(#dsFill)" />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </CardContent></Card>
          </div>
        </Section>

        <Section id="icons" title="11 — Icons (Phosphor, duotone for features)">
          <Card><CardContent className="grid grid-cols-4 gap-4 p-6 min-[768px]:grid-cols-8">
            {ICONS.map((I) => (
              <div key={I.displayName} className="flex flex-col items-center gap-2">
                <I className="h-7 w-7 text-blue" weight="duotone" />
                <span className="text-[10px] text-muted">{I.displayName}</span>
              </div>
            ))}
          </CardContent></Card>
        </Section>

        <Section id="motion" title="12 — Motion (150–300ms, reduced-motion safe)">
          <div className="grid gap-5 min-[768px]:grid-cols-3">
            <Card className="cursor-pointer transition-all duration-200 hover:-translate-y-1 hover:shadow-menu">
              <CardContent className="p-6">
                <GraduationCap className="h-8 w-8 text-blue" weight="duotone" />
                <p className="mt-3 font-heading font-bold text-ink">Hover lift</p>
                <p className="mt-1 text-sm text-muted">Cards lift 4px with deeper shadow on hover.</p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-6">
                <p className="text-xs font-semibold uppercase tracking-wide text-muted">Animated counter</p>
                <button
                  type="button"
                  onClick={() => setCount(0)}
                  className="num mt-2 font-heading text-4xl font-bold text-ink"
                >
                  {count}
                </button>
                <Button size="sm" variant="outline" className="mt-3" onClick={() => setCount((c) => c + 1)}>Increment</Button>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-6">
                <p className="text-xs font-semibold uppercase tracking-wide text-muted">Staggered reveal</p>
                <div className="mt-3 space-y-2">
                  {[0, 1, 2].map((i) => (
                    <div key={i} className="h-3 rounded-full bg-shell" style={{ width: `${85 - i * 20}%`, animation: `fadeUp .4s ${i * 80}ms both` }} />
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
          <style>{`@keyframes fadeUp { from { opacity: 0; transform: translateY(8px); } to { opacity: 1; transform: none; } }`}</style>
        </Section>

        <footer className="border-t border-border py-8 text-center text-xs text-muted">
          Design system preview — not linked in production navigation.
        </footer>
      </div>
      <Toaster />
    </div>
  );
}
