"""CPT code rules used by the ETL.

These are working lists so the demo runs end to end. On hire they are
replaced 1:1 with the inclusion/exclusion lists from the client's
Technical Specification. Nothing else in the pipeline changes.
"""

# Primary index codes only. Add-on codes are listed separately and skipped.
CODES = {
    "lumbar": {
        "decompression": {
            "63005": "Laminectomy, lumbar, 1 or 2 segments",
            "63017": "Laminectomy, lumbar, more than 2 segments",
            "63030": "Laminotomy with nerve root decompression, 1 interspace, lumbar",
            "63042": "Laminotomy, re-exploration, 1 interspace, lumbar",
            "63047": "Laminectomy, facetectomy and foraminotomy, 1 segment, lumbar",
        },
        "fusion": {
            "22533": "Arthrodesis, lateral extracavitary technique, lumbar",
            "22558": "Arthrodesis, anterior interbody technique, lumbar",
            "22612": "Arthrodesis, posterior or posterolateral technique, lumbar",
            "22630": "Arthrodesis, posterior interbody technique, lumbar",
            "22633": "Arthrodesis, combined posterolateral and posterior interbody, lumbar",
        },
    },
    "cervical": {
        "decompression": {
            "63001": "Laminectomy, cervical, 1 or 2 segments",
            "63015": "Laminectomy, cervical, more than 2 segments",
            "63020": "Laminotomy with nerve root decompression, 1 interspace, cervical",
            "63045": "Laminectomy, facetectomy and foraminotomy, 1 segment, cervical",
            "63050": "Laminoplasty, cervical, 2 or more segments",
            "63075": "Discectomy, anterior, cervical, 1 interspace, without fusion",
        },
        "fusion": {
            "22551": "Anterior interbody arthrodesis with discectomy (ACDF), cervical below C2",
            "22554": "Arthrodesis, anterior interbody technique, cervical below C2",
            "22600": "Arthrodesis, posterior or posterolateral technique, cervical below C2",
        },
    },
}

# Add-on codes ("each additional level"). Counting them would double count
# one operation, so they are excluded.
EXCLUDED_ADD_ONS = {
    "63035": "Each additional interspace, cervical or lumbar (add-on)",
    "63043": "Re-exploration, each additional interspace, cervical (add-on)",
    "63044": "Re-exploration, each additional interspace, lumbar (add-on)",
    "63048": "Each additional segment, cervical, thoracic or lumbar (add-on)",
    "63076": "Anterior discectomy, each additional interspace, cervical (add-on)",
    "22552": "ACDF, each additional interspace (add-on)",
    "22585": "Anterior interbody arthrodesis, each additional interspace (add-on)",
    "22614": "Posterolateral arthrodesis, each additional level (add-on)",
    "22632": "Posterior interbody arthrodesis, each additional interspace (add-on)",
    "22634": "Combined technique arthrodesis, each additional interspace (add-on)",
}

# CMS drops any provider/code row built from 10 or fewer beneficiaries.
SUPPRESSION_LIMIT = 11


def lookup():
    """code -> (region, bucket)"""
    out = {}
    for region, buckets in CODES.items():
        for bucket, codes in buckets.items():
            for code in codes:
                out[code] = (region, bucket)
    return out
