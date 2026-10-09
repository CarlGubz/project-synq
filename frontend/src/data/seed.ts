import type { Album, Group, Interval, Occasion, Person, PersonId, Plan, Venue, FilterKey, VenueKind } from '@/types';
import { samplePhoto } from '@/lib/samplePhoto';

export const ME_COLOR = '#6B4C9A';
export const ME_INITIAL = 'D';

export const people: Record<PersonId, Person> = {
  natalie: { name: 'Natalie', init: 'N', color: '#B2466C' },
  hasley: { name: 'Hasley', init: 'H', color: '#2F6B47' },
  damon: { name: 'Damon', init: 'D', color: '#2A5590' },
  mum: { name: 'Mum', init: 'M', color: '#8A5A12' },
  lola: { name: 'Lola Nena', init: 'L', color: '#7A4E8C' },
  tito: { name: 'Tito Ramon', init: 'R', color: '#2F6470' },
  tita: { name: 'Tita Carla', init: 'C', color: '#A04B2A' },
  migs: { name: 'Migs', init: 'G', color: '#4F6A26' },
};

export const initialGroups: Group[] = [
  { id: 'g1', name: 'Dad’s side', members: ['lola', 'tito'] },
  { id: 'g2', name: 'Mum’s side', members: ['mum', 'tita', 'migs'] },
  { id: 'g3', name: 'Best friends', members: ['natalie', 'hasley'] },
];

export const initialAlbums: Album[] = [
  {
    id: 'alLive',
    groupId: 'g3',
    title: 'Beach, Scarborough',
    date: 'Today',
    keep: false,
    daysLeft: 30,
    photos: [
      { src: samplePhoto('#D6E4F2', '#2A5590', 'sun'), by: 'Natalie' },
      { src: samplePhoto('#F6E3CF', '#B8621B', 'people'), by: 'You' },
    ],
  },
  {
    id: 'al1',
    groupId: 'g2',
    title: 'Sunday at Lakeside Reserve',
    date: '13 Sep',
    keep: true,
    photos: [
      { src: samplePhoto('#CFE3D4', '#2F6B47', 'tree'), by: 'Tita Carla' },
      { src: samplePhoto('#F4DCC2', '#B8621B', 'sun'), by: 'Mum' },
      { src: samplePhoto('#E2D6EC', '#5B3A6B', 'people'), by: 'You' },
      { src: samplePhoto('#D6E4F2', '#2A5590', 'sun'), by: 'Migs' },
    ],
  },
  {
    id: 'al2',
    groupId: 'g3',
    title: 'Brunch at Sunny Side',
    date: '20 Sep',
    keep: false,
    daysLeft: 23,
    photos: [
      { src: samplePhoto('#F6E3CF', '#8A5A12', 'cup'), by: 'Natalie' },
      { src: samplePhoto('#E8D3DD', '#B2466C', 'people'), by: 'Hasley' },
      { src: samplePhoto('#DCEDE2', '#2F6B47', 'cup'), by: 'You' },
    ],
  },
];

export const initialPlans: Plan[] = [
  {
    id: 'pl1',
    date: 9,
    start: 16,
    end: 18,
    activity: 'Beach',
    place: 'Scarborough Beach',
    time: 'Today, 4 PM',
    groupId: 'g3',
    phase: 'live',
    albumId: 'alLive',
    joins: { natalie: 'Join', hasley: 'Join' },
    comments: [
      { by: 'natalie', text: 'Bringing the picnic rug and snacks', t: '2:10 PM' },
      { by: 'hasley', text: 'Running 10 mins late, sorry!', t: '3:52 PM' },
      { by: 'natalie', text: 'We’re near the playground, north end', t: '4:05 PM' },
    ],
  },
];

export const venues: Venue[] = [
  { id: 'c1', name: 'Slow Pour Coffee', kind: 'Coffee', cuisine: 'Coffee bar', mins: 6, rating: 4.8, price: '$', deal: '2-for-1 before 11 AM', tags: ['outdoor', 'pram', 'dog'], color: '#8A5A12' },
  { id: 'c2', name: 'Little Sprouts Café', kind: 'Coffee', cuisine: 'Family café', mins: 9, rating: 4.6, price: '$$', deal: 'Free babyccino with any coffee', tags: ['playground', 'pram', 'kids', 'outdoor'], color: '#2F6B47' },
  { id: 'c3', name: 'Morning Tide', kind: 'Coffee', cuisine: 'Café', mins: 11, rating: 4.5, price: '$$', deal: null, tags: ['indoor', 'quiet'], color: '#6B4C9A' },
  { id: 'c4', name: 'The Reading Room', kind: 'Coffee', cuisine: 'Book café', mins: 14, rating: 4.7, price: '$', deal: null, tags: ['indoor', 'quiet', 'pram'], color: '#2A5590' },
  { id: 'b1', name: 'Sunny Side Kitchen', kind: 'Brunch', cuisine: 'Brunch', mins: 10, rating: 4.6, price: '$$', deal: '10% off weekday brunch', tags: ['playground', 'pram', 'outdoor', 'kids'], color: '#B8621B' },
  { id: 'b2', name: 'Harvest Table', kind: 'Brunch', cuisine: 'Brunch', mins: 16, rating: 4.4, price: '$$', deal: null, tags: ['dog', 'outdoor'], color: '#4F6A26' },
  { id: 'd1', name: 'Nonna’s Table', kind: 'Dinner', cuisine: 'Italian', mins: 12, rating: 4.7, price: '$$', deal: '15% off for groups of 4+', tags: ['indoor', 'kids'], color: '#C9563C' },
  { id: 'd2', name: 'Lemongrass Lane', kind: 'Dinner', cuisine: 'Vietnamese', mins: 9, rating: 4.6, price: '$$', deal: 'Free entrée share plate', tags: ['indoor'], color: '#3F8A5C' },
  { id: 'd3', name: 'Harbour Grill', kind: 'Dinner', cuisine: 'Steak and seafood', mins: 18, rating: 4.5, price: '$$$', deal: null, tags: ['quiet', 'indoor', 'outdoor'], color: '#2A5590' },
  { id: 'k1', name: 'The Low Light', kind: 'Drinks', cuisine: 'Cocktail bar', mins: 10, rating: 4.5, price: '$$', deal: 'Happy hour till 7 PM', tags: ['indoor', 'quiet'], color: '#5B3A6B' },
  { id: 'k2', name: 'Garden Brewhouse', kind: 'Drinks', cuisine: 'Beer garden', mins: 13, rating: 4.4, price: '$$', deal: null, tags: ['dog', 'outdoor', 'playground', 'kids'], color: '#8A5A12' },
  { id: 'p1', name: 'Lakeside Reserve', kind: 'Park', cuisine: 'Park with BBQs', mins: 7, rating: 4.7, price: 'Free', deal: null, tags: ['playground', 'pram', 'dog', 'outdoor', 'kids'], color: '#2F6B47' },
  { id: 'p2', name: 'Banksia Park', kind: 'Park', cuisine: 'Nature playground', mins: 5, rating: 4.5, price: 'Free', deal: null, tags: ['playground', 'pram', 'outdoor', 'kids'], color: '#4F6A26' },
  { id: 'p3', name: 'Coastal Dog Beach', kind: 'Park', cuisine: 'Off-leash beach', mins: 15, rating: 4.6, price: 'Free', deal: null, tags: ['dog', 'outdoor'], color: '#2A5590' },
  { id: 'a1', name: 'Putt & Pints', kind: 'Activity', cuisine: 'Mini golf', mins: 8, rating: 4.6, price: '$$', deal: '$5 off a group round', tags: ['kids', 'outdoor'], color: '#2F6B47' },
  { id: 'a2', name: 'Glow Bowl', kind: 'Activity', cuisine: 'Bowling', mins: 15, rating: 4.3, price: '$$', deal: null, tags: ['indoor', 'kids'], color: '#B2466C' },
  { id: 'a3', name: 'Jungle Gym Play Centre', kind: 'Activity', cuisine: 'Indoor play centre', mins: 11, rating: 4.4, price: '$', deal: 'Siblings free on weekdays', tags: ['indoor', 'playground', 'kids', 'pram'], color: '#B8621B' },
];

export const occasions: Occasion[] = [
  { id: 'any', label: 'Just catching up', f: [] },
  { id: 'kids', label: 'Mums and kids', f: ['playground'] },
  { id: 'date', label: 'Date night', f: ['quiet'] },
  { id: 'dog', label: 'With the dog', f: ['dog'] },
  { id: 'rain', label: 'Rainy day', f: ['indoor'] },
  { id: 'cheap', label: 'Free or cheap', f: ['cheap'] },
];

export const activities = ['Coffee', 'Brunch', 'Park', 'Dinner', 'Drinks', 'Activity', 'Surprise me'] as const;
export type Vibe = (typeof activities)[number];

export const filterLabels: Record<FilterKey, string> = {
  playground: 'Playground',
  pram: 'Pram friendly',
  kids: 'Kid friendly',
  dog: 'Dog friendly',
  outdoor: 'Outdoors',
  indoor: 'Indoors',
  quiet: 'Quiet',
  cheap: 'Free or $',
};

export const kindIcon: Record<VenueKind, string> = {
  Coffee: '<path d="M4 8h13v5a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5z"/><path d="M17 9h1.5a2.5 2.5 0 0 1 0 5H17M8 2v3M12 2v3"/>',
  Brunch: '<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="3"/>',
  Dinner: '<path d="M7 3v8M5 3v4a2 2 0 0 0 4 0V3M7 11v10M17 3c-2 0-3 2-3 5s1 4 3 4v9"/>',
  Drinks: '<path d="M5 4h14l-7 8zM12 12v8M8 20h8"/>',
  Park: '<path d="M12 3l5 8h-3l4 6H6l4-6H7z"/><path d="M12 17v4"/>',
  Activity: '<circle cx="12" cy="12" r="8"/><path d="M12 4v16M4 12h16"/>',
};

export const quickActs = ['Beach', 'Park', 'Coffee', 'Walk', 'Come over', 'Playground', 'BBQ'];
export const quickTimes = ['Now', 'In 1 hour', 'This arvo, 3 PM', 'Tomorrow, 10 AM'];

/** Quick-plan time label -> [day of month, start hour] */
export const quickTimeMap: Record<string, [number, number]> = {
  Now: [9, 19.75],
  'In 1 hour': [9, 20],
  'This arvo, 3 PM': [9, 15],
  'Tomorrow, 10 AM': [10, 10],
};

type Avail = Record<string, Interval[][]>;
export const avail: Avail = {
  me: [[[17, 20]], [[17, 20]], [[17, 20]], [[17, 20]], [[15, 20]], [[9, 20]], [[8, 20]]],
  natalie: [[[9, 12], [18, 20]], [[18, 20]], [[9, 12], [18, 20]], [[18, 20]], [[13, 19]], [[10, 18]], [[8, 13], [15, 20]]],
  hasley: [[[19, 20]], [[17, 20]], [[19, 20]], [[17, 20]], [[14, 20]], [[12, 20]], [[9, 17]]],
  damon: [[], [], [], [[16, 20]], [[8, 20]], [[8, 20]], [[8, 20]]],
  mum: [[[9, 15]], [[9, 15]], [[9, 15]], [[9, 15]], [[9, 15]], [[8, 20]], [[8, 20]]],
};

export const myBlocks: [string, number, number][][] = [
  [['Work', 8, 17]],
  [['Work', 8, 17]],
  [['Work', 8, 17]],
  [['Work', 8, 17]],
  [['Work', 8, 15]],
  [['Gym, protected', 8, 9]],
  [],
];

export const calendarPeople: PersonId[] = ['natalie', 'hasley', 'damon', 'mum'];

export const initialPositions: Record<string, [number, number]> = {
  me: [50, 56],
  natalie: [70, 38],
  hasley: [24, 30],
  damon: [80, 78],
};

export const initialSharingWith: Record<PersonId, boolean> = {
  natalie: true, hasley: true, damon: true, mum: false, lola: false, tito: false, tita: false, migs: false,
};

export const initialPrecise: Record<PersonId, boolean> = {
  natalie: false, hasley: false, damon: true, mum: false,
};
