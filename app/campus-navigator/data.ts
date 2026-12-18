export type Source = {
  id: string;
  title: string;
  url: string;
  kind: "official-university" | "geographic-record" | "student-site";
  lastChecked: string;
  access: "reviewed" | "blocked" | "repository-only";
  evidence: string | null;
};

export type Position = {
  latitude: number;
  longitude: number;
  precision: "university" | "building" | "entrance";
  sourceIds: string[];
  independentlyVerified: boolean;
  verifiedOn: string;
  usableForDirections: boolean;
};

export type CampusRecord = {
  id: string;
  name: string;
  category: "University" | "Faculty" | "Department" | "Student service" | "Campus facility" |
  "Academic building" | "Lecture hall" | "Classroom" | "Laboratory" | "Library" |
  "Administrative office" | "Student hostel" | "Cafeteria" | "Health facility" |
  "Sports and recreational facility" | "Parking area" | "Campus gate" |
  "Road or pedestrian pathway" | "Campus landmark" | "Other campus facility";
  kind: "institutional-entity" | "physical-destination";
  verification: "verified" | "candidate";
  description: string;
  faculty: string | null;
  department: string | null;
  qualification?: string | null;
  programmeOptions?: string[] | null;
  sourceIds: string[];
  position: Position | null;
  photographs: { src: string; alt: string; credit: string; license: string; sourceId: string }[];
  landmarks: { name: string; sourceIds: string[] }[];
  accessibility: string | null;
};

// Research attempts are recorded, not represented as successful source verification.
// Replace candidates only after reviewing the actual cited source; see maintenance documentation.
export const campusSources: Source[] = [
  {
    id: "university-official",
    title: "University of Ilesa official website",
    url: "https://www.unilesa.edu.ng/",
    kind: "official-university",
    lastChecked: "2026-12-18",
    access: "reviewed",
    evidence: "The official homepage identifies University of Ilesa and links to the official available-programmes and academic information pages.",
  },
  {
    id: "unilesa-admission-program",
    title: "University of Ilesa – Available Programmes",
    url: "https://unilesa.edu.ng/admission-program",
    kind: "official-university",
    lastChecked: "2026-12-18",
    access: "reviewed",
    evidence: "The official 2025/2026 programmes page lists eleven faculties and their available undergraduate programmes.",
  },
  {
    id: "nipsa-about",
    title: "NIPSA UNILESA — About the chapter",
    url: "https://nipsaunilesa.com.ng/about",
    kind: "student-site",
    lastChecked: "2026-10-30",
    access: "repository-only",
    evidence: "The existing repository's About page identifies the University of Ilesa chapter and Department of Pharmacology. This is not independent official-university verification.",
  },
];

export const campusRecords: CampusRecord[] = [
  {
    "id": "university-of-ilesa",
    "name": "University of Ilesa",
    "category": "University",
    "kind": "institutional-entity",
    "verification": "candidate",
    "description": "The university named in this campus guide. Official-source review and a geographical reference point are pending; this record does not identify a building or entrance.",
    "faculty": null,
    "department": null,
    "sourceIds": [
      "university-official",
      "nipsa-about"
    ],
    "position": null,
    "photographs": [],
    "landmarks": [],
    "accessibility": null
  },
  {
    "id": "faculty-of-nursing-sciences",
    "name": "Faculty of Nursing Sciences",
    "category": "Faculty",
    "kind": "institutional-entity",
    "verification": "verified",
    "description": "Official University of Ilesa faculty identified on the official available-programmes page. Building and precise location information are not yet collected.",
    "faculty": "Faculty of Nursing Sciences",
    "department": null,
    "sourceIds": [
      "unilesa-admission-program"
    ],
    "position": null,
    "photographs": [],
    "landmarks": [],
    "accessibility": null
  },
  {
    "id": "faculty-of-basic-medical-sciences",
    "name": "Faculty of Basic Medical Sciences",
    "category": "Faculty",
    "kind": "institutional-entity",
    "verification": "verified",
    "description": "Official University of Ilesa faculty identified on the official available-programmes page. Building and precise location information are not yet collected.",
    "faculty": "Faculty of Basic Medical Sciences",
    "department": null,
    "sourceIds": [
      "unilesa-admission-program"
    ],
    "position": null,
    "photographs": [],
    "landmarks": [],
    "accessibility": null
  },
  {
    "id": "faculty-of-medical-laboratory-sciences",
    "name": "Faculty of Medical Laboratory Sciences",
    "category": "Faculty",
    "kind": "institutional-entity",
    "verification": "verified",
    "description": "Official University of Ilesa faculty identified on the official available-programmes page. Building and precise location information are not yet collected.",
    "faculty": "Faculty of Medical Laboratory Sciences",
    "department": null,
    "sourceIds": [
      "unilesa-admission-program"
    ],
    "position": null,
    "photographs": [],
    "landmarks": [],
    "accessibility": null
  },
  {
    "id": "faculty-of-science-laboratory-technology",
    "name": "Faculty of Science Laboratory Technology",
    "category": "Faculty",
    "kind": "institutional-entity",
    "verification": "verified",
    "description": "Official University of Ilesa faculty identified on the official available-programmes page. Building and precise location information are not yet collected.",
    "faculty": "Faculty of Science Laboratory Technology",
    "department": null,
    "sourceIds": [
      "unilesa-admission-program"
    ],
    "position": null,
    "photographs": [],
    "landmarks": [],
    "accessibility": null
  },
  {
    "id": "faculty-of-computing",
    "name": "Faculty of Computing",
    "category": "Faculty",
    "kind": "institutional-entity",
    "verification": "verified",
    "description": "Official University of Ilesa faculty identified on the official available-programmes page. Building and precise location information are not yet collected.",
    "faculty": "Faculty of Computing",
    "department": null,
    "sourceIds": [
      "unilesa-admission-program"
    ],
    "position": null,
    "photographs": [],
    "landmarks": [],
    "accessibility": null
  },
  {
    "id": "faculty-of-arts",
    "name": "Faculty of Arts",
    "category": "Faculty",
    "kind": "institutional-entity",
    "verification": "verified",
    "description": "Official University of Ilesa faculty identified on the official available-programmes page. Building and precise location information are not yet collected.",
    "faculty": "Faculty of Arts",
    "department": null,
    "sourceIds": [
      "unilesa-admission-program"
    ],
    "position": null,
    "photographs": [],
    "landmarks": [],
    "accessibility": null
  },
  {
    "id": "faculty-of-sciences",
    "name": "Faculty of Sciences",
    "category": "Faculty",
    "kind": "institutional-entity",
    "verification": "verified",
    "description": "Official University of Ilesa faculty identified on the official available-programmes page. Building and precise location information are not yet collected.",
    "faculty": "Faculty of Sciences",
    "department": null,
    "sourceIds": [
      "unilesa-admission-program"
    ],
    "position": null,
    "photographs": [],
    "landmarks": [],
    "accessibility": null
  },
  {
    "id": "faculty-of-social-and-management-sciences",
    "name": "Faculty of Social and Management Sciences",
    "category": "Faculty",
    "kind": "institutional-entity",
    "verification": "verified",
    "description": "Official University of Ilesa faculty identified on the official available-programmes page. Building and precise location information are not yet collected.",
    "faculty": "Faculty of Social and Management Sciences",
    "department": null,
    "sourceIds": [
      "unilesa-admission-program"
    ],
    "position": null,
    "photographs": [],
    "landmarks": [],
    "accessibility": null
  },
  {
    "id": "faculty-of-education",
    "name": "Faculty of Education",
    "category": "Faculty",
    "kind": "institutional-entity",
    "verification": "verified",
    "description": "Official University of Ilesa faculty identified on the official available-programmes page. Building and precise location information are not yet collected.",
    "faculty": "Faculty of Education",
    "department": null,
    "sourceIds": [
      "unilesa-admission-program"
    ],
    "position": null,
    "photographs": [],
    "landmarks": [],
    "accessibility": null
  },
  {
    "id": "faculty-of-agriculture",
    "name": "Faculty of Agriculture",
    "category": "Faculty",
    "kind": "institutional-entity",
    "verification": "verified",
    "description": "Official University of Ilesa faculty identified on the official available-programmes page. Building and precise location information are not yet collected.",
    "faculty": "Faculty of Agriculture",
    "department": null,
    "sourceIds": [
      "unilesa-admission-program"
    ],
    "position": null,
    "photographs": [],
    "landmarks": [],
    "accessibility": null
  },
  {
    "id": "faculty-of-law",
    "name": "Faculty of Law",
    "category": "Faculty",
    "kind": "institutional-entity",
    "verification": "verified",
    "description": "Official University of Ilesa faculty identified on the official available-programmes page. Building and precise location information are not yet collected.",
    "faculty": "Faculty of Law",
    "department": null,
    "sourceIds": [
      "unilesa-admission-program"
    ],
    "position": null,
    "photographs": [],
    "landmarks": [],
    "accessibility": null
  },
  {
    "id": "department-of-pharmacology",
    "name": "Department of Pharmacology",
    "category": "Department",
    "kind": "institutional-entity",
    "verification": "candidate",
    "description": "The department identified by the existing NIPSA chapter website. Independent official-source verification is pending. Its name does not establish a separate building or its position.",
    "faculty": "Faculty of Basic Medical Sciences",
    "department": "Department of Pharmacology",
    "sourceIds": [
      "university-official",
      "nipsa-about",
      "unilesa-admission-program"
    ],
    "position": null,
    "photographs": [],
    "landmarks": [],
    "accessibility": null
  },
  {
    "id": "nursing-sciences",
    "name": "Nursing Sciences",
    "category": "Department",
    "kind": "institutional-entity",
    "verification": "verified",
    "description": "Officially listed undergraduate programme under Faculty of Nursing Sciences. Departmental status and physical location are not claimed.",
    "faculty": "Faculty of Nursing Sciences",
    "department": "Nursing Sciences",
    "sourceIds": [
      "unilesa-admission-program"
    ],
    "position": null,
    "photographs": [],
    "landmarks": [],
    "accessibility": null,
    "qualification": "B.N.Sc.",
    "programmeOptions": null
  },
  {
    "id": "anatomy",
    "name": "Anatomy",
    "category": "Department",
    "kind": "institutional-entity",
    "verification": "verified",
    "description": "Officially listed undergraduate programme under Faculty of Basic Medical Sciences. Departmental status and physical location are not claimed.",
    "faculty": "Faculty of Basic Medical Sciences",
    "department": "Anatomy",
    "sourceIds": [
      "unilesa-admission-program"
    ],
    "position": null,
    "photographs": [],
    "landmarks": [],
    "accessibility": null,
    "qualification": "B.Sc.",
    "programmeOptions": null
  },
  {
    "id": "physiology",
    "name": "Physiology",
    "category": "Department",
    "kind": "institutional-entity",
    "verification": "verified",
    "description": "Officially listed undergraduate programme under Faculty of Basic Medical Sciences. Departmental status and physical location are not claimed.",
    "faculty": "Faculty of Basic Medical Sciences",
    "department": "Physiology",
    "sourceIds": [
      "unilesa-admission-program"
    ],
    "position": null,
    "photographs": [],
    "landmarks": [],
    "accessibility": null,
    "qualification": "B.Sc.",
    "programmeOptions": null
  },
  {
    "id": "health-information-management",
    "name": "Health Information Management",
    "category": "Department",
    "kind": "institutional-entity",
    "verification": "verified",
    "description": "Officially listed undergraduate programme under Faculty of Basic Medical Sciences. Departmental status and physical location are not claimed.",
    "faculty": "Faculty of Basic Medical Sciences",
    "department": "Health Information Management",
    "sourceIds": [
      "unilesa-admission-program"
    ],
    "position": null,
    "photographs": [],
    "landmarks": [],
    "accessibility": null,
    "qualification": "B.HIM.",
    "programmeOptions": null
  },
  {
    "id": "radiography",
    "name": "Radiography",
    "category": "Department",
    "kind": "institutional-entity",
    "verification": "verified",
    "description": "Officially listed undergraduate programme under Faculty of Basic Medical Sciences. Departmental status and physical location are not claimed.",
    "faculty": "Faculty of Basic Medical Sciences",
    "department": "Radiography",
    "sourceIds": [
      "unilesa-admission-program"
    ],
    "position": null,
    "photographs": [],
    "landmarks": [],
    "accessibility": null,
    "qualification": "B.Rad.",
    "programmeOptions": null
  },
  {
    "id": "human-nutrition-and-dietetics",
    "name": "Human Nutrition and Dietetics",
    "category": "Department",
    "kind": "institutional-entity",
    "verification": "verified",
    "description": "Officially listed undergraduate programme under Faculty of Basic Medical Sciences. Departmental status and physical location are not claimed.",
    "faculty": "Faculty of Basic Medical Sciences",
    "department": "Human Nutrition and Dietetics",
    "sourceIds": [
      "unilesa-admission-program"
    ],
    "position": null,
    "photographs": [],
    "landmarks": [],
    "accessibility": null,
    "qualification": "B.Sc.",
    "programmeOptions": null
  },
  {
    "id": "information-technology-and-health-informatics",
    "name": "Information Technology and Health Informatics",
    "category": "Department",
    "kind": "institutional-entity",
    "verification": "verified",
    "description": "Officially listed undergraduate programme under Faculty of Basic Medical Sciences. Departmental status and physical location are not claimed.",
    "faculty": "Faculty of Basic Medical Sciences",
    "department": "Information Technology and Health Informatics",
    "sourceIds": [
      "unilesa-admission-program"
    ],
    "position": null,
    "photographs": [],
    "landmarks": [],
    "accessibility": null,
    "qualification": "B.Sc.",
    "programmeOptions": null
  },
  {
    "id": "dental-technology",
    "name": "Dental Technology",
    "category": "Department",
    "kind": "institutional-entity",
    "verification": "verified",
    "description": "Officially listed undergraduate programme under Faculty of Basic Medical Sciences. Departmental status and physical location are not claimed.",
    "faculty": "Faculty of Basic Medical Sciences",
    "department": "Dental Technology",
    "sourceIds": [
      "unilesa-admission-program"
    ],
    "position": null,
    "photographs": [],
    "landmarks": [],
    "accessibility": null,
    "qualification": "B.Sc.",
    "programmeOptions": null
  },
  {
    "id": "medical-laboratory-science",
    "name": "Medical Laboratory Science",
    "category": "Department",
    "kind": "institutional-entity",
    "verification": "verified",
    "description": "Officially listed undergraduate programme under Faculty of Medical Laboratory Sciences. Departmental status and physical location are not claimed.",
    "faculty": "Faculty of Medical Laboratory Sciences",
    "department": "Medical Laboratory Science",
    "sourceIds": [
      "unilesa-admission-program"
    ],
    "position": null,
    "photographs": [],
    "landmarks": [],
    "accessibility": null,
    "qualification": "B.MLS.",
    "programmeOptions": null
  },
  {
    "id": "science-laboratory-technology",
    "name": "Science Laboratory Technology",
    "category": "Department",
    "kind": "institutional-entity",
    "verification": "verified",
    "description": "Officially listed Science Laboratory Technology programme options: Microbiology, Biotechnology, Biochemistry, Chemistry, Physics with Electronics. Option status is retained as programme information, not as separate departments.",
    "faculty": "Faculty of Science Laboratory Technology",
    "department": "Science Laboratory Technology",
    "sourceIds": [
      "unilesa-admission-program"
    ],
    "position": null,
    "photographs": [],
    "landmarks": [],
    "accessibility": null,
    "qualification": "B.Sc.",
    "programmeOptions": [
      "Microbiology",
      "Biotechnology",
      "Biochemistry",
      "Chemistry",
      "Physics with Electronics"
    ]
  },
  {
    "id": "computer-science",
    "name": "Computer Science",
    "category": "Department",
    "kind": "institutional-entity",
    "verification": "verified",
    "description": "Officially listed undergraduate programme under Faculty of Computing. Departmental status and physical location are not claimed.",
    "faculty": "Faculty of Computing",
    "department": "Computer Science",
    "sourceIds": [
      "unilesa-admission-program"
    ],
    "position": null,
    "photographs": [],
    "landmarks": [],
    "accessibility": null,
    "qualification": "B.Sc.",
    "programmeOptions": null
  },
  {
    "id": "cybersecurity",
    "name": "Cybersecurity",
    "category": "Department",
    "kind": "institutional-entity",
    "verification": "verified",
    "description": "Officially listed undergraduate programme under Faculty of Computing. Departmental status and physical location are not claimed.",
    "faculty": "Faculty of Computing",
    "department": "Cybersecurity",
    "sourceIds": [
      "unilesa-admission-program"
    ],
    "position": null,
    "photographs": [],
    "landmarks": [],
    "accessibility": null,
    "qualification": "B.Sc.",
    "programmeOptions": null
  },
  {
    "id": "software-engineering",
    "name": "Software Engineering",
    "category": "Department",
    "kind": "institutional-entity",
    "verification": "verified",
    "description": "Officially listed undergraduate programme under Faculty of Computing. Departmental status and physical location are not claimed.",
    "faculty": "Faculty of Computing",
    "department": "Software Engineering",
    "sourceIds": [
      "unilesa-admission-program"
    ],
    "position": null,
    "photographs": [],
    "landmarks": [],
    "accessibility": null,
    "qualification": "B.Sc.",
    "programmeOptions": null
  },
  {
    "id": "information-and-communication-technology",
    "name": "Information and Communication Technology",
    "category": "Department",
    "kind": "institutional-entity",
    "verification": "verified",
    "description": "Officially listed undergraduate programme under Faculty of Computing. Departmental status and physical location are not claimed.",
    "faculty": "Faculty of Computing",
    "department": "Information and Communication Technology",
    "sourceIds": [
      "unilesa-admission-program"
    ],
    "position": null,
    "photographs": [],
    "landmarks": [],
    "accessibility": null,
    "qualification": "B.Sc.",
    "programmeOptions": null
  },
  {
    "id": "data-science",
    "name": "Data Science",
    "category": "Department",
    "kind": "institutional-entity",
    "verification": "verified",
    "description": "Officially listed undergraduate programme under Faculty of Computing. Departmental status and physical location are not claimed.",
    "faculty": "Faculty of Computing",
    "department": "Data Science",
    "sourceIds": [
      "unilesa-admission-program"
    ],
    "position": null,
    "photographs": [],
    "landmarks": [],
    "accessibility": null,
    "qualification": "B.Sc.",
    "programmeOptions": null
  },
  {
    "id": "history-and-international-studies",
    "name": "History and International Studies",
    "category": "Department",
    "kind": "institutional-entity",
    "verification": "verified",
    "description": "Officially listed undergraduate programme under Faculty of Arts. Departmental status and physical location are not claimed.",
    "faculty": "Faculty of Arts",
    "department": "History and International Studies",
    "sourceIds": [
      "unilesa-admission-program"
    ],
    "position": null,
    "photographs": [],
    "landmarks": [],
    "accessibility": null,
    "qualification": "B.A.",
    "programmeOptions": null
  },
  {
    "id": "linguistics",
    "name": "Linguistics",
    "category": "Department",
    "kind": "institutional-entity",
    "verification": "verified",
    "description": "Officially listed undergraduate programme under Faculty of Arts. Departmental status and physical location are not claimed.",
    "faculty": "Faculty of Arts",
    "department": "Linguistics",
    "sourceIds": [
      "unilesa-admission-program"
    ],
    "position": null,
    "photographs": [],
    "landmarks": [],
    "accessibility": null,
    "qualification": "B.A.",
    "programmeOptions": null
  },
  {
    "id": "music",
    "name": "Music",
    "category": "Department",
    "kind": "institutional-entity",
    "verification": "verified",
    "description": "Officially listed undergraduate programme under Faculty of Arts. Departmental status and physical location are not claimed.",
    "faculty": "Faculty of Arts",
    "department": "Music",
    "sourceIds": [
      "unilesa-admission-program"
    ],
    "position": null,
    "photographs": [],
    "landmarks": [],
    "accessibility": null,
    "qualification": "B.A.",
    "programmeOptions": null
  },
  {
    "id": "english-language",
    "name": "English Language",
    "category": "Department",
    "kind": "institutional-entity",
    "verification": "verified",
    "description": "Officially listed undergraduate programme under Faculty of Arts. Departmental status and physical location are not claimed.",
    "faculty": "Faculty of Arts",
    "department": "English Language",
    "sourceIds": [
      "unilesa-admission-program"
    ],
    "position": null,
    "photographs": [],
    "landmarks": [],
    "accessibility": null,
    "qualification": "B.A.",
    "programmeOptions": null
  },
  {
    "id": "yoruba",
    "name": "Yoruba",
    "category": "Department",
    "kind": "institutional-entity",
    "verification": "verified",
    "description": "Officially listed undergraduate programme under Faculty of Arts. Departmental status and physical location are not claimed.",
    "faculty": "Faculty of Arts",
    "department": "Yoruba",
    "sourceIds": [
      "unilesa-admission-program"
    ],
    "position": null,
    "photographs": [],
    "landmarks": [],
    "accessibility": null,
    "qualification": "B.A.",
    "programmeOptions": null
  },
  {
    "id": "christian-religious-studies",
    "name": "Christian Religious Studies",
    "category": "Department",
    "kind": "institutional-entity",
    "verification": "verified",
    "description": "Officially listed undergraduate programme under Faculty of Arts. Departmental status and physical location are not claimed.",
    "faculty": "Faculty of Arts",
    "department": "Christian Religious Studies",
    "sourceIds": [
      "unilesa-admission-program"
    ],
    "position": null,
    "photographs": [],
    "landmarks": [],
    "accessibility": null,
    "qualification": "B.A.",
    "programmeOptions": null
  },
  {
    "id": "islamic-studies",
    "name": "Islamic Studies",
    "category": "Department",
    "kind": "institutional-entity",
    "verification": "verified",
    "description": "Officially listed undergraduate programme under Faculty of Arts. Departmental status and physical location are not claimed.",
    "faculty": "Faculty of Arts",
    "department": "Islamic Studies",
    "sourceIds": [
      "unilesa-admission-program"
    ],
    "position": null,
    "photographs": [],
    "landmarks": [],
    "accessibility": null,
    "qualification": "B.A.",
    "programmeOptions": null
  },
  {
    "id": "theatre-arts",
    "name": "Theatre Arts",
    "category": "Department",
    "kind": "institutional-entity",
    "verification": "verified",
    "description": "Officially listed undergraduate programme under Faculty of Arts. Departmental status and physical location are not claimed.",
    "faculty": "Faculty of Arts",
    "department": "Theatre Arts",
    "sourceIds": [
      "unilesa-admission-program"
    ],
    "position": null,
    "photographs": [],
    "landmarks": [],
    "accessibility": null,
    "qualification": "B.A.",
    "programmeOptions": null
  },
  {
    "id": "arabic-studies",
    "name": "Arabic Studies",
    "category": "Department",
    "kind": "institutional-entity",
    "verification": "verified",
    "description": "Officially listed undergraduate programme under Faculty of Arts. Departmental status and physical location are not claimed.",
    "faculty": "Faculty of Arts",
    "department": "Arabic Studies",
    "sourceIds": [
      "unilesa-admission-program"
    ],
    "position": null,
    "photographs": [],
    "landmarks": [],
    "accessibility": null,
    "qualification": "B.A.",
    "programmeOptions": null
  },
  {
    "id": "microbiology",
    "name": "Microbiology",
    "category": "Department",
    "kind": "institutional-entity",
    "verification": "verified",
    "description": "Officially listed undergraduate programme under Faculty of Sciences. Departmental status and physical location are not claimed.",
    "faculty": "Faculty of Sciences",
    "department": "Microbiology",
    "sourceIds": [
      "unilesa-admission-program"
    ],
    "position": null,
    "photographs": [],
    "landmarks": [],
    "accessibility": null,
    "qualification": "B.Sc.",
    "programmeOptions": null
  },
  {
    "id": "biochemistry",
    "name": "Biochemistry",
    "category": "Department",
    "kind": "institutional-entity",
    "verification": "verified",
    "description": "Officially listed undergraduate programme under Faculty of Sciences. Departmental status and physical location are not claimed.",
    "faculty": "Faculty of Sciences",
    "department": "Biochemistry",
    "sourceIds": [
      "unilesa-admission-program"
    ],
    "position": null,
    "photographs": [],
    "landmarks": [],
    "accessibility": null,
    "qualification": "B.Sc.",
    "programmeOptions": null
  },
  {
    "id": "industrial-chemistry",
    "name": "Industrial Chemistry",
    "category": "Department",
    "kind": "institutional-entity",
    "verification": "verified",
    "description": "Officially listed undergraduate programme under Faculty of Sciences. Departmental status and physical location are not claimed.",
    "faculty": "Faculty of Sciences",
    "department": "Industrial Chemistry",
    "sourceIds": [
      "unilesa-admission-program"
    ],
    "position": null,
    "photographs": [],
    "landmarks": [],
    "accessibility": null,
    "qualification": "B.Sc.",
    "programmeOptions": null
  },
  {
    "id": "mathematics",
    "name": "Mathematics",
    "category": "Department",
    "kind": "institutional-entity",
    "verification": "verified",
    "description": "Officially listed undergraduate programme under Faculty of Sciences. Departmental status and physical location are not claimed.",
    "faculty": "Faculty of Sciences",
    "department": "Mathematics",
    "sourceIds": [
      "unilesa-admission-program"
    ],
    "position": null,
    "photographs": [],
    "landmarks": [],
    "accessibility": null,
    "qualification": "B.Sc.",
    "programmeOptions": null
  },
  {
    "id": "physics-and-electronics",
    "name": "Physics and Electronics",
    "category": "Department",
    "kind": "institutional-entity",
    "verification": "verified",
    "description": "Officially listed undergraduate programme under Faculty of Sciences. Departmental status and physical location are not claimed.",
    "faculty": "Faculty of Sciences",
    "department": "Physics and Electronics",
    "sourceIds": [
      "unilesa-admission-program"
    ],
    "position": null,
    "photographs": [],
    "landmarks": [],
    "accessibility": null,
    "qualification": "B.Sc.",
    "programmeOptions": null
  },
  {
    "id": "biology",
    "name": "Biology",
    "category": "Department",
    "kind": "institutional-entity",
    "verification": "verified",
    "description": "Officially listed undergraduate programme under Faculty of Sciences. Departmental status and physical location are not claimed.",
    "faculty": "Faculty of Sciences",
    "department": "Biology",
    "sourceIds": [
      "unilesa-admission-program"
    ],
    "position": null,
    "photographs": [],
    "landmarks": [],
    "accessibility": null,
    "qualification": "B.Sc.",
    "programmeOptions": null
  },
  {
    "id": "geology-and-mining",
    "name": "Geology and Mining",
    "category": "Department",
    "kind": "institutional-entity",
    "verification": "verified",
    "description": "Officially listed undergraduate programme under Faculty of Sciences. Departmental status and physical location are not claimed.",
    "faculty": "Faculty of Sciences",
    "department": "Geology and Mining",
    "sourceIds": [
      "unilesa-admission-program"
    ],
    "position": null,
    "photographs": [],
    "landmarks": [],
    "accessibility": null,
    "qualification": "B.Sc.",
    "programmeOptions": null
  },
  {
    "id": "brewing-science",
    "name": "Brewing Science",
    "category": "Department",
    "kind": "institutional-entity",
    "verification": "verified",
    "description": "Officially listed undergraduate programme under Faculty of Sciences. Departmental status and physical location are not claimed.",
    "faculty": "Faculty of Sciences",
    "department": "Brewing Science",
    "sourceIds": [
      "unilesa-admission-program"
    ],
    "position": null,
    "photographs": [],
    "landmarks": [],
    "accessibility": null,
    "qualification": "B.Sc.",
    "programmeOptions": null
  },
  {
    "id": "environmental-management",
    "name": "Environmental Management",
    "category": "Department",
    "kind": "institutional-entity",
    "verification": "verified",
    "description": "Officially listed undergraduate programme under Faculty of Sciences. Departmental status and physical location are not claimed.",
    "faculty": "Faculty of Sciences",
    "department": "Environmental Management",
    "sourceIds": [
      "unilesa-admission-program"
    ],
    "position": null,
    "photographs": [],
    "landmarks": [],
    "accessibility": null,
    "qualification": "B.Sc.",
    "programmeOptions": null
  },
  {
    "id": "economics",
    "name": "Economics",
    "category": "Department",
    "kind": "institutional-entity",
    "verification": "verified",
    "description": "Officially listed undergraduate programme under Faculty of Social and Management Sciences. Departmental status and physical location are not claimed.",
    "faculty": "Faculty of Social and Management Sciences",
    "department": "Economics",
    "sourceIds": [
      "unilesa-admission-program"
    ],
    "position": null,
    "photographs": [],
    "landmarks": [],
    "accessibility": null,
    "qualification": "B.Sc.",
    "programmeOptions": null
  },
  {
    "id": "accounting",
    "name": "Accounting",
    "category": "Department",
    "kind": "institutional-entity",
    "verification": "verified",
    "description": "Officially listed undergraduate programme under Faculty of Social and Management Sciences. Departmental status and physical location are not claimed.",
    "faculty": "Faculty of Social and Management Sciences",
    "department": "Accounting",
    "sourceIds": [
      "unilesa-admission-program"
    ],
    "position": null,
    "photographs": [],
    "landmarks": [],
    "accessibility": null,
    "qualification": "B.Sc.",
    "programmeOptions": null
  },
  {
    "id": "business-administration",
    "name": "Business Administration",
    "category": "Department",
    "kind": "institutional-entity",
    "verification": "verified",
    "description": "Officially listed undergraduate programme under Faculty of Social and Management Sciences. Departmental status and physical location are not claimed.",
    "faculty": "Faculty of Social and Management Sciences",
    "department": "Business Administration",
    "sourceIds": [
      "unilesa-admission-program"
    ],
    "position": null,
    "photographs": [],
    "landmarks": [],
    "accessibility": null,
    "qualification": "B.Sc.",
    "programmeOptions": null
  },
  {
    "id": "political-science",
    "name": "Political Science",
    "category": "Department",
    "kind": "institutional-entity",
    "verification": "verified",
    "description": "Officially listed undergraduate programme under Faculty of Social and Management Sciences. Departmental status and physical location are not claimed.",
    "faculty": "Faculty of Social and Management Sciences",
    "department": "Political Science",
    "sourceIds": [
      "unilesa-admission-program"
    ],
    "position": null,
    "photographs": [],
    "landmarks": [],
    "accessibility": null,
    "qualification": "B.Sc.",
    "programmeOptions": null
  },
  {
    "id": "sociology",
    "name": "Sociology",
    "category": "Department",
    "kind": "institutional-entity",
    "verification": "verified",
    "description": "Officially listed undergraduate programme under Faculty of Social and Management Sciences. Departmental status and physical location are not claimed.",
    "faculty": "Faculty of Social and Management Sciences",
    "department": "Sociology",
    "sourceIds": [
      "unilesa-admission-program"
    ],
    "position": null,
    "photographs": [],
    "landmarks": [],
    "accessibility": null,
    "qualification": "B.Sc.",
    "programmeOptions": null
  },
  {
    "id": "psychology",
    "name": "Psychology",
    "category": "Department",
    "kind": "institutional-entity",
    "verification": "verified",
    "description": "Officially listed undergraduate programme under Faculty of Social and Management Sciences. Departmental status and physical location are not claimed.",
    "faculty": "Faculty of Social and Management Sciences",
    "department": "Psychology",
    "sourceIds": [
      "unilesa-admission-program"
    ],
    "position": null,
    "photographs": [],
    "landmarks": [],
    "accessibility": null,
    "qualification": "B.Sc.",
    "programmeOptions": null
  },
  {
    "id": "criminology-and-security-studies",
    "name": "Criminology and Security Studies",
    "category": "Department",
    "kind": "institutional-entity",
    "verification": "verified",
    "description": "Officially listed undergraduate programme under Faculty of Social and Management Sciences. Departmental status and physical location are not claimed.",
    "faculty": "Faculty of Social and Management Sciences",
    "department": "Criminology and Security Studies",
    "sourceIds": [
      "unilesa-admission-program"
    ],
    "position": null,
    "photographs": [],
    "landmarks": [],
    "accessibility": null,
    "qualification": "B.Sc.",
    "programmeOptions": null
  },
  {
    "id": "tourism-and-hospitality",
    "name": "Tourism and Hospitality",
    "category": "Department",
    "kind": "institutional-entity",
    "verification": "verified",
    "description": "Officially listed undergraduate programme under Faculty of Social and Management Sciences. Departmental status and physical location are not claimed.",
    "faculty": "Faculty of Social and Management Sciences",
    "department": "Tourism and Hospitality",
    "sourceIds": [
      "unilesa-admission-program"
    ],
    "position": null,
    "photographs": [],
    "landmarks": [],
    "accessibility": null,
    "qualification": "B.Sc.",
    "programmeOptions": null
  },
  {
    "id": "transport-planning-and-logistics",
    "name": "Transport Planning and Logistics",
    "category": "Department",
    "kind": "institutional-entity",
    "verification": "verified",
    "description": "Officially listed undergraduate programme under Faculty of Social and Management Sciences. Departmental status and physical location are not claimed.",
    "faculty": "Faculty of Social and Management Sciences",
    "department": "Transport Planning and Logistics",
    "sourceIds": [
      "unilesa-admission-program"
    ],
    "position": null,
    "photographs": [],
    "landmarks": [],
    "accessibility": null,
    "qualification": "B.Sc.",
    "programmeOptions": null
  },
  {
    "id": "public-administration",
    "name": "Public Administration",
    "category": "Department",
    "kind": "institutional-entity",
    "verification": "verified",
    "description": "Officially listed undergraduate programme under Faculty of Social and Management Sciences. Departmental status and physical location are not claimed.",
    "faculty": "Faculty of Social and Management Sciences",
    "department": "Public Administration",
    "sourceIds": [
      "unilesa-admission-program"
    ],
    "position": null,
    "photographs": [],
    "landmarks": [],
    "accessibility": null,
    "qualification": "B.Sc.",
    "programmeOptions": null
  },
  {
    "id": "marketing",
    "name": "Marketing",
    "category": "Department",
    "kind": "institutional-entity",
    "verification": "verified",
    "description": "Officially listed undergraduate programme under Faculty of Social and Management Sciences. Departmental status and physical location are not claimed.",
    "faculty": "Faculty of Social and Management Sciences",
    "department": "Marketing",
    "sourceIds": [
      "unilesa-admission-program"
    ],
    "position": null,
    "photographs": [],
    "landmarks": [],
    "accessibility": null,
    "qualification": "B.Sc.",
    "programmeOptions": null
  },
  {
    "id": "entrepreneurship",
    "name": "Entrepreneurship",
    "category": "Department",
    "kind": "institutional-entity",
    "verification": "verified",
    "description": "Officially listed undergraduate programme under Faculty of Social and Management Sciences. Departmental status and physical location are not claimed.",
    "faculty": "Faculty of Social and Management Sciences",
    "department": "Entrepreneurship",
    "sourceIds": [
      "unilesa-admission-program"
    ],
    "position": null,
    "photographs": [],
    "landmarks": [],
    "accessibility": null,
    "qualification": "B.Sc.",
    "programmeOptions": null
  },
  {
    "id": "computer-science-education",
    "name": "Computer Science Education",
    "category": "Department",
    "kind": "institutional-entity",
    "verification": "verified",
    "description": "Officially listed undergraduate programme under Faculty of Education. Departmental status and physical location are not claimed.",
    "faculty": "Faculty of Education",
    "department": "Computer Science Education",
    "sourceIds": [
      "unilesa-admission-program"
    ],
    "position": null,
    "photographs": [],
    "landmarks": [],
    "accessibility": null,
    "qualification": "B.Sc.Ed.",
    "programmeOptions": null
  },
  {
    "id": "integrated-science-education",
    "name": "Integrated Science Education",
    "category": "Department",
    "kind": "institutional-entity",
    "verification": "verified",
    "description": "Officially listed undergraduate programme under Faculty of Education. Departmental status and physical location are not claimed.",
    "faculty": "Faculty of Education",
    "department": "Integrated Science Education",
    "sourceIds": [
      "unilesa-admission-program"
    ],
    "position": null,
    "photographs": [],
    "landmarks": [],
    "accessibility": null,
    "qualification": "B.Sc.Ed.",
    "programmeOptions": null
  },
  {
    "id": "adult-and-continuing-education",
    "name": "Adult and Continuing Education",
    "category": "Department",
    "kind": "institutional-entity",
    "verification": "verified",
    "description": "Officially listed undergraduate programme under Faculty of Education. Departmental status and physical location are not claimed.",
    "faculty": "Faculty of Education",
    "department": "Adult and Continuing Education",
    "sourceIds": [
      "unilesa-admission-program"
    ],
    "position": null,
    "photographs": [],
    "landmarks": [],
    "accessibility": null,
    "qualification": "B.Ed.",
    "programmeOptions": null
  },
  {
    "id": "english-language-education",
    "name": "English Language Education",
    "category": "Department",
    "kind": "institutional-entity",
    "verification": "verified",
    "description": "Officially listed undergraduate programme under Faculty of Education. Departmental status and physical location are not claimed.",
    "faculty": "Faculty of Education",
    "department": "English Language Education",
    "sourceIds": [
      "unilesa-admission-program"
    ],
    "position": null,
    "photographs": [],
    "landmarks": [],
    "accessibility": null,
    "qualification": "B.A.Ed.",
    "programmeOptions": null
  },
  {
    "id": "social-studies",
    "name": "Social Studies",
    "category": "Department",
    "kind": "institutional-entity",
    "verification": "verified",
    "description": "Officially listed undergraduate programme under Faculty of Education. Departmental status and physical location are not claimed.",
    "faculty": "Faculty of Education",
    "department": "Social Studies",
    "sourceIds": [
      "unilesa-admission-program"
    ],
    "position": null,
    "photographs": [],
    "landmarks": [],
    "accessibility": null,
    "qualification": "B.Ed.",
    "programmeOptions": null
  },
  {
    "id": "economics-education",
    "name": "Economics Education",
    "category": "Department",
    "kind": "institutional-entity",
    "verification": "verified",
    "description": "Officially listed undergraduate programme under Faculty of Education. Departmental status and physical location are not claimed.",
    "faculty": "Faculty of Education",
    "department": "Economics Education",
    "sourceIds": [
      "unilesa-admission-program"
    ],
    "position": null,
    "photographs": [],
    "landmarks": [],
    "accessibility": null,
    "qualification": "B.Sc.Ed.",
    "programmeOptions": null
  },
  {
    "id": "political-science-education",
    "name": "Political Science Education",
    "category": "Department",
    "kind": "institutional-entity",
    "verification": "verified",
    "description": "Officially listed undergraduate programme under Faculty of Education. Departmental status and physical location are not claimed.",
    "faculty": "Faculty of Education",
    "department": "Political Science Education",
    "sourceIds": [
      "unilesa-admission-program"
    ],
    "position": null,
    "photographs": [],
    "landmarks": [],
    "accessibility": null,
    "qualification": "B.Sc.Ed.",
    "programmeOptions": null
  },
  {
    "id": "guidance-and-counselling",
    "name": "Guidance and Counselling",
    "category": "Department",
    "kind": "institutional-entity",
    "verification": "verified",
    "description": "Officially listed undergraduate programme under Faculty of Education. Departmental status and physical location are not claimed.",
    "faculty": "Faculty of Education",
    "department": "Guidance and Counselling",
    "sourceIds": [
      "unilesa-admission-program"
    ],
    "position": null,
    "photographs": [],
    "landmarks": [],
    "accessibility": null,
    "qualification": "B.Ed.",
    "programmeOptions": null
  },
  {
    "id": "educational-management",
    "name": "Educational Management",
    "category": "Department",
    "kind": "institutional-entity",
    "verification": "verified",
    "description": "Officially listed undergraduate programme under Faculty of Education. Departmental status and physical location are not claimed.",
    "faculty": "Faculty of Education",
    "department": "Educational Management",
    "sourceIds": [
      "unilesa-admission-program"
    ],
    "position": null,
    "photographs": [],
    "landmarks": [],
    "accessibility": null,
    "qualification": "B.Ed.",
    "programmeOptions": null
  },
  {
    "id": "agricultural-science-education",
    "name": "Agricultural Science Education",
    "category": "Department",
    "kind": "institutional-entity",
    "verification": "verified",
    "description": "Officially listed undergraduate programme under Faculty of Education. Departmental status and physical location are not claimed.",
    "faculty": "Faculty of Education",
    "department": "Agricultural Science Education",
    "sourceIds": [
      "unilesa-admission-program"
    ],
    "position": null,
    "photographs": [],
    "landmarks": [],
    "accessibility": null,
    "qualification": "B.Sc.Ed.",
    "programmeOptions": null
  },
  {
    "id": "business-education",
    "name": "Business Education",
    "category": "Department",
    "kind": "institutional-entity",
    "verification": "verified",
    "description": "Officially listed undergraduate programme under Faculty of Education. Departmental status and physical location are not claimed.",
    "faculty": "Faculty of Education",
    "department": "Business Education",
    "sourceIds": [
      "unilesa-admission-program"
    ],
    "position": null,
    "photographs": [],
    "landmarks": [],
    "accessibility": null,
    "qualification": "B.A.Ed.",
    "programmeOptions": null
  },
  {
    "id": "early-childhood-education",
    "name": "Early Childhood Education",
    "category": "Department",
    "kind": "institutional-entity",
    "verification": "verified",
    "description": "Officially listed undergraduate programme under Faculty of Education. Departmental status and physical location are not claimed.",
    "faculty": "Faculty of Education",
    "department": "Early Childhood Education",
    "sourceIds": [
      "unilesa-admission-program"
    ],
    "position": null,
    "photographs": [],
    "landmarks": [],
    "accessibility": null,
    "qualification": "B.Ed.",
    "programmeOptions": null
  },
  {
    "id": "special-education",
    "name": "Special Education",
    "category": "Department",
    "kind": "institutional-entity",
    "verification": "verified",
    "description": "Officially listed undergraduate programme under Faculty of Education. Departmental status and physical location are not claimed.",
    "faculty": "Faculty of Education",
    "department": "Special Education",
    "sourceIds": [
      "unilesa-admission-program"
    ],
    "position": null,
    "photographs": [],
    "landmarks": [],
    "accessibility": null,
    "qualification": "B.Ed.",
    "programmeOptions": null
  },
  {
    "id": "entrepreneurship-education",
    "name": "Entrepreneurship Education",
    "category": "Department",
    "kind": "institutional-entity",
    "verification": "verified",
    "description": "Officially listed undergraduate programme under Faculty of Education. Departmental status and physical location are not claimed.",
    "faculty": "Faculty of Education",
    "department": "Entrepreneurship Education",
    "sourceIds": [
      "unilesa-admission-program"
    ],
    "position": null,
    "photographs": [],
    "landmarks": [],
    "accessibility": null,
    "qualification": "B.Ed.",
    "programmeOptions": null
  },
  {
    "id": "agricultural-economics",
    "name": "Agricultural Economics",
    "category": "Department",
    "kind": "institutional-entity",
    "verification": "verified",
    "description": "Officially listed undergraduate programme under Faculty of Agriculture. Departmental status and physical location are not claimed.",
    "faculty": "Faculty of Agriculture",
    "department": "Agricultural Economics",
    "sourceIds": [
      "unilesa-admission-program"
    ],
    "position": null,
    "photographs": [],
    "landmarks": [],
    "accessibility": null,
    "qualification": "B.Agric.",
    "programmeOptions": null
  },
  {
    "id": "agribusiness",
    "name": "Agribusiness",
    "category": "Department",
    "kind": "institutional-entity",
    "verification": "verified",
    "description": "Officially listed undergraduate programme under Faculty of Agriculture. Departmental status and physical location are not claimed.",
    "faculty": "Faculty of Agriculture",
    "department": "Agribusiness",
    "sourceIds": [
      "unilesa-admission-program"
    ],
    "position": null,
    "photographs": [],
    "landmarks": [],
    "accessibility": null,
    "qualification": "B.Agric.",
    "programmeOptions": null
  },
  {
    "id": "animal-science",
    "name": "Animal Science",
    "category": "Department",
    "kind": "institutional-entity",
    "verification": "verified",
    "description": "Officially listed undergraduate programme under Faculty of Agriculture. Departmental status and physical location are not claimed.",
    "faculty": "Faculty of Agriculture",
    "department": "Animal Science",
    "sourceIds": [
      "unilesa-admission-program"
    ],
    "position": null,
    "photographs": [],
    "landmarks": [],
    "accessibility": null,
    "qualification": "B.Agric.",
    "programmeOptions": null
  },
  {
    "id": "crop-science",
    "name": "Crop Science",
    "category": "Department",
    "kind": "institutional-entity",
    "verification": "verified",
    "description": "Officially listed undergraduate programme under Faculty of Agriculture. Departmental status and physical location are not claimed.",
    "faculty": "Faculty of Agriculture",
    "department": "Crop Science",
    "sourceIds": [
      "unilesa-admission-program"
    ],
    "position": null,
    "photographs": [],
    "landmarks": [],
    "accessibility": null,
    "qualification": "B.Agric.",
    "programmeOptions": null
  },
  {
    "id": "soil-science",
    "name": "Soil Science",
    "category": "Department",
    "kind": "institutional-entity",
    "verification": "verified",
    "description": "Officially listed undergraduate programme under Faculty of Agriculture. Departmental status and physical location are not claimed.",
    "faculty": "Faculty of Agriculture",
    "department": "Soil Science",
    "sourceIds": [
      "unilesa-admission-program"
    ],
    "position": null,
    "photographs": [],
    "landmarks": [],
    "accessibility": null,
    "qualification": "B.Agric.",
    "programmeOptions": null
  },
  {
    "id": "fisheries-and-aquaculture",
    "name": "Fisheries and Aquaculture",
    "category": "Department",
    "kind": "institutional-entity",
    "verification": "verified",
    "description": "Officially listed undergraduate programme under Faculty of Agriculture. Departmental status and physical location are not claimed.",
    "faculty": "Faculty of Agriculture",
    "department": "Fisheries and Aquaculture",
    "sourceIds": [
      "unilesa-admission-program"
    ],
    "position": null,
    "photographs": [],
    "landmarks": [],
    "accessibility": null,
    "qualification": "B.Sc.",
    "programmeOptions": null
  },
  {
    "id": "agriculture",
    "name": "Agriculture",
    "category": "Department",
    "kind": "institutional-entity",
    "verification": "verified",
    "description": "Officially listed undergraduate programme under Faculty of Agriculture. Departmental status and physical location are not claimed.",
    "faculty": "Faculty of Agriculture",
    "department": "Agriculture",
    "sourceIds": [
      "unilesa-admission-program"
    ],
    "position": null,
    "photographs": [],
    "landmarks": [],
    "accessibility": null,
    "qualification": "B.Agric.",
    "programmeOptions": null
  },
  {
    "id": "law",
    "name": "Law",
    "category": "Department",
    "kind": "institutional-entity",
    "verification": "verified",
    "description": "Officially listed undergraduate programme under Faculty of Law. Departmental status and physical location are not claimed.",
    "faculty": "Faculty of Law",
    "department": "Law",
    "sourceIds": [
      "unilesa-admission-program"
    ],
    "position": null,
    "photographs": [],
    "landmarks": [],
    "accessibility": null,
    "qualification": "LL.B.",
    "programmeOptions": null
  },
  {
    "id": "common-and-islamic-law",
    "name": "Common and Islamic Law",
    "category": "Department",
    "kind": "institutional-entity",
    "verification": "verified",
    "description": "Officially listed undergraduate programme under Faculty of Law. Departmental status and physical location are not claimed.",
    "faculty": "Faculty of Law",
    "department": "Common and Islamic Law",
    "sourceIds": [
      "unilesa-admission-program"
    ],
    "position": null,
    "photographs": [],
    "landmarks": [],
    "accessibility": null,
    "qualification": "LL.B.",
    "programmeOptions": null
  }
];
