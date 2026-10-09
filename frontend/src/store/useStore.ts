import { create } from 'zustand';
import type {
  Album, CalMode, CircleView, FilterKey, Group, PersonId, Plan, PlanPhase, PlanStep, ShareMode, SortKey, Venue,
} from '@/types';
import {
  calendarPeople, initialAlbums, initialGroups, initialPlans, initialPositions, initialPrecise,
  initialSharingWith, occasions, people, quickTimeMap, venues,
} from '@/data/seed';
import type { Vibe } from '@/data/seed';
import { TODAY } from '@/lib/time';

interface Confirmed {
  venue: Venue;
  planId: string;
}

interface State {
  // data (will come from the FastAPI backend later)
  groups: Group[];
  albums: Album[];
  plans: Plan[];
  pendingInvites: string[];

  // toast
  toastMsg: string;
  toastId: number;

  // plan flow
  planStep: PlanStep;
  planGroup: string;
  vibe: Vibe;
  occasion: string;
  filters: FilterKey[];
  sort: SortKey;
  picks: string[];
  votes: Record<string, number>;
  confirmed: Confirmed | null;

  // quick composer
  qa: string;
  qt: string;
  qplace: string;
  qDate: number | null;
  qStart: number | null;

  // map
  share: ShareMode;
  paused: boolean;
  sharingWith: Record<PersonId, boolean>;
  precise: Record<PersonId, boolean>;
  nearby: boolean;
  pingShown: boolean;
  pos: Record<string, [number, number]>;

  // calendar
  calMode: CalMode;
  calDate: number;
  calSel: Record<PersonId, boolean>;

  // circle
  cview: CircleView;
  draftName: string;
  draftMembers: PersonId[];
}

interface Actions {
  toast: (msg: string) => void;

  setPlanStep: (s: PlanStep) => void;
  setPlanGroup: (id: string) => void;
  setVibe: (v: Vibe) => void;
  setOccasion: (id: string) => void;
  setSort: (s: SortKey) => void;
  toggleFilter: (f: FilterKey) => void;
  togglePick: (id: string) => void;
  sendVote: () => void;
  confirmVenue: (venueId: string) => void;
  resetPlanFlow: () => void;
  startPlanFlow: () => void;
  startQuick: (activity: string) => void;
  startDealPlan: (venueId: string) => void;

  setQa: (a: string) => void;
  setQt: (t: string) => void;
  setQplace: (p: string) => void;
  sendQuick: () => string;
  planAgain: (planId: string) => void;
  planFromCalendar: (day: number, startHour: number) => void;

  setPhase: (planId: string, phase: PlanPhase) => void;
  addComment: (planId: string, text: string) => void;
  addPhotos: (albumId: string, files: File[]) => void;
  toggleKeep: (albumId: string) => void;

  setShare: (m: ShareMode) => void;
  toggleSharingWith: (k: PersonId) => void;
  toggleShareGroup: (groupId: string) => void;
  togglePrecise: (k: PersonId) => void;
  toggleNearby: () => void;
  togglePause: () => void;
  markPingShown: () => void;
  movePeople: () => void;

  setCalMode: (m: CalMode) => void;
  setCalDate: (d: number) => void;
  toggleCalPerson: (k: PersonId) => void;

  setCview: (v: CircleView) => void;
  setDraftName: (n: string) => void;
  toggleDraftMember: (k: PersonId) => void;
  saveGroup: () => void;
  sendInvite: (name: string) => void;
  removeMember: (groupId: string, k: PersonId) => void;
}

const nameOf = (k: PersonId) => people[k]?.name ?? k;

export const useStore = create<State & Actions>((set, get) => {
  const updatePlan = (id: string, fn: (p: Plan) => Plan) =>
    set((s) => ({ plans: s.plans.map((p) => (p.id === id ? fn(p) : p)) }));

  const simulateVotes = () => {
    const order = [...get().picks];
    setTimeout(() => {
      if (get().planStep !== 3) return;
      set((s) => ({ votes: { ...s.votes, [order[0]]: (s.votes[order[0]] || 0) + 1 } }));
      get().toast('Natalie voted');
    }, 1800);
    setTimeout(() => {
      if (get().planStep !== 3) return;
      const t = order[order.length > 1 ? 1 : 0];
      set((s) => ({ votes: { ...s.votes, [t]: (s.votes[t] || 0) + 1 } }));
      get().toast('Hasley voted');
    }, 3800);
  };

  return {
    groups: initialGroups,
    albums: initialAlbums,
    plans: initialPlans,
    pendingInvites: [],

    toastMsg: '',
    toastId: 0,

    planStep: 1,
    planGroup: 'g3',
    vibe: 'Coffee',
    occasion: 'any',
    filters: [],
    sort: 'rating',
    picks: [],
    votes: {},
    confirmed: null,

    qa: 'Beach',
    qt: 'This arvo, 3 PM',
    qplace: '',
    qDate: null,
    qStart: null,

    share: 'plans',
    paused: false,
    sharingWith: initialSharingWith,
    precise: initialPrecise,
    nearby: true,
    pingShown: false,
    pos: initialPositions,

    calMode: 'day',
    calDate: TODAY,
    calSel: { natalie: true, hasley: true, damon: false, mum: false },

    cview: 'groups',
    draftName: '',
    draftMembers: [],

    toast: (msg) => set((s) => ({ toastMsg: msg, toastId: s.toastId + 1 })),

    // ---------- plan flow ----------
    setPlanStep: (planStep) => set({ planStep }),
    setPlanGroup: (planGroup) => set({ planGroup }),
    setVibe: (vibe) => set((s) => (s.vibe === vibe ? {} : { vibe, picks: [] })),
    setOccasion: (id) =>
      set((s) => {
        const occ = occasions.find((o) => o.id === id);
        const vibe: Vibe = id === 'kids' && (s.vibe === 'Drinks' || s.vibe === 'Dinner') ? 'Park' : s.vibe;
        return { occasion: id, filters: occ ? [...occ.f] : [], vibe };
      }),
    setSort: (sort) => set({ sort }),
    toggleFilter: (f) =>
      set((s) => ({ filters: s.filters.includes(f) ? s.filters.filter((x) => x !== f) : [...s.filters, f] })),
    togglePick: (id) => {
      const { picks } = get();
      if (picks.includes(id)) set({ picks: picks.filter((p) => p !== id) });
      else if (picks.length < 3) set({ picks: [...picks, id] });
      else get().toast('Pick up to 3 places');
    },
    sendVote: () => {
      const { picks, planGroup, groups } = get();
      if (!picks.length) return;
      const votes: Record<string, number> = {};
      picks.forEach((p) => (votes[p] = 0));
      votes[picks[0]] = 1;
      set({ planStep: 3, votes });
      get().toast('Vote sent to ' + (groups.find((g) => g.id === planGroup)?.name ?? 'group'));
      simulateVotes();
    },
    confirmVenue: (venueId) => {
      const venue = venues.find((v) => v.id === venueId);
      if (!venue) return;
      const { planGroup, groups } = get();
      const g = groups.find((x) => x.id === planGroup) ?? groups[0];
      const stamp = Date.now();
      const albumId = 'al' + stamp;
      const planId = 'pl' + stamp;
      const plan: Plan = {
        id: planId,
        date: 10,
        start: 15,
        end: 17,
        activity: venue.kind,
        place: venue.name,
        time: 'Saturday, 3 PM',
        groupId: g.id,
        phase: 'before',
        albumId,
        joins: Object.fromEntries(g.members.map((k) => [k, 'Join' as const])),
        comments: [],
      };
      const album: Album = {
        id: albumId, groupId: g.id, title: venue.name + ', Saturday', date: '3 Oct', keep: false, daysLeft: 30, photos: [],
      };
      set((s) => ({
        confirmed: { venue, planId },
        albums: [album, ...s.albums],
        plans: [plan, ...s.plans],
        planStep: 5,
      }));
      get().toast('Plan confirmed and added to calendars');
    },
    resetPlanFlow: () => set({ confirmed: null, picks: [], planStep: 1 }),
    startPlanFlow: () => set((s) => ({ planStep: s.confirmed ? 5 : 1 })),
    startQuick: (activity) => set({ qa: activity, qplace: '', planStep: 7 }),
    startDealPlan: (venueId) => {
      const v = venues.find((x) => x.id === venueId);
      if (!v) return;
      set({ vibe: v.kind, filters: [], sort: 'deals', picks: [v.id], planStep: 2 });
    },

    // ---------- quick composer ----------
    setQa: (qa) => set({ qa }),
    setQt: (qt) => set({ qt, qDate: null, qStart: null }),
    setQplace: (qplace) => set({ qplace }),
    sendQuick: () => {
      const s = get();
      const g = s.groups.find((x) => x.id === s.planGroup) ?? s.groups[0];
      const stamp = Date.now();
      const albumId = 'al' + stamp;
      const id = 'pl' + stamp;
      const [defDay, defStart] = quickTimeMap[s.qt] ?? [9, 15];
      const date = s.qDate ?? defDay;
      const start = s.qStart ?? defStart;
      const plan: Plan = {
        id, date, start, end: Math.min(start + 2, 20),
        activity: s.qa,
        place: s.qplace || 'Place to be decided',
        time: s.qt,
        groupId: g.id,
        phase: 'before',
        albumId,
        joins: {},
        comments: [],
      };
      const album: Album = {
        id: albumId, groupId: g.id, title: s.qa + (s.qplace ? ', ' + s.qplace : ''), date: 'Today', keep: false, daysLeft: 30, photos: [],
      };
      set((st) => ({ plans: [plan, ...st.plans], albums: [album, ...st.albums], qDate: null, qStart: null }));
      s.toast('Sent to ' + g.name);
      // Simulated replies; replace with websocket / polling once the backend exists
      g.members.forEach((k, i) =>
        setTimeout(() => {
          const status = i % 3 === 2 ? 'Maybe' : 'Join';
          updatePlan(id, (p) => ({ ...p, joins: { ...p.joins, [k]: status } }));
          get().toast(nameOf(k) + (status === 'Join' ? ' is in' : ' said maybe'));
        }, 1500 + i * 1400),
      );
      return id;
    },
    planAgain: (planId) => {
      const p = get().plans.find((x) => x.id === planId);
      if (!p) return;
      set({ qa: p.activity, planGroup: p.groupId, qt: 'Tomorrow, 10 AM', qplace: p.place, qDate: null, qStart: null, planStep: 7 });
      get().toast('Same group and place, ready to send');
    },
    planFromCalendar: (day, startHour) => {
      const s = get();
      const sel = Object.keys(s.calSel).filter((k) => s.calSel[k]);
      const g = s.groups.find((x) => x.members.length === sel.length && sel.every((k) => x.members.includes(k)));
      set({ qDate: day, qStart: startHour, qa: 'Park', planGroup: g ? g.id : s.planGroup, planStep: 7 });
    },

    // ---------- plan space ----------
    setPhase: (planId, phase) => updatePlan(planId, (p) => ({ ...p, phase })),
    addComment: (planId, text) =>
      updatePlan(planId, (p) => ({ ...p, comments: [...p.comments, { by: 'me', text, t: 'Just now' }] })),
    addPhotos: (albumId, files) => {
      set((s) => ({
        albums: s.albums.map((a) =>
          a.id === albumId
            ? { ...a, photos: [...a.photos, ...files.map((f) => ({ src: URL.createObjectURL(f), by: 'You' }))] }
            : a,
        ),
      }));
      const n = files.length;
      get().toast(`${n} photo${n === 1 ? '' : 's'} added`);
    },
    toggleKeep: (albumId) => {
      const al = get().albums.find((a) => a.id === albumId);
      if (!al) return;
      const keep = !al.keep;
      set((s) => ({ albums: s.albums.map((a) => (a.id === albumId ? { ...a, keep } : a)) }));
      get().toast(keep ? 'Album kept forever' : 'Album will delete itself in 30 days');
    },

    // ---------- map ----------
    setShare: (share) => set({ share, paused: false }),
    toggleSharingWith: (k) => {
      const on = !get().sharingWith[k];
      set((s) => ({ sharingWith: { ...s.sharingWith, [k]: on } }));
      get().toast(on ? `${nameOf(k)} can now see you` : `${nameOf(k)} can no longer see you`);
    },
    toggleShareGroup: (groupId) => {
      const g = get().groups.find((x) => x.id === groupId);
      if (!g) return;
      const on = !g.members.every((k) => get().sharingWith[k]);
      set((s) => {
        const next = { ...s.sharingWith };
        g.members.forEach((k) => (next[k] = on));
        return { sharingWith: next };
      });
      get().toast(on ? 'Sharing with ' + g.name : 'Stopped sharing with ' + g.name);
    },
    togglePrecise: (k) => set((s) => ({ precise: { ...s.precise, [k]: !s.precise[k] } })),
    toggleNearby: () => set((s) => ({ nearby: !s.nearby })),
    togglePause: () => {
      const paused = !get().paused;
      set({ paused });
      get().toast(paused ? 'Location paused for 1 hour' : 'Location back on');
    },
    markPingShown: () => set({ pingShown: true }),
    movePeople: () =>
      set((s) => {
        const pos = { ...s.pos };
        (['natalie', 'hasley', 'damon'] as const).forEach((k) => {
          const [x, y] = pos[k];
          pos[k] = [
            Math.min(90, Math.max(10, x + (Math.random() * 8 - 4))),
            Math.min(80, Math.max(12, y + (Math.random() * 8 - 4))),
          ];
        });
        return { pos };
      }),

    // ---------- calendar ----------
    setCalMode: (calMode) => set({ calMode }),
    setCalDate: (calDate) => set({ calDate, calMode: 'day' }),
    toggleCalPerson: (k) => {
      if (!calendarPeople.includes(k)) return;
      set((s) => ({ calSel: { ...s.calSel, [k]: !s.calSel[k] } }));
    },

    // ---------- circle ----------
    setCview: (cview) =>
      set(cview === 'newGroup' ? { cview, draftName: '', draftMembers: [] } : { cview }),
    setDraftName: (draftName) => set({ draftName }),
    toggleDraftMember: (k) =>
      set((s) => ({
        draftMembers: s.draftMembers.includes(k) ? s.draftMembers.filter((x) => x !== k) : [...s.draftMembers, k],
      })),
    saveGroup: () => {
      const { draftName, draftMembers } = get();
      const name = draftName.trim();
      if (!name) return get().toast('Give the group a name');
      if (!draftMembers.length) return get().toast('Add at least one person');
      set((s) => ({
        groups: [...s.groups, { id: 'g' + Date.now(), name, members: [...draftMembers] }],
        cview: 'groups',
      }));
      get().toast(name + ' created');
    },
    sendInvite: (name) => {
      const n = name.trim();
      if (!n) return get().toast('Add their name');
      set((s) => ({ pendingInvites: [n, ...s.pendingInvites], cview: 'friends' }));
      get().toast('Invite sent to ' + n);
    },
    removeMember: (groupId, k) => {
      set((s) => ({
        groups: s.groups.map((g) => (g.id === groupId ? { ...g, members: g.members.filter((m) => m !== k) } : g)),
      }));
      get().toast(nameOf(k) + ' removed');
    },
  };
});

// ---------- selectors ----------
export const selectCurrentGroup = (s: State): Group => s.groups.find((g) => g.id === s.planGroup) ?? s.groups[0];
