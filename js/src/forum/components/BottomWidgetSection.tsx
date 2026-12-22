import ScrollableWidgetSection from './ScrollableWidgetSection';

export default class BottomWidgetSection extends ScrollableWidgetSection {
  protected placement(): 'top' | 'bottom' {
    return 'bottom';
  }
}
