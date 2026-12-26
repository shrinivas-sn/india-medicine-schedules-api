export const GUIDES = [
  {
    id: 'how-to-check-if-a-medicine-is-schedule-h-h1-or-x',
    title: 'How to check if a medicine is Schedule H, H1 or X in India',
    metaTitle: 'Check if a Medicine Is Schedule H, H1 or X (India)',
    summary: 'Look up a generic name in one request, read the schedule that applies today, and handle a name that is not listed safely.',
    date: '2026-12-26',
    modified: '2026-12-26',
    sections: [
      {
        heading: 'Ask for the generic name',
        body: [
          'Send the generic name, with or without the salt. The field data.schedules_now holds the schedules in force today. For Alprazolam it is H1, because the drug was moved out of Schedule H in 2014. The old entry is still returned, marked omitted, so you can show the history.',
          'Brand names are not covered. Map the brand to its ingredients first, then look up each ingredient on its own.',
        ],
        code: '/v1/medicines/alprazolam',
      },
      {
        heading: 'Spelling and salts',
        body: [
          'The Rules print some names with mistakes, such as "Alopurinol" and "Tabramycin". The API finds them by the usual spelling and returns both: name is the usual spelling and printed_name is the text of the Rules.',
          'Cefixime trihydrate finds the entry Cefixime. When only the base name matches, the entry says match: same_base_name, so you can ask a pharmacist to confirm it.',
        ],
        code: '/v1/medicines/allopurinol',
      },
      {
        heading: 'When the name is not listed',
        body: [
          'A name that is not listed answers 404 with the code NOT_LISTED. Do not show this as "no prescription needed". Schedule H also has group entries such as Antibiotics and Corticosteroids. Amoxicillin has no line of its own, and the group entry Antibiotics is what covers it.',
          'The error therefore returns every group entry in group_entries: a medicine in one of these groups is covered even when its own name is absent. Names in closest_names are different medicines with a similar spelling. Use them only to catch a typing mistake, and let a pharmacist decide.',
        ],
      },
    ],
  },
  {
    id: 'difference-between-schedule-h-h1-and-x',
    title: 'What is the difference between Schedule H, H1 and X?',
    metaTitle: 'Schedule H vs H1 vs X: The Difference (India)',
    summary: 'All three need a prescription. H1 adds a separate register kept for three years. X adds a duplicate prescription and locked storage.',
    date: '2026-12-26',
    modified: '2026-12-26',
    sections: [
      {
        heading: 'What all three share',
        body: [
          'Rule 65(9) of the Drugs Rules says that drugs in Schedule H, H1 and X are sold by retail only on the prescription of a Registered Medical Practitioner. Rule 65(11) adds that a prescription is not dispensed twice unless the prescriber wrote that it may be, and rule 65(11-A) does not allow another preparation in its place.',
        ],
        code: '/v1/schedules',
      },
      {
        heading: 'What H1 adds',
        body: [
          'Every supply of a Schedule H1 drug goes into a separate register with the prescriber\'s name and address, the patient\'s name, the drug and the quantity. The record is kept for three years and is open for inspection. The Rx symbol on the label is red.',
        ],
        code: '/v1/schedules/H1?limit=100',
      },
      {
        heading: 'What X adds',
        body: [
          'A Schedule X prescription is in duplicate, and the seller keeps one copy for two years. The stock is kept under lock and key, or in a part of the shop that only responsible persons can enter. The symbol on the label is XRx in red.',
        ],
        code: '/v1/schedules/X',
      },
      {
        heading: 'Creams and ointments',
        body: [
          'The notes under each schedule matter as much as the list. Schedule H leaves out most preparations for topical or external use. Since 1 November 2018, Note 4 brings topical steroids back in, and since 1 April 2019 hydroquinone too. Read data.notes before you treat a cream as outside Schedule H.',
        ],
      },
    ],
  },
  {
    id: 'schedule-h1-drug-list-and-later-additions',
    title: 'Schedule H1 drug list: what was added after the first 46?',
    metaTitle: 'Schedule H1 Drug List and Later Additions',
    summary: 'Schedule H1 began with 46 drugs. Five later Gazette notifications add to it. Here are the names and the dates they start.',
    date: '2026-12-26',
    modified: '2026-12-26',
    sections: [
      {
        heading: 'The first list',
        body: [
          'G.S.R. 588(E) of 30 August 2013 created Schedule H1 with 46 drugs, mostly antibiotics, tuberculosis drugs and habit-forming drugs. It took effect six months later and removed 26 of the same drugs from Schedule H.',
        ],
        code: '/v1/schedules/H1?limit=100',
      },
      {
        heading: 'Added later',
        list: [
          'Oxytocin, from 1 September 2018',
          'Tapentadol, from 1 November 2021',
          'Oseltamivir and Zanamivir, from 5 February 2024',
          'Pregabalin, from 17 November 2026 by our count of 180 days',
          'Oral formulations with more than 12% alcohol in packs over 30 ml, from 10 January 2027 by our count of six months',
        ],
        body: ['The last two notifications give a period and not a date, so the API returns our count with a note that says so.'],
        code: '/v1/changes?schedule=H1',
      },
      {
        heading: 'Drafts are not law',
        body: [
          'On 19 August 2026 the ministry published a draft that would add Flupentixol, Zopiclone, Gabapentin and Carisoprodol. Until a final notification comes, they stay in Schedule H. The API lists the draft with the status draft and shows it under proposed_changes for those drugs.',
        ],
        code: '/v1/medicines/gabapentin',
      },
    ],
  },
];
