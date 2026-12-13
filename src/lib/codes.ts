// Mirror of etl/codes.py for the website (labels and the admin settings view).
type Def = { region: "Lumbar" | "Cervical"; bucket: "Decompression only" | "Including fusion"; desc: string };

const RAW: [string, Def["region"], Def["bucket"], string][] = [
  ["63005", "Lumbar", "Decompression only", "Laminectomy, lumbar, 1 or 2 segments"],
  ["63017", "Lumbar", "Decompression only", "Laminectomy, lumbar, more than 2 segments"],
  ["63030", "Lumbar", "Decompression only", "Laminotomy with nerve root decompression, 1 interspace, lumbar"],
  ["63042", "Lumbar", "Decompression only", "Laminotomy, re-exploration, 1 interspace, lumbar"],
  ["63047", "Lumbar", "Decompression only", "Laminectomy, facetectomy and foraminotomy, 1 segment, lumbar"],
  ["22533", "Lumbar", "Including fusion", "Arthrodesis, lateral extracavitary technique, lumbar"],
  ["22558", "Lumbar", "Including fusion", "Arthrodesis, anterior interbody technique, lumbar"],
  ["22612", "Lumbar", "Including fusion", "Arthrodesis, posterior or posterolateral technique, lumbar"],
  ["22630", "Lumbar", "Including fusion", "Arthrodesis, posterior interbody technique, lumbar"],
  ["22633", "Lumbar", "Including fusion", "Arthrodesis, combined posterolateral and posterior interbody, lumbar"],
  ["63001", "Cervical", "Decompression only", "Laminectomy, cervical, 1 or 2 segments"],
  ["63015", "Cervical", "Decompression only", "Laminectomy, cervical, more than 2 segments"],
  ["63020", "Cervical", "Decompression only", "Laminotomy with nerve root decompression, 1 interspace, cervical"],
  ["63045", "Cervical", "Decompression only", "Laminectomy, facetectomy and foraminotomy, 1 segment, cervical"],
  ["63050", "Cervical", "Decompression only", "Laminoplasty, cervical, 2 or more segments"],
  ["63075", "Cervical", "Decompression only", "Discectomy, anterior, cervical, 1 interspace, without fusion"],
  ["22551", "Cervical", "Including fusion", "Anterior interbody arthrodesis with discectomy (ACDF), cervical below C2"],
  ["22554", "Cervical", "Including fusion", "Arthrodesis, anterior interbody technique, cervical below C2"],
  ["22600", "Cervical", "Including fusion", "Arthrodesis, posterior or posterolateral technique, cervical below C2"],
];

export const CODES: Record<string, Def> = Object.fromEntries(RAW.map(([c, region, bucket, desc]) => [c, { region, bucket, desc }]));
export const CODE_LIST = RAW.map(([code, region, bucket, desc]) => ({ code, region, bucket, desc }));
export const ADD_ONS = ["63035", "63043", "63044", "63048", "63076", "22552", "22585", "22614", "22632", "22634"];
