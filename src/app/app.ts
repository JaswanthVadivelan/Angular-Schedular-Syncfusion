import { Component, OnInit } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import {
  Agenda,
  Day,
  Month,
  Schedule,
  ScheduleModule,
  TimelineViews,
  Week,
  WorkWeek
} from '@syncfusion/ej2-angular-schedule';

Schedule.Inject(Day, Week, WorkWeek, Month, Agenda, TimelineViews);

interface Operation {
  id: number;
  operation_type: string;
  machine_name: string;
  machine_group: string;
  scheduled_start_time: string;
  scheduled_end_time: string;
}

interface Task {
  operations: Operation[];
}

interface ApprovedPlan {
  tasks: Task[];
}

interface MachineGroup {
  text: string;
  id: number;
}

interface Machine {
  text: string;
  id: number;
  groupId: number;
  color: string;
}

interface SchedulerEvent {
  Id: number;
  Subject: string;
  StartTime: Date;
  EndTime: Date;
  MachineGroupId: number;
  MachineId: number;
}

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [ScheduleModule],
  templateUrl: './app.html'
})
export class App implements OnInit {
  constructor(private readonly http: HttpClient) {}

  public machineGroups: MachineGroup[] = [];
  public machines: Machine[] = [];
  public schedulerEvents: SchedulerEvent[] = [];
  public selectedDate: Date = new Date();
  public allowMultiple = true;

  public readonly group = {
    byGroupID: true,
    resources: ['MachineGroups', 'Machines']
  };

  public eventSettings: object = {
    dataSource: [],
    resourceColorField: 'MachineId',
    fields: {
      id: 'Id',
      subject: { name: 'Subject' },
      startTime: { name: 'StartTime' },
      endTime: { name: 'EndTime' }
    }
  };

  ngOnInit(): void {
    this.http.get<ApprovedPlan>('assets/approved-plan.json').subscribe({
      next: (plan) => {
        const allOperations = plan.tasks.flatMap((task) => task.operations ?? []);

        if (!allOperations.length) {
          return;
        }

        const machineGroupsMap = new Map<string, number>();
        const machinesMap = new Map<string, number>();

        let groupIdCounter = 1;
        let machineIdCounter = 1;

        for (const operation of allOperations) {
          if (!machineGroupsMap.has(operation.machine_group)) {
            machineGroupsMap.set(operation.machine_group, groupIdCounter++);
          }

          if (!machinesMap.has(operation.machine_name)) {
            machinesMap.set(operation.machine_name, machineIdCounter++);
          }
        }

        this.machineGroups = Array.from(machineGroupsMap, ([groupName, id]) => ({
          text: groupName,
          id
        }));

        const colorPalette = [
          '#0d6efd',
          '#198754',
          '#fd7e14',
          '#dc3545',
          '#6f42c1',
          '#20c997',
          '#0dcaf0',
          '#6610f2'
        ];

        this.machines = Array.from(machinesMap, ([machineName, id], index) => {
          const groupName = allOperations.find(
            (operation) => operation.machine_name === machineName
          )?.machine_group;

          return {
            text: machineName,
            id,
            groupId: Number(machineGroupsMap.get(groupName ?? '')),
            color: colorPalette[index % colorPalette.length]
          };
        });

        this.schedulerEvents = allOperations
          .map((operation) => {
            const machineId = machinesMap.get(operation.machine_name);
            const machineGroupId = machineGroupsMap.get(operation.machine_group);
            if (machineId === undefined || machineGroupId === undefined) {
              return null;
            }

            return {
              Id: Number(operation.id),
              Subject: `${operation.operation_type} - ${operation.machine_name}`,
              StartTime: new Date(operation.scheduled_start_time),
              EndTime: new Date(operation.scheduled_end_time),
              MachineGroupId: machineGroupId,
              MachineId: machineId
            };
          })
          .filter((event): event is SchedulerEvent => event !== null);

        const firstEvent = this.schedulerEvents.reduce<SchedulerEvent | null>(
          (earliest, current) =>
            earliest === null || current.StartTime < earliest.StartTime ? current : earliest,
          null
        );

        if (firstEvent) {
          this.selectedDate = firstEvent.StartTime;
        }

        this.eventSettings = {
          ...this.eventSettings,
          dataSource: this.schedulerEvents
        };
      },
      error: (error: unknown) => {
        console.error('Failed to load scheduler plan data.', error);
      }
    });
  }
}
