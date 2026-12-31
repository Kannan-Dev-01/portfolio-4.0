import {
  Component,
  DOCUMENT,
  DestroyRef,
  ElementRef,
  afterNextRender,
  computed,
  inject,
  signal,
  viewChild,
} from '@angular/core';

import { SectionId, education, job, person, sections, skills, smallerWork, work } from './content';
import { Sky } from './sky';

@Component({
  selector: 'app-root',
  templateUrl: './app.html',
  styleUrl: './app.scss',
  host: { '(document:keydown.escape)': 'close()' },
})
export class App {
  private readonly doc = inject(DOCUMENT);
  private readonly back = viewChild.required<ElementRef<HTMLCanvasElement>>('back');
  private readonly front = viewChild.required<ElementRef<HTMLCanvasElement>>('front');
  private sky?: Sky;

  protected readonly person = person;
  protected readonly sections = sections;
  protected readonly work = work;
  protected readonly smallerWork = smallerWork;
  protected readonly job = job;
  protected readonly education = education;
  protected readonly skills = skills;
  protected readonly year = new Date().getFullYear();
  /** The email split before the @, so a phone breaks the line there and not mid-word. */
  protected readonly mailUser = person.email.slice(0, person.email.indexOf('@'));
  protected readonly mailDomain = person.email.slice(person.email.indexOf('@'));

  protected readonly active = signal<SectionId>('home');
  protected readonly openId = signal<string | null>(null);
  protected readonly openIndex = computed(() => this.work.findIndex((w) => w.id === this.openId()));
  protected readonly openItem = computed(() => this.work[this.openIndex()] ?? null);

  constructor() {
    const destroyRef = inject(DestroyRef);

    afterNextRender(() => {
      this.sky = new Sky(
        this.back().nativeElement,
        this.front().nativeElement,
        Object.fromEntries(this.work.map((w) => [w.id, w.art])),
      );

      let queued = false;
      const onScroll = () => {
        if (queued) return;
        queued = true;
        requestAnimationFrame(() => {
          queued = false;
          this.track();
        });
      };
      addEventListener('scroll', onScroll, { passive: true });
      this.track();

      // A shared link like …/#project-kanakx opens that project.
      const fromLink = location.hash.match(/^#project-(.+)$/)?.[1];
      if (fromLink && this.work.some((w) => w.id === fromLink)) this.open(fromLink);

      destroyRef.onDestroy(() => {
        removeEventListener('scroll', onScroll);
        this.sky?.destroy();
        this.lockScroll(false);
      });
    });
  }

  protected open(id: string): void {
    this.openId.set(id);
    this.sky?.open(id);
    this.lockScroll(true);
    history.replaceState(null, '', `#project-${id}`);
    // Move focus into the panel once it has drawn, so keyboard and screen-reader users follow.
    requestAnimationFrame(() => this.doc.getElementById('project-title')?.focus({ preventScroll: true }));
  }

  protected close(): void {
    const id = this.openId();
    if (!id) return;
    this.openId.set(null);
    this.sky?.open(null);
    this.lockScroll(false);
    history.replaceState(null, '', location.pathname + location.search);
    this.doc.querySelector<HTMLElement>(`.const[data-id="${id}"]`)?.focus({ preventScroll: true });
  }

  protected step(by: number): void {
    const next = (this.openIndex() + by + this.work.length) % this.work.length;
    this.open(this.work[next].id);
  }

  protected hover(id: string | null): void {
    this.sky?.hover(id);
  }

  /** On phones the project opens as a sheet over the page, so the page behind stops scrolling. */
  private lockScroll(on: boolean): void {
    const phone = matchMedia('(max-width: 899px)').matches;
    this.doc.documentElement.classList.toggle('locked', on && phone);
  }

  /** Works out which section is in the middle of the screen, for the menu. */
  private track(): void {
    const line = innerHeight * 0.45;
    let found: SectionId = this.active();
    for (const s of this.sections) {
      const box = this.doc.getElementById(s.id)?.getBoundingClientRect();
      if (box && box.top <= line && box.bottom > line) {
        found = s.id;
        break;
      }
    }
    if (innerHeight + scrollY >= this.doc.documentElement.scrollHeight - 4) found = 'contact';
    this.active.set(found);
  }
}
