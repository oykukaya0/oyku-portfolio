import "zone.js";
import {
  Component,
  Input,
  computed,
  signal,
  inject,
  ElementRef,
  ViewChild,
} from "@angular/core";
import { bootstrapApplication } from "@angular/platform-browser";
import { provideHttpClient, HttpClient } from "@angular/common/http";
import { map, timeout } from "rxjs";
import {
  Row,
  Filter,
  initial,
  tones,
  parse,
  stats,
  filterRows,
  csv,
} from "./model";

@Component({
  selector: "ico",
  template:
    '<svg width="100%" height="100%" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><use [attr.href]="link"/></svg>',
})
class Icon {
  @Input({ required: true }) name!: string;
  get link() {
    return "icons.svg#" + this.name;
  }
}
@Component({
  selector: "summary-card",
  imports: [Icon],
  template: ` <div class="metric-title"><ico [name]="icon" />{{ label }}</div>
    <strong>{{ value }}</strong
    ><small>{{ suffix }}</small>`,
})
class Metric {
  @Input() icon = "";
  @Input() label = "";
  @Input() value: string | number = "";
  @Input() suffix = "";
}
const storageKey = "conversationai:status:v2";
type Updates = Record<number, boolean>;
@Component({
  selector: "app-root",
  imports: [Icon, Metric],
  templateUrl: "./panel.html",
})
class App {
  private http = inject(HttpClient);
  @ViewChild("panel", { static: true }) panel!: ElementRef<HTMLDialogElement>;
  @ViewChild("help", { static: true }) help!: ElementRef<HTMLDialogElement>;
  loading = signal(true);
  error = signal(false);
  warning = signal(false);
  data = signal<Row[]>([]);
  updates = signal<Updates>({});
  filters = signal<Filter>({ ...initial });
  page = signal(0);
  pageSize = 6;
  selected = signal(0);
  overview = signal(true);
  tones = tones;
  rows = computed(() =>
    this.data().map((t) => ({
      ...t,
      closed: this.updates()[t.id] ?? t.closed,
    })),
  );
  ticket = computed(() => this.rows().find((t) => t.id === this.selected()));
  filtered = computed(() => filterRows(this.rows(), this.filters()));
  metrics = computed(() => stats(this.filtered()));
  pages = computed(() =>
    Math.max(1, Math.ceil(this.filtered().length / this.pageSize)),
  );
  visibleRows = computed(() =>
    this.filtered().slice(
      this.page() * this.pageSize,
      (this.page() + 1) * this.pageSize,
    ),
  );
  bars = computed(() => {
    const f = this.filters(),
      rows = filterRows(this.rows(), { ...f, day: 0 });
    const days = Array.from(
      { length: f.period },
      (_, i) => 14 - f.period + i + 1,
    );
    const counts = days.map((day) => rows.filter((t) => t.day === day).length);
    const max = Math.max(1, ...counts);
    return days.map((day, i) => ({
      day,
      count: counts[i],
      height: (counts[i] * 100) / max,
    }));
  });
  distribution = computed(() => {
    const rows = filterRows(this.rows(), { ...this.filters(), tone: "" });
    return tones.map((tone) => ({
      tone,
      count: rows.filter((r) => r.tone === tone).length,
    }));
  });
  total = computed(() => this.distribution().reduce((s, x) => s + x.count, 0));
  fill = computed(() => {
    const [a, b] = this.distribution(),
      n = this.total();
    const first = (a.count * 100) / n,
      second = ((a.count + b.count) * 100) / n;
    return n
      ? "conic-gradient(var(--green) 0 " +
          first +
          "%,var(--neutral) " +
          first +
          "% " +
          second +
          "%,var(--coral) " +
          second +
          "% 100%)"
      : "#e7eaf1";
  });
  changed = computed(() => Object.keys(this.updates()).length > 0);
  ngOnInit() {
    try {
      const raw = JSON.parse(localStorage.getItem(storageKey) || "{}");
      this.updates.set(
        Object.fromEntries(
          Object.entries(raw).filter(
            ([k, v]) => /^\d+$/.test(k) && typeof v === "boolean",
          ),
        ) as Updates,
      );
    } catch {
      this.warning.set(true);
    }
    this.load();
  }
  load() {
    this.loading.set(true);
    this.error.set(false);
    this.http
      .get<unknown>("/api/conversations")
      .pipe(timeout(9000), map(parse))
      .subscribe({
        next: (rows) => {
          this.data.set(rows);
          this.loading.set(false);
        },
        error: () => {
          this.loading.set(false);
          this.error.set(true);
        },
      });
  }
  filter(change: Partial<Filter>) {
    this.page.set(0);
    this.filters.update((f) => ({ ...f, ...change }));
  }
  reset() {
    this.filter({ ...initial });
  }
  show(overview: boolean) {
    this.overview.set(overview);
    window.scrollTo(0, 0);
  }
  open(t: Row) {
    this.selected.set(t.id);
    this.panel.nativeElement.showModal();
  }
  save(changes: Updates) {
    this.updates.set(changes);
    try {
      localStorage.setItem(storageKey, JSON.stringify(changes));
      this.warning.set(false);
    } catch {
      this.warning.set(true);
    }
    this.page.set(Math.min(this.page(), this.pages() - 1));
  }
  toggle(t: Row) {
    const next = { ...this.updates() };
    if (t.id in next) delete next[t.id];
    else next[t.id] = !t.closed;
    this.save(next);
  }
  channelIcon(channel: string) {
    return channel === "Telefon"
      ? "Phone"
      : channel === "E-posta"
        ? "Mail"
        : "MessageCircle";
  }
  download() {
    const url = URL.createObjectURL(
      new Blob([csv(this.filtered())], { type: "text/csv;charset=utf-8;" }),
    );
    const link = document.createElement("a");
    link.href = url;
    link.download = "ConversationAI.csv";
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
}
bootstrapApplication(App, { providers: [provideHttpClient()] }).catch(
  () =>
    (document.querySelector("app-root")!.textContent =
      "Panel başlatılamadı. Lütfen sayfayı yenileyin."),
);
