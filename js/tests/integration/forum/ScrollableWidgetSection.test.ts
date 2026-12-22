import { jest } from '@jest/globals';
import bootstrapForum from '@flarum/jest-config/src/bootstrap/forum';
import m from 'mithril';
import mq from 'mithril-query';
import app from 'flarum/forum/app';
import PageState from 'flarum/common/states/PageState';
import IndexPage from 'flarum/forum/components/IndexPage';
import Component from 'flarum/common/Component';
import WidgetManager from '../../../src/common/WidgetManager';
import TopWidgetSection from '../../../src/forum/components/TopWidgetSection';
import BottomWidgetSection from '../../../src/forum/components/BottomWidgetSection';
import enableExtensions from '../../enableExtensions';

const END = 'FofWidgets-WidgetSection--endScroll';

class Stub extends Component {
  view() {
    return m('.Stub');
  }
}

beforeAll(() => bootstrapForum());

describe.each([
  ['top', TopWidgetSection],
  ['bottom', BottomWidgetSection],
])('scrolling the %s section', (placement, Section: any) => {
  const SECTION = `.FofWidgets-${placement}WidgetSection`;

  beforeEach(() => {
    app.widgets = new WidgetManager().addPage(IndexPage);
    app.widgets.setConfig({});
    app.widgets.add({ key: 'news', placement, position: 0, component: Stub, isDisabled: false, isUnique: true } as any, 'acme-widgets');
    enableExtensions('acme-widgets');
    app.current = new PageState(IndexPage, { routeName: 'index' });
  });

  let div: any;
  let redraw: any;
  let section: any;

  beforeEach(() => {
    const probe = mq(Section);
    div = Object.getPrototypeOf(probe.first(SECTION));
    probe.onremove();
    redraw = jest.spyOn((global as any).m, 'redraw').mockImplementation(() => {});
  });

  afterEach(() => {
    section.onremove();
    delete div.offsetWidth;
    delete div.scrollWidth;
    delete div.scrollLeft;
    jest.restoreAllMocks();
  });

  /** The test DOM has no layout, so every div gets these widths. */
  const layOut = (offsetWidth: number, scrollWidth: number) => {
    Object.defineProperty(div, 'offsetWidth', { value: offsetWidth, configurable: true });
    Object.defineProperty(div, 'scrollWidth', { value: scrollWidth, configurable: true });
    Object.defineProperty(div, 'scrollLeft', { value: 0, configurable: true, writable: true });
  };

  const mount = (scrollWidth: number) => {
    layOut(100, scrollWidth);
    section = mq(Section);
  };

  const atEnd = () => section.first(SECTION).classList.contains(END);

  /** Scroll the strip to `left` and count how many times the section re-renders in response. */
  const scrollTo = (left: number) => {
    const view = jest.spyOn(Section.prototype, 'view');

    section.first(SECTION).scrollLeft = left;
    section.trigger(SECTION, 'scroll');

    const renders = view.mock.calls.length;
    view.mockRestore();

    return renders;
  };

  it('does not re-render while the strip stays short of its end', () => {
    mount(300);
    section.redraw();

    expect(scrollTo(50)).toBe(0);
    expect(scrollTo(120)).toBe(0);
    expect(atEnd()).toBe(false);
  });

  it('removes the edge fade once scrolled to the end, and restores it when scrolled back', () => {
    mount(300);

    scrollTo(200);
    expect(atEnd()).toBe(true);

    scrollTo(50);
    expect(atEnd()).toBe(false);
  });

  it('finds the end in a right-to-left layout, where scrollLeft is negative', () => {
    mount(300);
    section.redraw();

    scrollTo(-120);
    expect(atEnd()).toBe(false);

    scrollTo(-200);
    expect(atEnd()).toBe(true);
  });

  it('counts a fractional scroll position just short of the end as the end', () => {
    mount(300);

    scrollTo(199.4);
    expect(atEnd()).toBe(true);
  });

  it('has no edge fade when every widget fits', () => {
    mount(100);

    expect(redraw).not.toHaveBeenCalled();
    expect(atEnd()).toBe(true);
  });

  it('has the edge fade from the first render when there is more to scroll to', () => {
    mount(300);

    expect(redraw).toHaveBeenCalledTimes(1);
    section.redraw();
    expect(atEnd()).toBe(false);
  });

  it('measures again when the screen is resized', () => {
    mount(300);
    section.redraw();
    redraw.mockClear();

    layOut(400, 300);
    window.dispatchEvent(new Event('resize'));

    expect(redraw).toHaveBeenCalledTimes(1);
    section.redraw();
    expect(atEnd()).toBe(true);
  });

  it('stops listening for resizes once removed', () => {
    const listen = jest.spyOn(window, 'addEventListener');
    const unlisten = jest.spyOn(window, 'removeEventListener');

    mount(300);
    const [, listener] = listen.mock.calls.find(([type]) => type === 'resize')!;
    section.onremove();

    expect(unlisten).toHaveBeenCalledWith('resize', listener);
  });
});
