import ScrollableWidgetSection from './ScrollableWidgetSection';

export default class TopWidgetSection extends ScrollableWidgetSection {
  protected placement(): 'top' | 'bottom' {
    return 'top';
  }
}
