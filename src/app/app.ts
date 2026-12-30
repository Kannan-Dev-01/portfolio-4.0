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
import { ParticleField } from './particle-field';

@Component({
  selector: 'app-root',
  templateUrl: './app.html',
  styleUrl: './app.scss',
})
export class App {
  private readonly doc = inject(DOCUMENT);
  private readonly sky = viewChild.required<ElementRef<HTMLCanvasElement>>('sky');
  private field?: ParticleField;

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
  protected readonly picked = signal(0);
  protected readonly current = computed(() => this.work[this.picked()]);

  constructor() {
    const destroyRef = inject(DestroyRef);

    afterNextRender(() => {
      this.field = new ParticleField(this.sky().nativeElement);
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
      addEventListener('resize', onScroll);
      this.track();

      destroyRef.onDestroy(() => {
        removeEventListener('scroll', onScroll);
        removeEventListener('resize', onScroll);
        this.field?.destroy();
      });
    });
  }

  protected pick(index: number): void {
    this.picked.set(index);
    this.paint();
    // On phones the tabs scroll sideways: keep the chosen one in view.
    this.doc
      .getElementById(`tab-${this.work[index].id}`)
      ?.scrollIntoView({ block: 'nearest', inline: 'nearest', behavior: 'smooth' });
  }

  /** Arrow keys move between project tabs, as in any tab list. */
  protected onTabKey(event: KeyboardEvent, index: number): void {
    const step = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[event.key];
    let next: number | undefined;
    if (step) next = (index + step + this.work.length) % this.work.length;
    if (event.key === 'Home') next = 0;
    if (event.key === 'End') next = this.work.length - 1;
    if (next === undefined) return;
    event.preventDefault();
    this.pick(next);
    this.doc.getElementById(`tab-${this.work[next].id}`)?.focus();
  }

  /** Works out which section is in the middle of the screen. */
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
    const atEnd = innerHeight + scrollY >= this.doc.documentElement.scrollHeight - 4;
    if (atEnd) found = 'contact';
    this.active.set(found);
    this.paint();
  }

  /** Sends the particles to the picture of the active section. */
  private paint(): void {
    const id = this.active();
    if (!this.field) return;
    const art = id === 'work' ? this.current().art : this.sections.find((s) => s.id === id)!.art;
    this.field.show(art, `#${id} .art`);
  }
}
