import { Component } from '@angular/core';
import { NativeStackOutlet } from '@ng-native/router';

@Component({
  selector: 'app-applications-shell',
  imports: [NativeStackOutlet],
  template: `<native-stack-outlet />`,
  host: { style: 'flex: 1' },
})
export class ApplicationsShellPage {}
