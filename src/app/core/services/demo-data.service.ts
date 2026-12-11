import { Injectable, inject } from '@angular/core';
import { ApplicationRepository } from '../repositories/application.repository.ts';
import { InterviewRepository } from '../repositories/interview.repository.ts';

/** Clearly labeled demo seed; removable via deleteDemo(). */
@Injectable({ providedIn: 'root' })
export class DemoDataService {
  private readonly applications = inject(ApplicationRepository);
  private readonly interviews = inject(InterviewRepository);

  async seed(): Promise<void> {
    const a1 = await this.applications.create({
      company: 'Demo · Norte Labs',
      position: 'Diseñador/a de producto',
      location: 'Buenos Aires',
      workMode: 'hybrid',
      salary: 2500000,
      currency: 'ARS',
      jobUrl: 'https://example.com/jobs/demo-1',
      status: 'applied',
      appliedAt: new Date().toISOString(),
      notes: 'Dato de demostración — se puede eliminar.',
      isDemo: true,
    });
    const a2 = await this.applications.create({
      company: 'Demo · Río Soft',
      position: 'Frontend Angular',
      location: 'Remoto LATAM',
      workMode: 'remote',
      status: 'interview',
      appliedAt: new Date(Date.now() - 7 * 86400000).toISOString(),
      notes: 'Dato de demostración — se puede eliminar.',
      isDemo: true,
    });
    await this.interviews.create({
      applicationId: a2.id,
      scheduledAt: new Date(Date.now() + 2 * 86400000).toISOString(),
      interviewType: 'rrhh',
      modality: 'remote',
      meetingUrl: 'https://example.com/meet/demo',
      notes: 'Entrevista demo',
      reminderMinutes: 60,
    });
    await this.applications.create({
      company: 'Demo · Cordillera',
      position: 'QA Automation',
      workMode: 'onsite',
      location: 'Córdoba',
      status: 'saved',
      notes: 'Dato de demostración — se puede eliminar.',
      isDemo: true,
    });
    void a1;
  }

  async removeAll(): Promise<number> {
    return this.applications.deleteDemo();
  }
}
