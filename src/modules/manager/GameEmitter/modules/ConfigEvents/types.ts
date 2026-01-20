export enum ConfigEventsList {
  CHANGE_FLOOR_COUNT = "CHANGE_FLOOR_COUNT",
  CHANGE_LIFT_CAPACITY = "CHANGE_LIFT_CAPACITY",
}

export interface IChangeFloorCount {
  event: ConfigEventsList.CHANGE_FLOOR_COUNT;
  callback: (count: number) => void;
}

export interface IChangeLiftCapacity {
  event: ConfigEventsList.CHANGE_LIFT_CAPACITY;
  callback: (capacity: number) => void;
}

export type ConfigEventData = IChangeFloorCount | IChangeLiftCapacity;
