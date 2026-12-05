/**
 * Contact address. Left null on purpose: no address has been supplied yet.
 * While null the form confirms locally and sends nothing; set it to enable a mailto.
 */
export const CONTACT_EMAIL: string | null = null;

export const nextSteps = [
  { when: "21–24 Jan 2027", title: "Round 2", detail: "One Al Khor hub, 30 farms, 5 anchor buyers" },
  { when: "Mar 2027", title: "Validation", detail: "Real batches through the hub", tbc: true },
  { when: "Apr 2027", title: "Earthna Summit", detail: "Programme finale", tbc: true },
];

export const wantToTalkTo = [
  "Farms in Al Khor, Al Shahaniya and Umm Salal",
  "Hotel, catering and processing buyers",
  "Mahaseel",
];

export const roles = [
  { value: "farm", label: "Farm" },
  { value: "buyer", label: "Hotel, caterer or processor" },
  { value: "restaurant", label: "Restaurant or café" },
  { value: "partner", label: "Mahaseel or Ministry" },
  { value: "other", label: "Other" },
];
