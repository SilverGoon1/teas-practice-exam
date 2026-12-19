import { F, M, O, S, type Psg, type RawQ } from "../model";

export const P2: Record<string, Psg> = {
  l2vaccine: {
    title: "Why Clinics Track Refrigerator Temperatures",
    text: "Many vaccines must stay cold from the factory until they are given. If a vial warms for too long, the vaccine can lose potency even when the liquid still looks normal. Clinics therefore keep a temperature log and check the refrigerator at the start and end of each clinic day.|A reading slightly outside the safe range does not always mean every vial must be discarded. Staff first confirm the thermometer, move vaccines to a working unit if needed, and call the immunization program for product-specific advice. Throwing vials away without that check can waste scarce doses; using them without the check can leave patients unprotected.|The log is not busywork. It is the record that shows whether the cold chain held.",
  },
  l2handoff: {
    title: "Shift Handoff Note",
    text: "To the incoming night nurse: Room 14, Mr. Chen, is due for a dressing change at 10 p.m. The wound was clean and dry at 6 p.m. Please check the distal pulse before you rewrap the foot. If the toes are cool or the patient reports new numbness, page the on-call surgeon before changing the dressing.|Pain medicine is ordered every 6 hours as needed. The last dose was given at 7:30 p.m., so the next dose cannot be given before 1:30 a.m. Water is at the bedside. Call light is within reach.",
  },
  l2masks: {
    title: "Two Notes on Clinic Masks",
    text: "NOTE A: During respiratory-virus season, the clinic asks every patient and visitor to wear a mask in waiting areas. Masks reduce the chance that droplets from a cough or sneeze reach another person nearby. Staff still wash hands and wipe high-touch surfaces, because masks are one layer of protection, not the only layer.|NOTE B: Some visitors say a mask makes breathing harder during a long wait. The clinic offers a short outdoor wait when weather allows and keeps extra masks at the desk for anyone whose mask becomes damp. The goal is fewer missed visits and fewer infections, not a contest over who is more careful.",
  },
  l2intake: {
    title: "Daily Fluid Intake Record",
    text: "The table shows one patient's fluid intake, in milliliters, across three shifts.",
    tb: {
      h: ["Source", "Day", "Evening", "Night"],
      r: [
        ["Water", "480", "360", "120"],
        ["Broth", "240", "180", "0"],
        ["IV fluid", "0", "500", "500"],
      ],
    },
  },
};

export const L2: RawQ[][] = [
  [
    M("K", "According to the vaccine passage, why can a warmed vial still look normal?", ["Lost potency may not change the appearance of the liquid.", "Warm vaccines always turn cloudy within one hour.", "The factory dyes every vial that has been warmed.", "A normal look proves the cold chain never broke."], "The passage says a vaccine can lose potency even when the liquid still looks normal.", { p: "l2vaccine" }),
    M("C", "The main purpose of the vaccine passage is to", ["explain why temperature logs matter and how staff should respond to an out-of-range reading", "persuade readers to refuse all vaccines", "tell a fictional story about a broken refrigerator", "list the brand names of clinic thermometers"], "The passage informs readers about cold-chain checks and the log.", { p: "l2vaccine" }),
    M("I", "A clinic finds one afternoon reading slightly above the safe range. What should staff do first, according to the passage?", ["Confirm the thermometer and seek product-specific advice before discarding or using the vials", "Give every remaining vial immediately", "Ignore the reading if the liquid looks clear", "Turn the refrigerator off overnight"], "Staff first confirm the thermometer, protect the vaccines, and call for product-specific advice.", { p: "l2vaccine" }),
    M("C", "As used in the last paragraph, “cold chain” most nearly means", ["the unbroken cool storage path from factory to patient", "a metal chain used to lock the refrigerator", "the list of patients waiting for vaccines", "the clinic's winter staffing schedule"], "The log shows whether vaccines stayed cold along that storage path.", { p: "l2vaccine" }),
    M("K", "According to the handoff note, when is Mr. Chen due for a dressing change?", ["10 p.m.", "6 p.m.", "7:30 p.m.", "1:30 a.m."], "The note says the dressing change is due at 10 p.m.", { p: "l2handoff" }),
    M("I", "If Mr. Chen's toes are cool at 10 p.m., what should the night nurse do?", ["Page the on-call surgeon before changing the dressing", "Give the next pain dose immediately", "Remove the call light from reach", "Wait until morning to report the change"], "The note says to page the surgeon before rewrapping if the toes are cool or numbness is new.", { p: "l2handoff" }),
    M("C", "The handoff note is written mainly to", ["give the incoming nurse the facts needed for safe overnight care", "argue that day shift did incomplete work", "entertain the patient with a personal story", "advertise the hospital's visiting hours"], "The note lists tasks, findings, and restrictions for the next nurse.", { p: "l2handoff" }),
    M("I", "Which statement is consistent with both mask notes?", ["Masks are useful, but they are not the clinic's only infection-control step.", "Masks replace hand washing completely.", "Every visitor must wait outdoors in all weather.", "Damp masks should be reused without replacement."], "Note A says masks are one layer; Note B still offers extra masks and other accommodations.", { p: "l2masks" }),
    M("C", "How does Note B differ from Note A?", ["Note B focuses on comfort and access, while Note A focuses on why masks are requested.", "Note B is a lab procedure, while Note A is a poem.", "Note B bans all masks, while Note A requires them outdoors only.", "Note B is about vaccines, while Note A is about surgery."], "A explains droplet reduction; B addresses long waits and damp masks.", { p: "l2masks" }),
    M("I", "A visitor's mask becomes damp during a long wait. What does Note B say the clinic provides?", ["Extra masks at the desk", "A free prescription", "A private room for every visitor", "Permission to skip all clinic rules"], "Note B says the clinic keeps extra masks at the desk.", { p: "l2masks" }),
    M("I", "According to the intake table, what was the patient's total fluid intake on the evening shift?", ["1,040 mL", "540 mL", "860 mL", "1,200 mL"], "360 + 180 + 500 = 1,040 mL.", { p: "l2intake" }),
    M("I", "Which source provided fluid on every shift?", ["Water", "Broth", "IV fluid", "None of the sources"], "Water is 480, 360, and 120. Broth is 0 at night, and IV fluid is 0 on days.", { p: "l2intake" }),
  ],
  [
    M("NA", "What is 2/3 + 3/5?", ["1 4/15", "5/8", "1 1/15", "6/8"], "Common denominator 15: 10/15 + 9/15 = 19/15 = 1 4/15."),
    M("NA", "A clinic's supply cost rose from $240 to $276. What is the percent increase?", ["15%", "13%", "36%", "12%"], "Change ÷ original = 36 ÷ 240 = 0.15 = 15%."),
    F("MD", "A child weighs 18.2 kg. What is the weight in pounds? (1 kg = 2.2 lb)", 40.04, "18.2 × 2.2 = 40.04 lb.", { u: "lb" }),
    M("MD", "A solution order is 1.5 L. How many milliliters is this?", ["1,500 mL", "150 mL", "15,000 mL", "15 mL"], "1 L = 1,000 mL, so 1.5 × 1,000 = 1,500 mL."),
    M("NA", "Solve for x: 3(x + 4) = 2x + 18", ["x = 6", "x = 2", "x = 14", "x = −6"], "3x + 12 = 2x + 18 → x = 6."),
    M("NA", "Which solution set satisfies 4x − 5 ≤ 11?", ["x ≤ 4", "x ≥ 4", "x ≤ 1.5", "x ≥ 1.5"], "4x ≤ 16, so x ≤ 4."),
    M("MD", "A right triangle has legs of 5 cm and 12 cm. What is the length of the hypotenuse?", ["13 cm", "17 cm", "8.5 cm", "60 cm"], "√(25 + 144) = √169 = 13 cm."),
    M("MD", "What is the mean of 6, 8, 8, 10, and 13?", ["9", "8", "10", "45"], "Sum = 45. 45 ÷ 5 = 9."),
    M("NA", "A $64 textbook is discounted 15%, then 6% tax is added to the sale price. What is the total?", ["$57.66", "$54.40", "$67.84", "$49.00"], "Sale price: 64 × 0.85 = 54.40. With tax: 54.40 × 1.06 = 57.664, which rounds to $57.66."),
    S("NA", "Select ALL of the values that are equal to 0.4.", ["2/5", "40%", "4/100", "0.04", "6/15"], [0, 1, 4], "2/5 = 0.4, 40% = 0.4, and 6/15 = 0.4. 4/100 = 0.04 and 0.04 is ten times smaller."),
  ],
  [
    M("AP", "Which vessel carries oxygen-poor blood from the right ventricle to the lungs?", ["Pulmonary artery", "Pulmonary vein", "Aorta", "Coronary sinus"], "The pulmonary artery leaves the right ventricle and carries deoxygenated blood to the lungs."),
    O("AP", "Put these structures in the order air enters them during inspiration.", ["Nose or mouth", "Pharynx", "Larynx", "Trachea", "Bronchi"], "Air moves from the nose or mouth to the pharynx, larynx, trachea, and then the bronchi."),
    M("AP", "What is the main function of platelets?", ["Help form clots that slow bleeding", "Carry oxygen to tissues", "Fight viral infections as the only defense", "Produce bile"], "Platelets gather at an injury and help form a clot."),
    M("AP", "Which gland releases insulin and glucagon?", ["Pancreas", "Thyroid", "Adrenal cortex only", "Pituitary posterior lobe only"], "Pancreatic islets release insulin and glucagon to regulate blood glucose."),
    M("AP", "Where is urine stored before it leaves the body?", ["Urinary bladder", "Ureter", "Kidney cortex", "Urethral sphincter only"], "The ureters carry urine to the bladder, which stores it."),
    S("AP", "Select ALL of the organs that belong to the digestive system.", ["Stomach", "Small intestine", "Liver", "Spleen", "Trachea"], [0, 1, 2], "The stomach and small intestine digest and absorb food, and the liver makes bile. The spleen is lymphatic, and the trachea is an airway."),
    M("BIO", "Which process produces two identical diploid daughter cells?", ["Mitosis", "Meiosis", "Fertilization", "Crossing over"], "Mitosis copies a cell for growth and repair. Meiosis makes haploid gametes."),
    M("BIO", "A trait is coded by a dominant allele T. What genotype is heterozygous?", ["Tt", "TT", "tt", "T only"], "Heterozygous means two different alleles, such as Tt."),
    M("CHEM", "How many protons does a neutral carbon atom have if its atomic number is 6?", ["6", "12", "8", "4"], "Atomic number equals the number of protons."),
    M("CHEM", "Which change is a chemical change?", ["Iron rusting", "Ice melting", "Water boiling", "Sugar dissolving in tea"], "Rusting forms a new substance. Melting, boiling, and dissolving are physical changes."),
    M("CHEM", "An atom that gains an electron becomes", ["a negative ion", "a positive ion", "a different element", "a neutron"], "Electrons are negative, so gaining one gives the atom a negative charge."),
    M("SR", "A study compares two clinic rooms but changes both the lighting and the nurse assigned to each room. What is the main design problem?", ["More than one variable changed, so the cause of any difference is unclear.", "The rooms were too quiet.", "Nurses cannot be part of a study.", "Lighting never affects patients."], "If two factors change together, the study cannot tell which factor mattered."),
    M("SR", "In an experiment, the group that does not receive the new treatment is the", ["control group", "independent variable", "hypothesis", "placebo ingredient"], "The control group is the comparison group that does not get the experimental treatment."),
    M("SR", "A student concludes that a new tea cures headaches after one friend felt better. What is the main flaw?", ["One uncontrolled case cannot show that the tea caused the improvement.", "Tea cannot be swallowed.", "Headaches never go away on their own.", "Friends are never allowed to drink tea."], "A single anecdote has no comparison group and cannot rule out other causes."),
  ],
  [
    M("CSE", "Choose the word that correctly completes the sentence: “Each of the night nurses ___ a badge.”", ["wears", "wear", "wearing", "have worn"], "“Each” is singular, so the verb is “wears.”"),
    M("CSE", "Which sentence uses a semicolon correctly?", ["The lab closed at noon; the courier had already left.", "The lab closed at noon; and the courier had already left.", "The lab; closed at noon the courier had already left.", "The lab closed at noon, the courier; had already left."], "A semicolon can join two related independent clauses."),
    M("CSE", "Which phrase shows that one chart belongs to one patient?", ["the patient's chart", "the patients chart", "the patients' chart's", "the patient chart's belonging"], "A singular possessive adds apostrophe + s: patient's."),
    M("CSE", "Choose the verb that correctly completes the sentence: “By Friday, the team ___ the new checklist for two weeks.”", ["had used", "has use", "using", "uses"], "Past perfect “had used” shows an action continuing up to a later past point."),
    M("CSE", "Which sentence uses a comma after an introductory phrase correctly?", ["After the drill, staff returned to the unit.", "After the drill staff, returned to the unit.", "After, the drill staff returned to the unit.", "After the drill staff returned, to the unit."], "A comma follows the introductory phrase “After the drill.”"),
    S("CSE", "Select ALL of the complete, correctly punctuated sentences about the elevator outage.", ["The elevator is out of service.", "Because the cable failed.", "The cable failed, the elevator stopped.", "When the cable failed, the elevator stopped.", "Staff used the stairs they carried the supplies."], [0, 3], "“The elevator is out of service.” and “When the cable failed, the elevator stopped.” are complete and correctly punctuated. “Because the cable failed.” is a fragment; “The cable failed, the elevator stopped.” is a comma splice; “Staff used the stairs they carried the supplies.” is a run-on."),
    M("KL", "What type of sentence is this? “The clinic opened late because the ice storm continued.”", ["Complex", "Compound", "Simple", "Compound-complex"], "One independent clause plus the dependent clause “because the ice storm continued” makes a complex sentence."),
    M("KL", "Which sentence is free of a dangling modifier?", ["After checking the wristband, the nurse gave the medicine.", "After checking the wristband, the medicine was given.", "The medicine, after checking the wristband, was given.", "Checking the wristband, the medicine waited."], "The person who checked the wristband must be the subject: the nurse."),
    M("KL", "Which sentence keeps the aide's three actions in the same verb form?", ["The aide stocked gloves, labeled cups, and wiped counters.", "The aide stocked gloves, labeling cups, and wiped counters.", "The aide stocked gloves, labeled cups, and a wipe of the counters.", "The aide was stocking gloves, labeled cups, and to wipe counters."], "Stocked, labeled, and wiped are the same verb form."),
    M("VO", "In the word “neurology,” the root “neur” refers to the", ["nerve", "kidney", "liver", "bone"], "Neur/o means nerve."),
    M("VO", "Read the sentence: “The instructions were so ambiguous that two nurses followed different steps.” What does “ambiguous” mean?", ["unclear", "brief", "cheerful", "sterile"], "Different interpretations show the instructions were unclear."),
    M("VO", "Which word is a synonym of “assist”?", ["help", "hinder", "delay", "ignore"], "Assist means to help."),
  ],
];
