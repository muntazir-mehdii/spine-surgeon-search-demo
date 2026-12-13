export type Video = { part: number; title: string; summary: string; url: string };
export type Evidence = {
  id: string; title: string; source: string; year: number; country: string;
  finding: string; detail: string; link: string; kind: "Randomized trial" | "Guideline" | "Registry" | "Review";
};
export type Nomination = { id: string; at: string; name: string; email: string; surgeon: string; note: string };

export const DEFAULT_VIDEOS: Video[] = [
  { part: 1, title: "An MRI finding is not a diagnosis", summary: "Why many adults over 60 show disc and joint changes on a scan, and why that alone is no reason for fusion.", url: "" },
  { part: 2, title: "Is fusion the permanent fix?", summary: "What fusing two vertebrae changes, and what it can do to the levels above and below.", url: "" },
  { part: 3, title: "Slippage does not always mean fusion", summary: "Degenerative spondylolisthesis, and what recent trials say about treating it.", url: "" },
  { part: 4, title: "What decompression alone can do", summary: "Taking pressure off the nerves without locking the spine, and who it suits.", url: "" },
  { part: 5, title: "What the Scandinavian trials found", summary: "Two randomized trials from Sweden and Norway, explained in plain words.", url: "" },
  { part: 6, title: "Reading your surgeon's numbers", summary: "How to use this site's ratio, and what it can and cannot tell you.", url: "" },
  { part: 7, title: "Questions to ask before you consent", summary: "The five questions on our pocket card, and why each one matters.", url: "" },
];

export const DEFAULT_EVIDENCE: Evidence[] = [
  {
    id: "ssss-2016",
    title: "A Randomized, Controlled Trial of Fusion Surgery for Lumbar Spinal Stenosis",
    source: "Försth P, et al. New England Journal of Medicine, 2016;374:1413-1423",
    year: 2016, country: "Sweden", kind: "Randomized trial",
    finding: "Adding fusion to decompression did not lead to better results at two and five years.",
    detail: "247 patients aged 50 to 80 with lumbar spinal stenosis, with or without degenerative spondylolisthesis, were randomly assigned to decompression alone or decompression plus fusion. The fusion group had longer operations, more bleeding, longer hospital stays and higher costs.",
    link: "https://www.nejm.org/doi/full/10.1056/NEJMoa1513721",
  },
  {
    id: "nordsten-2021",
    title: "Decompression with or without Fusion in Degenerative Lumbar Spondylolisthesis (NORDSTEN-DS)",
    source: "Austevoll IM, et al. New England Journal of Medicine, 2021;385:526-538",
    year: 2021, country: "Norway", kind: "Randomized trial",
    finding: "Decompression alone was noninferior to decompression with fusion at two years.",
    detail: "267 patients with degenerative spondylolisthesis were randomly assigned to decompression alone or decompression with instrumented fusion. A 30 percent or greater improvement in disability score was reached by 71.4 percent of the decompression-alone group and 72.7 percent of the fusion group.",
    link: "https://www.nejm.org/doi/full/10.1056/NEJMoa2100990",
  },
];

export const POCKET_QUESTIONS = [
  { q: "What exactly is causing my pain, and how does my scan show it?", why: "Many scan findings are normal with age. Ask which finding matches your symptoms." },
  { q: "Can decompression alone treat my problem? If you recommend fusion, why?", why: "Two Scandinavian trials found decompression alone did as well for many patients." },
  { q: "How many of these operations do you do a year, and how many include fusion?", why: "You can check the Medicare numbers on GlobalSpineEvidence.org before your visit." },
  { q: "What happens if I wait, or try non-surgical care first?", why: "Spine surgery is rarely an emergency. Knowing the cost of waiting helps you decide." },
  { q: "What does recovery look like, and how often do patients need a second operation?", why: "Ask for numbers from this surgeon's own patients, not only from studies." },
];
