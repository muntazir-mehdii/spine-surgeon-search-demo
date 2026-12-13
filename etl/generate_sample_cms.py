"""Build a SAMPLE dataset in the exact CMS file layouts, for the demo only.

Real CMS files are multi-gigabyte public downloads. This script writes small
stand-ins with the same column names so the real ETL (etl.py) runs unchanged:

  raw/MUP_PHY_Prov_Svc_SAMPLE_D{year}.csv   Medicare Physician & Other Practitioners,
                                            by Provider and Service (one per year)
  raw/DAC_NationalDownloadableFile_SAMPLE.csv  Doctors and Clinicians National File

Every surgeon is FICTIONAL. NPIs start with 9, which no real NPI does.
Phone numbers use the reserved fictional 555-01xx range. Locations are
real ZIP codes (GeoNames) so distance search behaves like production.
"""
import csv
import math
import random
from pathlib import Path

from codes import CODES, EXCLUDED_ADD_ONS, SUPPRESSION_LIMIT

random.seed(20261213)
RAW = Path(__file__).parent / "raw"
YEARS = [2021, 2022, 2023]

METROS = [
    ("New York", "NY", 34), ("Los Angeles", "CA", 30), ("Chicago", "IL", 24), ("Houston", "TX", 20),
    ("Phoenix", "AZ", 16), ("Philadelphia", "PA", 16), ("San Antonio", "TX", 10), ("San Diego", "CA", 12),
    ("Dallas", "TX", 18), ("Austin", "TX", 9), ("Jacksonville", "FL", 9), ("Columbus", "OH", 9),
    ("Charlotte", "NC", 9), ("Indianapolis", "IN", 9), ("Seattle", "WA", 12), ("Denver", "CO", 12),
    ("Boston", "MA", 16), ("Nashville", "TN", 11), ("Detroit", "MI", 12), ("Portland", "OR", 8),
    ("Las Vegas", "NV", 8), ("Memphis", "TN", 6), ("Louisville", "KY", 7), ("Baltimore", "MD", 11),
    ("Milwaukee", "WI", 7), ("Albuquerque", "NM", 5), ("Tucson", "AZ", 6), ("Sacramento", "CA", 7),
    ("Kansas City", "MO", 8), ("Atlanta", "GA", 16), ("Omaha", "NE", 6), ("Raleigh", "NC", 7),
    ("Miami", "FL", 14), ("Tampa", "FL", 11), ("Orlando", "FL", 10), ("Minneapolis", "MN", 11),
    ("Cleveland", "OH", 10), ("Pittsburgh", "PA", 10), ("Cincinnati", "OH", 8), ("Saint Louis", "MO", 10),
    ("Salt Lake City", "UT", 7), ("Birmingham", "AL", 7), ("Oklahoma City", "OK", 6), ("Richmond", "VA", 6),
    ("New Orleans", "LA", 6), ("Buffalo", "NY", 5), ("Rochester", "MN", 6), ("Hartford", "CT", 5),
    ("Providence", "RI", 4), ("Boise", "ID", 4), ("Des Moines", "IA", 4), ("Little Rock", "AR", 4),
    ("Charleston", "SC", 4), ("Madison", "WI", 4), ("Spokane", "WA", 3), ("Knoxville", "TN", 4),
    ("Sarasota", "FL", 5), ("Naples", "FL", 4), ("Scottsdale", "AZ", 5), ("Fort Myers", "FL", 4),
    ("Grand Rapids", "MI", 4), ("Wichita", "KS", 3), ("Tulsa", "OK", 4), ("Lexington", "KY", 3),
    ("Anchorage", "AK", 2), ("Honolulu", "HI", 3), ("Burlington", "VT", 2), ("Portland", "ME", 2),
    ("Sioux Falls", "SD", 2), ("Fargo", "ND", 2), ("Billings", "MT", 2), ("Cheyenne", "WY", 1),
    ("Jackson", "MS", 3), ("Columbia", "SC", 3), ("Durham", "NC", 4), ("Ann Arbor", "MI", 4),
]

FIRST = ["James", "Robert", "Michael", "David", "William", "Richard", "Thomas", "Daniel", "Matthew", "Andrew",
         "Steven", "Kevin", "Brian", "Eric", "Jonathan", "Gregory", "Peter", "Samuel", "Nathan", "Adam",
         "Mary", "Jennifer", "Elizabeth", "Sarah", "Karen", "Laura", "Rachel", "Anna", "Emily", "Rebecca",
         "Priya", "Arjun", "Wei", "Mei", "Hiro", "Kenji", "Omar", "Layla", "Carlos", "Sofia",
         "Mateo", "Elena", "Ivan", "Nadia", "Ahmed", "Fatima", "Tomas", "Ingrid", "Lars", "Astrid",
         "Victor", "Claire", "Paul", "Julia", "Henry", "Grace", "Martin", "Helen", "Simon", "Alice"]
LAST = ["Ashford", "Bellamy", "Calloway", "Draper", "Ellison", "Fairbanks", "Garrow", "Holloway", "Ingram",
        "Jessup", "Kensington", "Lockhart", "Merriwether", "Northcott", "Oakes", "Pemberton", "Quill",
        "Radcliffe", "Sterling", "Thackeray", "Underhill", "Vance", "Whitlock", "Yarrow", "Abernathy",
        "Blackwood", "Crane", "Delacroix", "Everly", "Fenwick", "Greaves", "Hartwell", "Iverson", "Jardine",
        "Kingsley", "Langford", "Marlowe", "Nakamura", "Okafor", "Petrov", "Quintero", "Rasmussen",
        "Sandoval", "Takahashi", "Uribe", "Valdez", "Wexler", "Xiong", "Youngblood", "Zielinski", "Achebe",
        "Bergstrom", "Castellano", "Dubois", "Eriksen", "Fontaine", "Gallagher", "Haddad", "Ishikawa",
        "Jovanovic", "Kowalski", "Lindqvist", "Mahmoud", "Novak", "Oyelaran", "Park", "Rahman", "Santoro",
        "Thorvaldsen", "Ueda", "Varga", "Whitaker", "Yilmaz", "Zamora", "Albright", "Brennan", "Chandra",
        "Desai", "Engel", "Fischer", "Gupta", "Hoffman", "Iqbal", "Janssen", "Kaur", "Lindgren", "Moreau",
        "Nordin", "Ortega", "Patel", "Reyes", "Strand", "Tanaka", "Voss", "Weller", "Holm", "Sato"]
STREETS = ["Medical Center Dr", "Health Pkwy", "Spine Institute Way", "Hospital Ave", "Wellness Blvd",
           "Physicians Plaza", "Professional Ct", "Healing Way", "Clinic Rd", "Doctors Dr"]
AREA = {"NY": "212", "CA": "310", "IL": "312", "TX": "214", "AZ": "602", "PA": "215", "FL": "305", "OH": "614",
        "NC": "704", "IN": "317", "WA": "206", "CO": "303", "MA": "617", "TN": "615", "MI": "313", "OR": "503",
        "NV": "702", "KY": "502", "MD": "410", "WI": "414", "NM": "505", "MO": "314", "GA": "404", "NE": "402",
        "MN": "612", "UT": "801", "AL": "205", "OK": "405", "VA": "804", "LA": "504", "CT": "860", "RI": "401",
        "ID": "208", "IA": "515", "AR": "501", "SC": "843", "KS": "316", "AK": "907", "HI": "808", "VT": "802",
        "ME": "207", "SD": "605", "ND": "701", "MT": "406", "WY": "307", "MS": "601"}

PS_COLS = ["Rndrng_NPI", "Rndrng_Prvdr_Last_Org_Name", "Rndrng_Prvdr_First_Name", "Rndrng_Prvdr_MI",
           "Rndrng_Prvdr_Crdntls", "Rndrng_Prvdr_Ent_Cd", "Rndrng_Prvdr_St1", "Rndrng_Prvdr_City",
           "Rndrng_Prvdr_State_Abrvtn", "Rndrng_Prvdr_Zip5", "Rndrng_Prvdr_Cntry", "Rndrng_Prvdr_Type",
           "Rndrng_Prvdr_Mdcr_Prtcptg_Ind", "HCPCS_Cd", "HCPCS_Desc", "HCPCS_Drug_Ind", "Place_Of_Srvc",
           "Tot_Benes", "Tot_Srvcs", "Tot_Bene_Day_Srvcs", "Avg_Sbmtd_Chrg", "Avg_Mdcr_Alowd_Amt",
           "Avg_Mdcr_Pymt_Amt", "Avg_Mdcr_Stdzd_Amt"]
DAC_COLS = ["NPI", "Ind_PAC_ID", "Provider Last Name", "Provider First Name", "Provider Middle Name", "suff", "gndr",
            "Cred", "Med_sch", "Grd_yr", "pri_spec", "Facility Name", "adr_ln_1", "adr_ln_2", "City/Town",
            "State", "ZIP Code", "Telephone Number"]


def load_zips():
    by_city = {}
    with open(RAW / "geonames_us_zip.txt", encoding="utf-8") as f:
        for row in csv.reader(f, delimiter="\t"):
            by_city.setdefault((row[2].lower(), row[4]), []).append(row[1])
    return by_city


def npi(i):
    body = f"9{i:08d}"
    return body + str(sum(int(c) for c in body) % 10)  # check digit (sample only)


def main():
    zips = load_zips()
    surgeons = []
    i = 0
    for city, st, weight in METROS:
        pool = zips.get((city.lower(), st)) or []
        if not pool:
            continue
        for _ in range(weight * 2):
            i += 1
            neuro = random.random() < 0.42
            # How strongly this surgeon prefers decompression alone over fusion.
            lumbar_ratio = math.exp(random.gauss(0.35, 0.85))
            cervical_ratio = math.exp(random.gauss(-0.9, 0.8)) * (1.4 if neuro else 1)
            lumbar_vol = max(6, random.lognormvariate(4.25, 0.55))
            cervical_vol = max(0, random.lognormvariate(3.7 if neuro else 3.0, 0.7))
            surgeons.append({
                "npi": npi(i), "first": random.choice(FIRST), "last": random.choice(LAST),
                "mi": random.choice("ABCDEFGHJKLMNPRSTW"), "cred": "M.D." if random.random() < 0.88 else "D.O.",
                "type": "Neurosurgery" if neuro else "Orthopedic Surgery",
                "city": city, "st": st, "zip": random.choice(pool),
                "street": f"{random.randint(100, 9800)} {random.choice(STREETS)}",
                "suite": f"Suite {random.randint(1, 9)}{random.randint(0, 9)}0",
                "phone": f"{AREA.get(st, '555')}5550{random.randint(100, 199)}",
                "lr": lumbar_ratio, "cr": cervical_ratio, "lv": lumbar_vol, "cv": cervical_vol,
                "trend": random.gauss(0, 0.08),
            })

    split = {
        ("lumbar", "decompression"): {"63047": .58, "63030": .27, "63005": .08, "63017": .05, "63042": .02},
        ("lumbar", "fusion"): {"22633": .36, "22612": .26, "22630": .2, "22558": .14, "22533": .04},
        ("cervical", "decompression"): {"63045": .34, "63020": .22, "63050": .2, "63001": .12, "63015": .07, "63075": .05},
        ("cervical", "fusion"): {"22551": .72, "22600": .2, "22554": .08},
    }
    desc = {c: d for r in CODES.values() for b in r.values() for c, d in b.items()}
    desc.update(EXCLUDED_ADD_ONS)

    kept = dropped = 0
    for y_idx, year in enumerate(YEARS):
        with open(RAW / f"MUP_PHY_Prov_Svc_SAMPLE_D{year}.csv", "w", newline="") as f:
            w = csv.writer(f)
            w.writerow(PS_COLS)
            for s in surgeons:
                drift = math.exp(s["trend"] * y_idx)
                rows = []
                for region, vol, ratio in (("lumbar", s["lv"], s["lr"]), ("cervical", s["cv"], s["cr"])):
                    vol *= drift * random.uniform(.85, 1.15)
                    dec = vol * ratio / (1 + ratio)
                    fus = vol / (1 + ratio)
                    for bucket, total in (("decompression", dec), ("fusion", fus)):
                        for code, share in split[(region, bucket)].items():
                            srv = round(total * share * random.uniform(.8, 1.2))
                            rows.append((code, srv))
                # A few add-on rows, which the ETL must ignore.
                rows += [("63048", round(s["lv"] * .3)), ("22614", round(s["lv"] * .2)), ("22552", round(s["cv"] * .25))]
                for code, srv in rows:
                    benes = max(0, round(srv * random.uniform(.93, 1.0)))
                    if benes < SUPPRESSION_LIMIT:  # CMS privacy rule: row never published
                        dropped += 1
                        continue
                    kept += 1
                    allowed = random.uniform(900, 2600)
                    w.writerow([s["npi"], s["last"], s["first"], s["mi"], s["cred"], "I", s["street"], s["city"],
                                s["st"], s["zip"], "US", s["type"], "Y", code, desc[code], "N", "F",
                                benes, srv, srv, f"{allowed * 3.4:.2f}", f"{allowed:.2f}", f"{allowed * .78:.2f}",
                                f"{allowed * .8:.2f}"])

    with open(RAW / "DAC_NationalDownloadableFile_SAMPLE.csv", "w", newline="") as f:
        w = csv.writer(f)
        w.writerow(DAC_COLS)
        for s in surgeons:
            w.writerow([s["npi"], f"{random.randint(10**9, 10**10 - 1)}", s["last"], s["first"], s["mi"], "",
                        random.choice("MF"), s["cred"].replace(".", ""), "", random.randint(1978, 2012),
                        s["type"].upper(), f"{s['city']} Spine Center", s["street"], s["suite"], s["city"],
                        s["st"], s["zip"] + f"{random.randint(1000, 9999)}", s["phone"]])

    print(f"surgeons: {len(surgeons)}  rows kept: {kept}  rows suppressed (<11): {dropped}")


if __name__ == "__main__":
    main()
