const paths = {
  file: "M6 2.5h5l3.5 3.5v11.5h-9.5v-15zM11 2.5v4h3.5M7.5 11h5M7.5 14h5",
  mail: "M2.5 4.5h15v11h-15zM3 5l7 6 7-6",
  person: "M10 9.5a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM4 17c.4-3.4 2.8-5 6-5s5.600 1.600 6 5",
  code: "M7 5.500 2.500 10 7 14.500M13 5.500 17.500 10 13 14.500",
  window: "M2.500 3.500h15v13h-15zM2.500 7.500h15M5 5.500h.1",
  data: "M4 5c0-1.200 2.700-2.200 6-2.200s6 1 6 2.200-2.700 2.200-6 2.200S4 6.200 4 5zM4 5v10c0 1.200 2.700 2.200 6 2.200s6-1 6-2.200V5M4 10c0 1.200 2.700 2.200 6 2.200s6-1 6-2.200",
  cycle: "M16.500 8A7 7 0 0 0 4 6.500M3.500 12A7 7 0 0 0 16 13.500M4 3v3.500h3.500M16 17v-3.500h-3.500",
  calendar: "M3 4.500h14v12.500H3zM3 8.500h14M7 2.500v3.500M13 2.500v3.500",
  slides: "M2.500 3.500h15v10h-15zM10 13.500v3.500M6.500 17h7M8.500 6.500v4l3.500-2z",
  arrow: "M5.500 14.500l9-9M7 5.500h7.500V13",
};
export type IconName = keyof typeof paths;

export function Icon({ name }: { name: IconName }) {
  return (
    <svg className="icon" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={paths[name]} />
    </svg>
  );
}
