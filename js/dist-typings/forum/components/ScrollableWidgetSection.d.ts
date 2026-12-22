import * as Mithril from 'mithril';
import Component, { type ComponentAttrs } from 'flarum/common/Component';
import Stream from 'flarum/common/utils/Stream';
export default abstract class ScrollableWidgetSection<Attrs extends ComponentAttrs = ComponentAttrs> extends Component<Attrs> {
    scrollEnd: Stream<boolean>;
    protected strip: HTMLElement | null;
    protected onresize: () => void;
    protected abstract placement(): 'top' | 'bottom';
    oninit(vnode: Mithril.Vnode<Attrs, this>): void;
    oncreate(vnode: Mithril.VnodeDOM<Attrs, this>): void;
    onupdate(vnode: Mithril.VnodeDOM<Attrs, this>): void;
    onremove(vnode: Mithril.VnodeDOM<Attrs, this>): void;
    view(): Mithril.Children;
    protected className(): Record<string, boolean>;
    protected onstripcreate(vnode: Mithril.VnodeDOM): void;
    protected onstripremove(): void;
    protected onscroll(e: Event & {
        redraw?: boolean;
    }): void;
    /** Without a scroll event, widgets can still load or change size, and the screen can rotate. */
    protected measure(): void;
    /** @return Whether the state changed. */
    protected updateScrollEnd(strip: HTMLElement): boolean;
}
