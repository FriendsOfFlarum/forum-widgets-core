import app from 'flarum/forum/app';
import * as Mithril from 'mithril';
import Component, { type ComponentAttrs } from 'flarum/common/Component';
import Stream from 'flarum/common/utils/Stream';
import classList from 'flarum/common/utils/classList';

import sortWidgets from '../../common/utils/sortWidgets';

export default abstract class ScrollableWidgetSection<Attrs extends ComponentAttrs = ComponentAttrs> extends Component<Attrs> {
  scrollEnd!: Stream<boolean>;

  protected strip: HTMLElement | null = null;
  protected onresize!: () => void;

  protected abstract placement(): 'top' | 'bottom';

  oninit(vnode: Mithril.Vnode<Attrs, this>): void {
    super.oninit(vnode);

    this.scrollEnd = Stream(true);
    this.onresize = this.measure.bind(this);
  }

  oncreate(vnode: Mithril.VnodeDOM<Attrs, this>): void {
    super.oncreate(vnode);

    window.addEventListener('resize', this.onresize);
  }

  onupdate(vnode: Mithril.VnodeDOM<Attrs, this>): void {
    super.onupdate(vnode);

    this.measure();
  }

  onremove(vnode: Mithril.VnodeDOM<Attrs, this>): void {
    super.onremove(vnode);

    window.removeEventListener('resize', this.onresize);
  }

  view(): Mithril.Children {
    if (!app.widgets.onWidgetPage()) return null;
    if (!app.widgets.get(this.placement()).length) return null;

    return (
      <div className="container">
        <div
          className={classList(this.className())}
          onscroll={this.onscroll.bind(this)}
          oncreate={this.onstripcreate.bind(this)}
          onremove={this.onstripremove.bind(this)}
        >
          {sortWidgets(app.widgets.get(this.placement())).map((widget) => widget.component.component({ state: widget.state }))}
        </div>
      </div>
    );
  }

  protected className(): Record<string, boolean> {
    return {
      [`FofWidgets-${this.placement()}WidgetSection FofWidgets-WidgetSection`]: true,
      'FofWidgets-WidgetSection--endScroll': this.scrollEnd(),
    };
  }

  protected onstripcreate(vnode: Mithril.VnodeDOM): void {
    this.strip = vnode.dom as HTMLElement;
    this.measure();
  }

  protected onstripremove(): void {
    this.strip = null;
  }

  protected onscroll(e: Event & { redraw?: boolean }): void {
    // Scroll fires continuously; only redraw when the edge fade has to change.
    if (!this.updateScrollEnd(e.target as HTMLElement)) e.redraw = false;
  }

  /** Without a scroll event, widgets can still load or change size, and the screen can rotate. */
  protected measure(): void {
    if (this.strip && this.updateScrollEnd(this.strip)) m.redraw();
  }

  /** @return Whether the state changed. */
  protected updateScrollEnd(strip: HTMLElement): boolean {
    // scrollLeft is negative in right-to-left layouts, and can be fractional while the widths are rounded.
    const scrollEnd = strip.scrollWidth - strip.offsetWidth - Math.abs(strip.scrollLeft) <= 1;

    if (scrollEnd === this.scrollEnd()) return false;

    this.scrollEnd(scrollEnd);

    return true;
  }
}
