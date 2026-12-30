'use client';

import { useState } from 'react';
import { notFound } from 'next/navigation';
import {
  ArrowRight, Bank, ChartLineUp, CheckCircle, CreditCard, DeviceMobile,
  GraduationCap, Handshake, MagnifyingGlass, Package, Sparkle, Storefront,
  UserCircle, Wallet, WarningCircle, Users, BookOpen, TrendUp, CurrencyDollar,
} from '@phosphor-icons/react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Drawer, DrawerContent, DrawerDescription, DrawerHeader, DrawerTitle, DrawerTrigger } from '@/components/ui/drawer';
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger } from '@/components/ui/sheet';
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList, CommandShortcut } from '@/components/ui/command';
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
import { OtpInput } from '@/components/ui/otp-input';
import { DatePicker } from '@/components/ui/date-picker';
import { FileUpload } from '@/components/ui/file-upload';
import { Pagination } from '@/components/ui/pagination';
import { EmptyState, ErrorState, LoadingState } from '@/components/ui/data-state';
import { KpiCard } from '@/components/ds/kpi-card';
import { CourseCardShowcase } from '@/components/ds/course-card';
import { SidebarDemo, TopBarDemo } from '@/components/ds/app-chrome';
import { SiteHeaderDemo, TabBarDemo } from '@/components/ds/site-header-demo';
import {
  Area, AreaChart, Bar, BarChart, CartesianGrid, ResponsiveContainer,
  Tooltip as RTooltip, XAxis, YAxis,
} from 'recharts';

if (process.env.NODE_ENV === 'production') notFound();

const SECTIONS = [
  ['tokens', 'Tokens'], ['type', 'Type'], ['buttons', 'Buttons'], ['forms', 'Forms'],
  ['data', 'Data & KPIs'], ['charts', 'Charts'], ['chrome', 'App chrome'],
  ['overlays', 'Overlays'], ['bento', 'Bento'], ['icons', 'Icons'], ['motion', 'Motion'],
];

const COLORS = [
  ['navy', '#001C53'], ['blue', '#0178D7'], ['gold', '#DC8E06'],
  ['ink', '#0B1220'], ['muted', '#5B6472'], ['surface', '#F7F9FC'],
  ['border', '#E9EDF3'], ['green', '#12B76A'], ['red', '#F04438'],
];

const CHART_DATA = [
  { d: 'Mon', v: 42, r: 12 }, { d: 'Tue', v: 58, r: 9 }, { d: 'Wed', v: 51, r: 14 },
  { d: 'Thu', v: 74, r: 8 }, { d: 'Fri', v: 68, r: 11 }, { d: 'Sat', v: 89, r: 6 }, { d: 'Sun', v: 96, r: 5 },
];

const TABLE_ROWS = [
  { id: 'ORD-1042', customer: 'Fartun Ali', course: 'Import-Export Basics for Somali Traders', gateway: 'Zaad', amount: '$29.00', status: 'Paid' },
  { id: 'ORD-1041', customer: 'Ahmed Nur', course: 'E-commerce in Hargeisa', gateway: 'eDahab', amount: '$49.00', status: 'Pending' },
  { id: 'ORD-1040', customer: 'Yusuf Osman', course: 'Bookkeeping for Shops', gateway: 'M-Pesa', amount: '$19.00', status: 'Paid' },
  { id: 'ORD-1039', customer: 'Hodan Warsame', course: 'Freight Forwarding Essentials', gateway: 'Zaad', amount: '$39.00', status: 'Refunded' },
];

const ICONS = [Bank, ChartLineUp, CheckCircle, CreditCard, DeviceMobile, GraduationCap, Handshake, Package, Sparkle, Storefront, UserCircle, Wallet];

function Section({ id, title, children }: { id: string; title: string; children: React.ReactNode }) {
  return (
    <section id={id} className="scroll-mt-24 border-t border-border py-12 first:border-t-0">
      <h2 className="font-heading text-2xl font-bold tracking-tight text-ink">{title}</h2>
      <div className="mt-6">{children}</div>
    </section>
  );
}

function Swatch({ name, hex, fg = '#fff' }: { name: string; hex: string; fg?: string }) {
  return (
    <div className="overflow-hidden rounded-(--radius-card) border border-border bg-card shadow-card">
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
  const [otp, setOtp] = useState('');
  const [date, setDate] = useState<Date | undefined>(undefined);
  const [files, setFiles] = useState<File[]>([]);
  const [page, setPage] = useState(1);

  return (
    <div className="min-h-screen bg-surface">
      {/* Hero band */}
      <div className="relative overflow-hidden bg-navy text-white">
        <div className="pointer-events-none absolute inset-0" style={{ background: 'radial-gradient(55% 90% at 12% 0%, rgba(1,120,215,0.45), transparent 60%), radial-gradient(45% 80% at 88% 100%, rgba(220,142,6,0.30), transparent 60%)' }} />
        <div className="pointer-events-none absolute -right-20 -top-24 h-72 w-72 rounded-full bg-blue/20 blur-3xl" />
        <div className="relative mx-auto max-w-6xl px-4 py-14 min-[768px]:px-6 min-[768px]:py-20">
          <Badge variant="gold">Development preview · v2</Badge>
          <h1 className="mt-4 max-w-3xl font-heading text-4xl font-bold tracking-tight min-[768px]:text-6xl">
            Somali Trade House<br />
            <span className="bg-gradient-to-r from-[#7cc4ff] via-[#4aa8f5] to-[#DC8E06] bg-clip-text text-transparent">Design System</span>
          </h1>
          <p className="mt-4 max-w-2xl text-[15px] leading-relaxed text-white/70 min-[768px]:text-base">
            Premium fintech direction — white canvas, navy depth, blue actions, gold accents.
            Plus Jakarta Sans + Inter · 48px fields · pill buttons · layered shadows · Phosphor icons · Radix primitives.
          </p>
          <div className="mt-6 flex flex-wrap gap-2 text-xs font-semibold">
            {['#001C53 navy', '#0178D7 blue', '#DC8E06 gold', '20px cards', '12px inputs', '150–300ms motion'].map((t) => (
              <span key={t} className="rounded-full border border-white/15 bg-white/10 px-3 py-1.5 backdrop-blur">{t}</span>
            ))}
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-6xl px-4 pb-16 min-[768px]:px-6">
        {/* Section nav */}
        <nav className="sticky top-0 z-30 -mx-4 mb-6 flex gap-1.5 overflow-x-auto bg-surface/90 px-4 py-3 backdrop-blur-xl min-[768px]:-mx-6 min-[768px]:px-6">
          {SECTIONS.map(([id, label]) => (
            <a key={id} href={`#${id}`} className="whitespace-nowrap rounded-(--radius-pill) border border-border bg-card px-3.5 py-1.5 text-xs font-semibold text-muted transition-colors hover:border-blue/40 hover:text-blue">{label}</a>
          ))}
        </nav>

        {/* ============ 01 TOKENS ============ */}
        <Section id="tokens" title="01 — Color & surface tokens">
          <div className="grid grid-cols-2 gap-4 min-[640px]:grid-cols-3 min-[1024px]:grid-cols-5">
            {COLORS.map(([n, h]) => <Swatch key={n} name={n} hex={h} fg={n === 'surface' || n === 'border' ? '#0B1220' : '#fff'} />)}
            {[['tint-blue', '#EEF6FE'], ['tint-green', '#ECFDF3'], ['tint-gold', '#FFF6E5']].map(([n, h]) => <Swatch key={n} name={n} hex={h} fg="#0B1220" />)}
          </div>
          <div className="mt-6 grid gap-4 min-[768px]:grid-cols-3">
            <Card className="shadow-card"><CardContent className="p-5">
              <p className="text-xs font-bold uppercase tracking-wider text-muted">Radius scale</p>
              <div className="mt-3 space-y-2.5 text-sm text-ink">
                <div className="flex items-center gap-3"><span className="h-10 w-10 rounded-(--radius-input) border-2 border-blue" /><span>Input · 12px</span></div>
                <div className="flex items-center gap-3"><span className="h-10 w-10 rounded-(--radius-card) border-2 border-navy" /><span>Card · 20px</span></div>
                <div className="flex items-center gap-3"><span className="h-10 w-16 rounded-(--radius-pill) border-2 border-gold" /><span>Button · pill</span></div>
              </div>
            </CardContent></Card>
            <Card className="shadow-card"><CardContent className="p-5">
              <p className="text-xs font-bold uppercase tracking-wider text-muted">Shadow depth</p>
              <div className="mt-3 space-y-3">
                <div className="rounded-xl border border-border bg-card p-4 shadow-card"><p className="text-sm font-semibold">shadow-card — resting</p></div>
                <div className="rounded-xl border border-border bg-card p-4 shadow-menu"><p className="text-sm font-semibold">shadow-menu — hover & overlays</p></div>
                <div className="rounded-xl bg-navy p-4 text-white shadow-[0_16px_40px_rgba(0,28,83,0.35)]"><p className="text-sm font-semibold">Navy feature — deep glow</p></div>
              </div>
            </CardContent></Card>
            <Card className="shadow-card"><CardContent className="p-5">
              <p className="text-xs font-bold uppercase tracking-wider text-muted">Mesh gradient</p>
              <div className="mt-3 h-24 rounded-xl border border-border" style={{ background: 'radial-gradient(60% 90% at 15% 10%, rgba(1,120,215,0.14), transparent 60%), radial-gradient(50% 80% at 85% 90%, rgba(220,142,6,0.16), transparent 60%), #fff' }} />
              <p className="mt-3 text-xs text-muted">Blue + gold radial washes on white — hero & feature surfaces only.</p>
            </CardContent></Card>
          </div>
        </Section>

        {/* ============ 02 TYPE ============ */}
        <Section id="type" title="02 — Typography">
          <Card className="shadow-card"><CardContent className="space-y-5 p-6">
            <div>
              <p className="text-xs font-semibold text-muted">Display — Plus Jakarta Sans 800 · 56–72px · tight tracking</p>
              <p className="mt-1 font-heading text-4xl font-extrabold tracking-tight text-ink min-[768px]:text-5xl">Trade skills that pay for themselves</p>
            </div>
            <Separator />
            <div className="grid gap-5 min-[768px]:grid-cols-2">
              <div>
                <p className="text-xs font-semibold text-muted">H1 — 30–36px</p>
                <h1 className="font-heading text-3xl font-bold tracking-tight text-ink">Course showroom</h1>
                <p className="mt-3 text-xs font-semibold text-muted">H2 — 24px</p>
                <h2 className="font-heading text-2xl font-bold tracking-tight text-ink">Featured courses</h2>
                <p className="mt-3 text-xs font-semibold text-muted">H3 — 18px</p>
                <h3 className="font-heading text-lg font-bold text-ink">Curriculum modules</h3>
              </div>
              <div>
                <p className="text-xs font-semibold text-muted">Body — Inter 16px / 1.6</p>
                <p className="text-base leading-relaxed text-ink">Practical courses on importing, e-commerce, mobile money and business growth — taught by Somali traders, in Somali and English, on any device.</p>
                <p className="mt-3 text-xs font-semibold text-muted">Small / meta — 13–14px muted</p>
                <p className="mt-1 text-sm text-muted">12 modules · 48 lessons · 6h 20m · Beginner friendly</p>
                <p className="mt-3 text-xs font-semibold text-muted">Numbers — tabular</p>
                <p className="num mt-1 font-heading text-2xl font-bold text-ink">$12,480.50 <span className="text-sm font-semibold text-green-text">+12.4%</span></p>
              </div>
            </div>
          </CardContent></Card>
        </Section>

        {/* ============ 03 BUTTONS ============ */}
        <Section id="buttons" title="03 — Buttons & badges">
          <Card className="shadow-card"><CardContent className="flex flex-wrap items-center gap-3 p-6">
            <Button>Primary</Button>
            <Button variant="dark">Dark</Button>
            <Button variant="secondary">Secondary</Button>
            <Button variant="outline">Outline</Button>
            <Button variant="ghost">Ghost</Button>
            <Button variant="destructive">Destructive</Button>
            <Button variant="gold">Gold</Button>
            <Button variant="link">Link</Button>
          </CardContent></Card>
          <Card className="mt-4 shadow-card"><CardContent className="flex flex-wrap items-center gap-3 p-6">
            <Button size="sm">Small</Button>
            <Button>Default</Button>
            <Button size="lg">Large</Button>
            <Button size="icon" aria-label="Search"><MagnifyingGlass /></Button>
            <Button loading>Loading</Button>
            <Button disabled>Disabled</Button>
          </CardContent></Card>
          <div className="mt-5 flex flex-wrap items-center gap-2">
            <Badge>Beginner</Badge>
            <Badge variant="navy">Advanced</Badge>
            <Badge variant="secondary">Intermediate</Badge>
            <Badge variant="gold">Sample</Badge>
            <Badge variant="green">Paid</Badge>
            <Badge variant="red">Refunded</Badge>
            <Badge variant="outline">Draft</Badge>
          </div>
          <p className="mt-3 text-xs text-muted">Hover lifts shadow, press scales 0.98, focus shows blue ring, gold reserved for accents on navy.</p>
        </Section>

        {/* ============ 04 FORMS ============ */}
        <Section id="forms" title="04 — Form controls (48px fields)">
          <div className="grid gap-6 min-[1024px]:grid-cols-2">
            <Card className="shadow-card"><CardContent className="space-y-5 p-6">
              <div className="space-y-1.5">
                <Label htmlFor="ds-name">Full name</Label>
                <Input id="ds-name" placeholder="Fartun Ali" />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="ds-mail">Email</Label>
                <Input id="ds-mail" type="email" placeholder="you@example.com" />
              </div>
              <div className="space-y-1.5">
                <Label>Category — Radix select</Label>
                <Select>
                  <SelectTrigger><SelectValue placeholder="Choose a category" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="import">Import &amp; Export</SelectItem>
                    <SelectItem value="ecom">E-commerce</SelectItem>
                    <SelectItem value="finance">Finance</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="grid gap-4 min-[480px]:grid-cols-2">
                <div className="space-y-1.5">
                  <Label>Start date</Label>
                  <DatePicker value={date} onChange={setDate} placeholder="Pick a date" />
                </div>
                <div className="space-y-1.5">
                  <Label>Certificate date</Label>
                  <DatePicker placeholder="Pick a date" />
                </div>
              </div>
            </CardContent></Card>
            <Card className="shadow-card"><CardContent className="space-y-5 p-6">
              <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
                <div className="flex items-center gap-3">
                  <Checkbox id="ds-cb" checked={checked} onCheckedChange={(v) => setChecked(v === true)} />
                  <Label htmlFor="ds-cb" className="font-normal">Email updates</Label>
                </div>
                <div className="flex items-center gap-3">
                  <Switch checked={sw} onCheckedChange={setSw} />
                  <Label className="font-normal">Notifications</Label>
                </div>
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
                <Label>Two-factor code — segmented OTP, paste supported</Label>
                <OtpInput value={otp} onChange={setOtp} />
                {otp.length === 6 && <p className="text-xs font-semibold text-green-text">Code complete: {otp}</p>}
              </div>
              <FileUpload
                accept="image/*,.pdf"
                value={files}
                onChange={setFiles}
                label="Drop lesson files or click to browse"
                hint="MP4, PDF or images · max 500 MB per file"
              />
            </CardContent></Card>
          </div>
        </Section>

        {/* ============ 05 DATA ============ */}
        <Section id="data" title="05 — KPI cards, course cards & data states">
          <div className="grid gap-4 min-[768px]:grid-cols-2 min-[1200px]:grid-cols-4">
            <KpiCard label="Total revenue" value="$12,480" delta={12.4} deltaLabel="vs last month" icon={CurrencyDollar} data={[22, 30, 26, 40, 38, 52, 61]} tone="blue" />
            <KpiCard label="Active students" value="1,284" delta={8.1} deltaLabel="vs last month" icon={Users} data={[30, 28, 35, 33, 42, 48, 55]} tone="green" />
            <KpiCard label="Courses live" value="48" delta={-2.3} deltaLabel="vs last month" icon={BookOpen} data={[50, 52, 49, 51, 48, 47, 48]} tone="navy" />
            <KpiCard label="Pending payouts" value="$3,240" delta={4.6} deltaLabel="vs last month" icon={Wallet} data={[18, 22, 20, 28, 26, 34, 38]} tone="gold" />
          </div>

          <div className="mt-8 grid gap-5 min-[768px]:grid-cols-2 min-[1200px]:grid-cols-3">
            <CourseCardShowcase
              title="Import-Export Basics for Somali Traders"
              subtitle="Landed cost, freight forwarding and customs clearance — from Dubai to Hargeisa."
              teacher="Mohamed Ali" teacherInitials="MA" level="Beginner" lessons={24} duration="6h 20m" price="$29"
              cover={0}
            />
            <CourseCardShowcase
              title="E-commerce: Salla & Facebook Selling"
              subtitle="Store setup, product photography, pricing and delivery across Somalia."
              teacher="Amina Yusuf" teacherInitials="AY" level="Intermediate" lessons={32} duration="8h 05m" price="$39"
              cover={1}
            />
            <CourseCardShowcase
              title="Bookkeeping for Small Shops"
              subtitle="Track sales, expenses and profit using simple tools — no accounting degree needed."
              teacher="Hodan Warsame" teacherInitials="HW" level="Beginner" lessons={18} duration="4h 40m" price="Free"
              cover={2}
            />
          </div>

          {/* states row */}
          <div className="mt-8 grid gap-5 min-[1024px]:grid-cols-3">
            <Card className="shadow-card"><CardContent className="p-0">
              <EmptyState icon={<BookOpen className="h-7 w-7" weight="duotone" />} title="No courses yet" description="Published courses will appear here once teachers submit them for review." action={<Button size="sm">Browse catalogue</Button>} />
            </CardContent></Card>
            <Card className="shadow-card"><CardContent className="p-0">
              <ErrorState title="Could not load orders" description="The payments service did not respond. Check your connection and try again." onRetry={() => toast.info('Retrying…')} />
            </CardContent></Card>
            <Card className="shadow-card"><CardContent className="p-0">
              <LoadingState label="Loading transactions…" />
              <div className="space-y-3 px-6 pb-8">
                <Skeleton className="h-4 w-3/4" /><Skeleton className="h-4 w-1/2" /><Skeleton className="h-4 w-2/3" />
              </div>
            </CardContent></Card>
          </div>

          {/* table + pagination */}
          <Card className="mt-8 shadow-card"><CardContent className="p-0">
            <div className="flex items-center justify-between border-b border-border px-5 py-4">
              <h3 className="font-heading text-base font-bold text-ink">Recent transactions</h3>
              <Pagination page={page} pageCount={8} onPageChange={setPage} />
            </div>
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
                    <TableCell className="max-w-[220px] truncate">{r.course}</TableCell>
                    <TableCell><Badge variant="secondary">{r.gateway}</Badge></TableCell>
                    <TableCell className="text-right num font-semibold">{r.amount}</TableCell>
                    <TableCell><Badge variant={r.status === 'Paid' ? 'green' : r.status === 'Refunded' ? 'red' : 'gold'}>{r.status}</Badge></TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
            <div className="flex items-center justify-between border-t border-border px-5 py-3.5 text-xs text-muted">
              <span>Page {page} of 8 · 32 orders</span>
              <Pagination page={page} pageCount={8} onPageChange={setPage} />
            </div>
          </CardContent></Card>
        </Section>

        {/* ============ 06 CHARTS ============ */}
        <Section id="charts" title="06 — Charts (gradient fills, tooltips)">
          <div className="grid gap-5 min-[768px]:grid-cols-2">
            <Card className="shadow-card"><CardContent className="p-5">
              <div className="mb-4 flex items-center justify-between">
                <div>
                  <p className="font-heading font-bold text-ink">Weekly revenue</p>
                  <p className="text-xs text-muted">Last 7 days · USD</p>
                </div>
                <Badge variant="green">+18.2%</Badge>
              </div>
              <div className="h-52">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={CHART_DATA} margin={{ top: 8, right: 8, bottom: 0, left: -18 }}>
                    <defs>
                      <linearGradient id="revFill" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#0178D7" stopOpacity={0.35} />
                        <stop offset="100%" stopColor="#0178D7" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#E9EDF3" vertical={false} />
                    <XAxis dataKey="d" tickLine={false} axisLine={false} tick={{ fontSize: 11, fill: '#5B6472' }} />
                    <YAxis hide />
                    <RTooltip
                      contentStyle={{ borderRadius: 12, border: '1px solid #E9EDF3', boxShadow: '0 8px 24px rgba(11,18,32,0.12)', fontSize: 12 }}
                      labelStyle={{ color: '#5B6472', fontWeight: 600 }}
                      formatter={(v) => [`$${Number(v ?? 0) * 10}`, 'Revenue']}
                    />
                    <Area type="monotone" dataKey="v" stroke="#0178D7" strokeWidth={2.5} fill="url(#revFill)" />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </CardContent></Card>
            <Card className="shadow-card"><CardContent className="p-5">
              <div className="mb-4 flex items-center justify-between">
                <div>
                  <p className="font-heading font-bold text-ink">Refunds by gateway</p>
                  <p className="text-xs text-muted">This month · count</p>
                </div>
                <Badge variant="gold">Attention</Badge>
              </div>
              <div className="h-52">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={CHART_DATA} margin={{ top: 8, right: 8, bottom: 0, left: -18 }}>
                    <defs>
                      <linearGradient id="refFill" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#DC8E06" stopOpacity={0.9} />
                        <stop offset="100%" stopColor="#DC8E06" stopOpacity={0.45} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#E9EDF3" vertical={false} />
                    <XAxis dataKey="d" tickLine={false} axisLine={false} tick={{ fontSize: 11, fill: '#5B6472' }} />
                    <YAxis hide />
                    <RTooltip
                      contentStyle={{ borderRadius: 12, border: '1px solid #E9EDF3', boxShadow: '0 8px 24px rgba(11,18,32,0.12)', fontSize: 12 }}
                      cursor={{ fill: 'rgba(1,120,215,0.06)' }}
                      formatter={(v) => [Number(v ?? 0), 'Refunds']}
                    />
                    <Bar dataKey="r" fill="url(#refFill)" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </CardContent></Card>
          </div>
        </Section>

        {/* ============ 07 APP CHROME ============ */}
        <Section id="chrome" title="07 — App chrome: sidebar, top bar, website header, mobile tab bar">
          <div className="grid gap-6 min-[1024px]:grid-cols-5">
            {/* dashboard frame */}
            <div className="overflow-hidden rounded-(--radius-card) border border-border shadow-menu min-[1024px]:col-span-3">
              <div className="flex h-[420px]">
                <SidebarDemo />
                <div className="flex min-w-0 flex-1 flex-col">
                  <TopBarDemo />
                  <div className="flex-1 bg-surface p-4">
                    <div className="grid h-full grid-cols-2 gap-3">
                      <div className="rounded-xl border border-border bg-card p-4 shadow-card">
                        <p className="text-xs font-semibold text-muted">Revenue</p>
                        <p className="num mt-1 font-heading text-2xl font-bold text-ink">$12.4k</p>
                        <div className="mt-3 h-16 rounded-lg bg-gradient-to-br from-tint-blue to-transparent" />
                      </div>
                      <div className="rounded-xl border border-border bg-card p-4 shadow-card">
                        <p className="text-xs font-semibold text-muted">Enrolments</p>
                        <p className="num mt-1 font-heading text-2xl font-bold text-ink">1,284</p>
                        <div className="mt-3 h-16 rounded-lg bg-gradient-to-br from-tint-green to-transparent" />
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
            {/* right column: mobile tab bar */}
            <div className="flex min-[1024px]:col-span-2 min-[1024px]:flex-col min-[1024px]:justify-center">
              <p className="mb-3 text-xs font-bold uppercase tracking-wider text-muted min-[1024px]:text-center">Mobile tab bar — 44px targets</p>
              <div className="flex justify-center"><TabBarDemo /></div>
            </div>
          </div>
          <div className="mt-6">
            <p className="mb-3 text-xs font-bold uppercase tracking-wider text-muted">Website header — floating frosted</p>
            <SiteHeaderDemo />
          </div>
        </Section>

        {/* ============ 08 OVERLAYS ============ */}
        <Section id="overlays" title="08 — Overlays & feedback">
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

            <Sheet>
              <SheetTrigger asChild><Button variant="outline">Side drawer</Button></SheetTrigger>
              <SheetContent>
                <SheetHeader>
                  <SheetTitle>Course settings</SheetTitle>
                  <SheetDescription>Slide-over panel for secondary tasks — keeps context visible.</SheetDescription>
                </SheetHeader>
                <div className="flex-1 space-y-4 overflow-y-auto p-5">
                  <div className="space-y-1.5"><Label>Course title</Label><Input defaultValue="Import-Export Basics" /></div>
                  <div className="space-y-1.5"><Label>Price (USD)</Label><Input defaultValue="29" inputMode="decimal" /></div>
                  <div className="flex items-center justify-between rounded-xl border border-border p-3.5">
                    <div><p className="text-sm font-semibold text-ink">Publish course</p><p className="text-xs text-muted">Visible in the public catalogue</p></div>
                    <Switch defaultChecked />
                  </div>
                </div>
                <div className="flex gap-2 border-t border-border p-4">
                  <SheetTrigger asChild><Button variant="ghost" className="flex-1">Cancel</Button></SheetTrigger>
                  <Button className="flex-1">Save changes</Button>
                </div>
              </SheetContent>
            </Sheet>

            <Drawer>
              <DrawerTrigger asChild><Button variant="outline">Bottom sheet</Button></DrawerTrigger>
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
              <CmdDialogTrigger asChild><Button variant="outline"><MagnifyingGlass className="mr-1" />Command</Button></CmdDialogTrigger>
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

            <Button variant="secondary" onClick={() => toast.success('Course published', { description: 'Students can now see it.' })}>Success toast</Button>
            <Button variant="secondary" onClick={() => toast.error('Payment failed', { description: 'Try another method.' })}>Error toast</Button>
          </div>
        </Section>

        {/* ============ 09 BENTO ============ */}
        <Section id="bento" title="09 — Bento: these parts combined into a real dashboard block">
          <div className="overflow-hidden rounded-(--radius-card) border border-border bg-card shadow-menu">
            {/* mini topbar */}
            <div className="flex h-14 items-center gap-3 border-b border-border px-4">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/brand/emblem.png" alt="" className="h-8 w-8 rounded-lg object-contain" />
              <span className="text-sm font-bold text-ink">Overview</span>
              <Badge variant="gold" className="ml-1">Sample data</Badge>
              <div className="flex-1" />
              <div className="hidden h-9 w-56 items-center gap-2 rounded-xl border border-border bg-shell/50 px-3 text-xs text-muted sm:flex">
                <MagnifyingGlass className="h-3.5 w-3.5" /> Search or command… <kbd className="ml-auto rounded border border-border bg-card px-1 text-[9px] font-bold">⌘K</kbd>
              </div>
              <Avatar className="h-8 w-8"><AvatarFallback className="bg-navy text-[10px]">FA</AvatarFallback></Avatar>
            </div>
            <div className="grid grid-cols-1 gap-3 p-4 min-[768px]:grid-cols-12">
              {/* KPI row */}
              <div className="min-[768px]:col-span-4"><KpiCard label="Total revenue" value="$12,480" delta={12.4} icon={CurrencyDollar} data={[22, 30, 26, 40, 38, 52, 61]} /></div>
              <div className="min-[768px]:col-span-4"><KpiCard label="Active students" value="1,284" delta={8.1} icon={Users} data={[30, 28, 35, 33, 42, 48, 55]} tone="green" /></div>
              <div className="min-[768px]:col-span-4"><KpiCard label="Pending payouts" value="$3,240" delta={4.6} icon={Wallet} data={[18, 22, 20, 28, 26, 34, 38]} tone="gold" /></div>
              {/* chart */}
              <Card className="min-[768px]:col-span-7"><CardContent className="p-4">
                <p className="mb-2 text-sm font-bold text-ink">Revenue trend</p>
                <div className="h-40">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={CHART_DATA} margin={{ top: 4, right: 4, bottom: 0, left: -20 }}>
                      <defs><linearGradient id="bentoFill" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#0178D7" stopOpacity={0.3} /><stop offset="100%" stopColor="#0178D7" stopOpacity={0} /></linearGradient></defs>
                      <XAxis dataKey="d" tickLine={false} axisLine={false} tick={{ fontSize: 10, fill: '#5B6472' }} />
                      <YAxis hide />
                      <RTooltip contentStyle={{ borderRadius: 10, border: '1px solid #E9EDF3', fontSize: 12 }} formatter={(v) => [`$${Number(v ?? 0) * 10}`, 'Revenue']} />
                      <Area type="monotone" dataKey="v" stroke="#0178D7" strokeWidth={2} fill="url(#bentoFill)" />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </CardContent></Card>
              {/* insights navy feature */}
              <Card className="border-navy bg-navy text-white min-[768px]:col-span-5"><CardContent className="flex h-full flex-col justify-between p-4">
                <div className="flex items-center gap-2"><TrendUp className="h-5 w-5 text-gold" weight="duotone" /><p className="text-sm font-bold">What needs attention</p></div>
                <div className="mt-3 space-y-2.5 text-sm">
                  <div className="flex items-center justify-between rounded-lg bg-white/10 px-3 py-2"><span className="text-white/80">Course approvals</span><Badge variant="gold">7 pending</Badge></div>
                  <div className="flex items-center justify-between rounded-lg bg-white/10 px-3 py-2"><span className="text-white/80">Support tickets</span><Badge variant="gold">12 open</Badge></div>
                  <div className="flex items-center justify-between rounded-lg bg-white/10 px-3 py-2"><span className="text-white/80">Payout queue</span><Badge variant="gold">$3.2k</Badge></div>
                </div>
              </CardContent></Card>
              {/* quick actions */}
              <Card className="min-[768px]:col-span-12"><CardContent className="flex flex-wrap items-center gap-2 p-4">
                <p className="mr-2 text-sm font-bold text-ink">Quick actions</p>
                <Button size="sm"><GraduationCap className="h-4 w-4" /> Add course</Button>
                <Button size="sm" variant="outline"><Users className="h-4 w-4" /> Invite teacher</Button>
                <Button size="sm" variant="outline"><ChartLineUp className="h-4 w-4" /> New report</Button>
                <Button size="sm" variant="ghost"><ArrowRight className="h-4 w-4" /> View all</Button>
              </CardContent></Card>
            </div>
          </div>
        </Section>

        {/* ============ 10 ICONS ============ */}
        <Section id="icons" title="10 — Icons (Phosphor · duotone features, regular controls)">
          <Card className="shadow-card"><CardContent className="grid grid-cols-4 gap-5 p-6 min-[768px]:grid-cols-12">
            {ICONS.map((I) => (
              <div key={I.displayName} className="flex flex-col items-center gap-2.5">
                <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-tint-blue"><I className="h-6 w-6 text-blue" weight="duotone" /></span>
                <span className="text-[10px] font-medium text-muted">{I.displayName}</span>
              </div>
            ))}
          </CardContent></Card>
        </Section>

        {/* ============ 11 MOTION ============ */}
        <Section id="motion" title="11 — Motion (150–300ms · reduced-motion safe)">
          <div className="grid gap-5 min-[768px]:grid-cols-3">
            <Card className="cursor-pointer shadow-card transition-all duration-200 hover:-translate-y-1 hover:shadow-menu">
              <CardContent className="p-6">
                <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-tint-blue"><GraduationCap className="h-6 w-6 text-blue" weight="duotone" /></span>
                <p className="mt-4 font-heading font-bold text-ink">Hover lift</p>
                <p className="mt-1 text-sm text-muted">Cards lift 4px with deeper shadow on hover.</p>
              </CardContent>
            </Card>
            <Card className="shadow-card">
              <CardContent className="p-6">
                <p className="text-xs font-bold uppercase tracking-wider text-muted">Shared-layout tabs</p>
                <Tabs defaultValue="a" className="mt-4">
                  <TabsList className="w-full"><TabsTrigger value="a" className="flex-1">Overview</TabsTrigger><TabsTrigger value="b" className="flex-1">Details</TabsTrigger></TabsList>
                  <TabsContent value="a"><p className="pt-3 text-sm text-muted">Content swaps in place — no layout jump.</p></TabsContent>
                  <TabsContent value="b"><p className="pt-3 text-sm text-muted">Active pill animates between tabs.</p></TabsContent>
                </Tabs>
              </CardContent>
            </Card>
            <Card className="shadow-card">
              <CardContent className="p-6">
                <p className="text-xs font-bold uppercase tracking-wider text-muted">Staggered reveal</p>
                <div className="mt-4 space-y-2.5">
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
          Design system preview v2 — development only, not linked in production navigation.
        </footer>
      </div>
      <Toaster />
    </div>
  );
}
