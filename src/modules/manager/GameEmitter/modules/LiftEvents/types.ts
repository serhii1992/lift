export enum LiftEventsList {
  CALL_LIFT = "CALL_LIFT",
  LIFT_ARRIVED = "LIFT_ARRIVED",
  PERSON_ENTERED = "PERSON_ENTERED",
  PERSON_EXITED = "PERSON_EXITED",
}

export interface ICallLift {
  event: LiftEventsList.CALL_LIFT;
  callback: (floor: number) => void;
}

export interface ILiftArrived {
  event: LiftEventsList.LIFT_ARRIVED;
  callback: (floor: number) => void;
}

export interface IPersonEntered {
  event: LiftEventsList.PERSON_ENTERED;
  callback: (personId: number) => void;
}

export interface IPersonExited {
  event: LiftEventsList.PERSON_EXITED;
  callback: (personId: number) => void;
}

export type LiftEventData = ICallLift | ILiftArrived | IPersonEntered | IPersonExited;
