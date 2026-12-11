import { Component } from '@angular/core';
import {
  lucideBriefcase,
  lucideCalendarDays,
  lucideChartColumn,
  lucideHouse,
} from '@ng-icons/lucide';
import { NativeHeader, NativeTab, NativeTabsOutlet } from '@ng-native/router';

/**
 * Bottom tabs: Inicio | Postulaciones | Agenda | Estadísticas.
 * Icons are SVG markup rendered via withSvgIcons(SvgImages) for Android + iOS.
 */
@Component({
  selector: 'app-tabs-page',
  imports: [NativeHeader, NativeTab, NativeTabsOutlet],
  template: `
    <native-header [hidden]="true" />
    <native-tabs-outlet>
      <native-tab path="" title="Inicio" [icon]="homeIcon" />
      <native-tab path="postulaciones" title="Postulaciones" [icon]="applicationsIcon" />
      <native-tab path="agenda" title="Agenda" [icon]="agendaIcon" />
      <native-tab path="estadisticas" title="Estadísticas" [icon]="statsIcon" />
    </native-tabs-outlet>
  `,
  host: { style: 'flex: 1' },
})
export class TabsPage {
  protected readonly homeIcon = { svg: lucideHouse };
  protected readonly applicationsIcon = { svg: lucideBriefcase };
  protected readonly agendaIcon = { svg: lucideCalendarDays };
  protected readonly statsIcon = { svg: lucideChartColumn };
}
