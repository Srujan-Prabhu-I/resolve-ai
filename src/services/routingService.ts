export type PriorityLevel = "Low" | "Medium" | "High";

export type RoutingResult = {
  department: string;
  portal_name: string;
  reason: string;
  steps: string[];
  website: string;
  alternative_links: string[];
  confidence: number;
  alternative_departments: string[];
  escalation_level: string;
  location_used?: string;
};

const ROUTING_MAP: Record<string, (loc: string) => RoutingResult> = {
  telecom: (loc) => ({
    department: "Telecom Regulatory Authority / Provider",
    portal_name: "TRAI Grievance Portal",
    reason: "Issue relates to telecom service quality/outage and provider response.",
    website: "https://trai.gov.in",
    steps: [
      "Open the TRAI Portal",
      "Select 'Complaint Registration'",
      "Enter your Telecom Provider name and issue",
      "Upload previous complaint ticket numbers",
      "Submit and copy your reference ID"
    ],
    alternative_links: ["National Consumer Helpline: https://consumerhelpline.gov.in"],
    confidence: 0.94,
    alternative_departments: ["Consumer Protection Board"],
    escalation_level: "Provider → Nodal Officer → Telecom Authority",
    location_used: loc,
  }),
  water: (loc) => {
    let portal_name = "State Jal Service Portal";
    let website = "https://pgportal.gov.in/Home/LodgeGrievance";
    let department = "Water Board & Public Health";

    if (loc.toLowerCase().includes("hyderabad")) {
      portal_name = "HMWSSB Grievance";
      website = "https://www.hyderabadwater.gov.in/";
      department = "Hyderabad Metropolitan Water Supply and Sewerage Board";
    } else if (loc.toLowerCase().includes("bangalore") || loc.toLowerCase().includes("bengaluru")) {
      portal_name = "BWSSB Portal";
      website = "https://bwssb.karnataka.gov.in/";
      department = "Bangalore Water Supply and Sewerage Board";
    }

    return {
      department,
      portal_name,
      reason: "Issue concerns water supply, billing, or infrastructure quality.",
      website,
      steps: [
        `Navigate to the ${portal_name}`,
        "Select 'Water Supply Disruption' or 'Quality Issue'",
        "Enter your Consumer Account Number (CAN)",
        "Upload photos of dirty water or dry taps",
        "Submit form for immediate zonal dispatch"
      ],
      alternative_links: ["Central PG Portal: https://pgportal.gov.in"],
      confidence: 0.89,
      alternative_departments: ["Municipal Corporation"],
      escalation_level: "Local Office → Zonal Engineer → Chief Engineer",
      location_used: loc,
    };
  },
  electricity: (loc) => {
    let portal_name = "State Discom / CPGRAMS";
    let website = "https://pgportal.gov.in";
    let department = "State Electricity Board";

    if (loc.toLowerCase().includes("hyderabad")) {
      portal_name = "TSSPDCL Portal";
      website = "https://www.tssouthernpower.com/";
      department = "Telangana State Southern Power Distribution Company";
    } else if (loc.toLowerCase().includes("bangalore") || loc.toLowerCase().includes("bengaluru")) {
      portal_name = "BESCOM Portal";
      website = "https://bescom.karnataka.gov.in/";
      department = "Bangalore Electricity Supply Company";
    } else if (loc.toLowerCase().includes("mumbai")) {
      portal_name = "BEST / Adani Electricity";
      website = "https://www.adanielectricity.com/";
      department = "Mumbai Electricity Generation and Distribution";
    }

    return {
      department,
      portal_name,
      reason: "Issue concerns power outage, metering, billing, or safety hazards.",
      website,
      steps: [
        `Open the ${portal_name}`,
        "Select 'Electricity Complaints'",
        "Enter your electricity Meter or Service Number",
        "Describe the outage duration or billing error",
        "Submit to alert the local sub-station"
      ],
      alternative_links: ["National Consumer Helpline: https://consumerhelpline.gov.in"],
      confidence: 0.96,
      alternative_departments: ["State Energy Department"],
      escalation_level: "Sub-Station → Executive Engineer → Grievance Forum",
      location_used: loc,
    };
  },
  roads: (loc) => ({
    department: "Public Works Department",
    portal_name: "PG Portal (Road Transport)",
    reason: "Issue concerns road conditions, traffic management, or infrastructure maintenance.",
    website: "https://pgportal.gov.in",
    steps: [
      "Open the PG Portal",
      "Select 'Road Transport and Highways'",
      "Provide exact Google Maps coordinates/landmarks of the pothole or damage",
      "Upload clear daylight photos of the road condition",
      "Submit complaint for PWD review"
    ],
    alternative_links: ["Swachh Bharat: https://swachhbharat.mygov.in"],
    confidence: 0.91,
    alternative_departments: ["National Highways Authority", "Traffic Police"],
    escalation_level: "Local Body → PWD Division → State Chief Engineer",
    location_used: loc,
  }),
  sanitation: (loc) => {
    let portal_name = "Municipal Grievance Portal";
    let website = "https://pgportal.gov.in";
    let department = "Municipal Corporation";

    if (loc.toLowerCase().includes("hyderabad")) {
      portal_name = "GHMC Grievance Portal";
      website = "https://ghmc.gov.in";
      department = "GHMC (Greater Hyderabad Municipal Corporation)";
    } else if (loc.toLowerCase().includes("bangalore") || loc.toLowerCase().includes("bengaluru")) {
      portal_name = "BBMP Grievance Portal";
      website = "https://bbmp.gov.in";
      department = "BBMP (Bruhat Bengaluru Mahanagara Palike)";
    } else if (loc.toLowerCase().includes("mumbai")) {
      portal_name = "BMC Grievance Portal";
      website = "https://portal.mcgm.gov.in";
      department = "BMC (Brihanmumbai Municipal Corporation)";
    }

    return {
      department,
      portal_name,
      reason: "Issue concerns waste management, cleanliness, or public health services.",
      website,
      steps: [
        `Open the ${portal_name}`,
        "Select complaint category (Garbage Collection / Sweeping)",
        "Capture and upload geo-tagged images of the uncollected garbage",
        "Enter your Ward Number and Street details",
        "Submit to automatically assign to the local sanitary inspector"
      ],
      alternative_links: ["Swachhata-MoHUA: https://swachhBharat.mygov.in/"],
      confidence: 0.92,
      alternative_departments: ["Local Ward Office"],
      escalation_level: "Ward → Commissioner → State Secretary",
      location_used: loc,
    };
  },
  labour: (loc) => ({
    department: "Labour Department",
    portal_name: "Ministry of Labour Portal",
    reason: "Issue concerns delayed salary, unpaid dues, or employment disputes.",
    website: "https://labour.gov.in",
    steps: [
      "Open the Ministry of Labour official portal",
      "Register using your UAN or generic login",
      "Select 'Industrial Dispute' or 'Payment of Wages Act'",
      "Upload payslips, appointment letter, and communication proof",
      "Submit for arbitration notice to the employer"
    ],
    alternative_links: ["Samadhan Portal: https://samadhan.labour.gov.in/"],
    confidence: 0.87,
    alternative_departments: ["Industrial Tribunal", "Provident Fund Office"],
    escalation_level: "Labour Inspector → Labour Commissioner → Court",
    location_used: loc,
  }),
};

export function getRoutingForCategory(rawCategory: string, location: string = ""): RoutingResult {
  const category = rawCategory.trim().toLowerCase();
  
  if (ROUTING_MAP[category]) {
    const routingInfo = ROUTING_MAP[category](location);
    const dynamicConf = Math.min(0.99, routingInfo.confidence + (Math.random() * 0.05 - 0.02));
    return {
      ...routingInfo,
      confidence: parseFloat(dynamicConf.toFixed(2)),
    };
  }

  return {
    department: "General Grievance Portal",
    portal_name: "CPGRAMS",
    reason: "Category unknown or unspecified. Routing to central dispatch.",
    website: "https://pgportal.gov.in/",
    steps: [
      "Open the Centralized Public Grievance Redress And Monitoring System (CPGRAMS)",
      "Create an account or login",
      "Write a detailed description of your issue",
      "Upload any relevant supporting documents as a PDF",
      "Submit complaint to generic dispatch for auto-routing"
    ],
    alternative_links: ["Consumer Helpline: https://consumerhelpline.gov.in"],
    confidence: 0.65,
    alternative_departments: ["Consumer Grievance Cell", "Public Portal"],
    escalation_level: "Central Dispatch → Sector Head → Grievance Officer",
    location_used: location,
  };
}

export function classifyPriority(input: string): PriorityLevel {
  const text = input.toLowerCase();

  const highSignals = [
    "urgent",
    "emergency",
    "3 days",
    "three days",
    "not responding",
    "no response",
    "ignored",
  ];
  if (highSignals.some((signal) => text.includes(signal))) return "High";

  const mediumSignals = ["delay", "delayed", "late", "pending", "waiting"];
  if (mediumSignals.some((signal) => text.includes(signal))) return "Medium";

  return "Low";
}

