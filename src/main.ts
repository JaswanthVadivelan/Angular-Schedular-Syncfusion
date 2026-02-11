import { bootstrapApplication } from '@angular/platform-browser';
import { appConfig } from './app/app.config';
import { App } from './app/app';
import { registerLicense } from '@syncfusion/ej2-base';

registerLicense('Ngo9BigBOggjHTQxAR8/V1JGaF1cXmhLYVJxWmFZfVhgdVRMY19bRnNPIiBoS35RcEVhWH9cc3dWRGVdVkF0VEFf');

bootstrapApplication(App, appConfig)
  .catch((err) => console.error(err));
