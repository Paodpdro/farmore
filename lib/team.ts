/**
 * The Farmore team. Name and role only, read from each photo's Finder comment
 * (mdls -raw -name kMDItemFinderComment). Nothing else from those comments is used.
 * Photos: public/team/, cropped to 4:5, ~640×800 WebP, brightness matched.
 */
export const team: { name: string; role: string; photo: string }[] = [
  { name: "Gabriel Edward Marquez", role: "AI Engineer, Sports Vector", photo: "/team/gabriel-marquez.webp" },
  { name: "Paul Sebastien De Pedro", role: "Software Engineering student, UDST", photo: "/team/paul-de-pedro.webp" },
  { name: "Adrian Ray Mendiola Pagcaliwagan", role: "Mechanical Engineering student, UDST", photo: "/team/adrian-pagcaliwagan.webp" },
  { name: "Muhammad Abdillah", role: "Electrical Engineering student, UDST", photo: "/team/muhammad-abdillah.webp" },
];
