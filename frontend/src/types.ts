export type PersonId = string;

export interface Person {
  name: string;
  init: string;
  color: string;
}

export interface Group {
  id: string;
  name: string;
  members: PersonId[];
}

export interface Photo {
  src: string;
  by: string;
}

export interface Album {
  id: string;
  groupId: string;
  title: string;
  date: string;
  keep: boolean;
  daysLeft?: number;
  photos: Photo[];
}

export type VenueKind = 'Coffee' | 'Brunch' | 'Dinner' | 'Drinks' | 'Park' | 'Activity';
export type VenueTag = 'outdoor' | 'indoor' | 'pram' | 'dog' | 'playground' | 'kids' | 'quiet';
export type FilterKey = VenueTag | 'cheap';

export interface Venue {
  id: string;
  name: string;
  kind: VenueKind;
  cuisine: string;
  mins: number;
  rating: number;
  price: string;
  deal: string | null;
  tags: VenueTag[];
  color: string;
}

export interface Occasion {
  id: string;
  label: string;
  f: FilterKey[];
}

export type SortKey = 'rating' | 'deals' | 'near';
export type PlanPhase = 'before' | 'live' | 'memory';
export type JoinStatus = 'Join' | 'Maybe';

export interface PlanComment {
  by: PersonId | 'me';
  text: string;
  t: string;
}

export interface Plan {
  id: string;
  date: number;
  start: number;
  end: number;
  activity: string;
  place: string;
  time: string;
  groupId: string;
  phase: PlanPhase;
  albumId: string;
  joins: Record<PersonId, JoinStatus>;
  comments: PlanComment[];
}

export type Interval = [number, number];
export type ShareMode = 'off' | 'plans' | 'always';
export type CalMode = 'day' | 'month';

/** Plan flow steps: 1 = setup, 2 = pick venues, 3 = voting, 5 = confirmed, 7 = quick composer */
export type PlanStep = 1 | 2 | 3 | 5 | 7;

/** Circle sub-views: 'groups' | 'friends' | 'newGroup' | 'addFriend' | `g:${id}` | `album:${id}` */
export type CircleView = string;
