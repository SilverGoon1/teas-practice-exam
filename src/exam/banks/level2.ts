import { F, M, O, S, type Psg, type RawQ } from "../model";

export const P2: Record<string, Psg> = {
  l2sleep: {
    title: "The Stages of Sleep",
    text: "Sleep is not a single, uniform state. Instead, the brain cycles through several stages roughly every 90 minutes. First comes light sleep, during which a person can be awakened easily. Next is deep sleep, when breathing slows, blood pressure drops, and the body repairs tissue. Finally, rapid eye movement (REM) sleep begins; the brain becomes highly active, and most vivid dreaming occurs.|Because deep sleep is concentrated early in the night and REM periods lengthen toward morning, cutting sleep short by even an hour or two can mean losing a large portion of REM sleep.",
  },
  l2memo: {
    title: "Memo: Badge Access Change",
    text: "To: All Night-Shift Staff|From: Dana Price, Nurse Manager|Re: Badge Access Change|Beginning Monday, March 3, the east entrance will be locked from 11 p.m. to 6 a.m. Night-shift staff arriving or leaving during these hours must use the north entrance next to the emergency department. Your current badge will work at the north entrance; no action is needed. Please do not prop open any exterior doors, as this creates a security risk. Contact Security at ext. 4410 with questions.",
  },
  l2coffee: {
    title: "Two Views on Coffee",
    text: "PASSAGE A: A large review of studies published over two decades found that adults who drank three to four cups of coffee a day had a slightly lower risk of heart disease than adults who drank none. The authors cautioned that the studies were observational, meaning they show an association but cannot prove that coffee itself causes the benefit.|PASSAGE B: Caffeine is a stimulant that can raise heart rate and blood pressure for several hours after it is consumed. People with certain heart rhythm disorders, as well as pregnant women, are often advised to limit caffeine. Even healthy adults may experience insomnia or jitteriness if they consume more than about 400 milligrams a day, roughly the amount in four cups of brewed coffee.",
  },
  l2bus: {
    title: "Route 12 Morning Bus Schedule (a.m.)",
    text: "Each column is one bus run. Times show when the bus departs each stop.",
    tb: {
      h: ["Stop", "Run 1", "Run 2", "Run 3"],
      r: [
        ["Main St. Station", "6:40", "7:25", "8:10"],
        ["Library", "6:52", "7:37", "8:22"],
        ["Oak Ave.", "7:05", "7:50", "8:35"],
        ["Regional Hospital", "7:18", "8:03", "8:48"],
      ],
    },
  },
};

export const L2: RawQ[][] = [
  [
    M("K", "Which is the best summary of the passage?", ["The brain cycles through light, deep, and REM sleep, and cutting sleep short can especially reduce REM sleep.", "Dreams occur only during deep sleep, so short nights prevent dreaming.", "Sleep is a single, uniform state that lasts about 90 minutes.", "Blood pressure rises during deep sleep, which causes vivid dreams."], "Only this choice captures both the cycle of stages and the main consequence.", { p: "l2sleep" }),
    M("K", "According to the passage, during which stage of sleep does the body repair tissue?", ["Deep sleep", "Light sleep", "REM sleep", "The moment of waking"], "The passage says that during deep sleep, “the body repairs tissue.”", { p: "l2sleep" }),
    M("C", "Which text structure does the author mainly use?", ["Sequence", "Compare and contrast", "Problem and solution", "Question and answer"], "The author walks through the stages in order with “First,” “Next,” and “Finally.”", { p: "l2sleep" }),
    M("I", "A reader wants to verify the claim that sleep cycles last about 90 minutes. Which source would be most credible?", ["A peer-reviewed article in a sleep medicine journal", "An advertisement from a mattress company", "A social media post by a celebrity", "An anonymous comment on an online forum"], "Peer-reviewed research is written and checked by experts.", { p: "l2sleep" }),
    M("C", "What is the main purpose of the memo?", ["To notify staff of a change in which entrance to use overnight", "To announce that new security officers were hired", "To ask staff to replace their badges", "To explain emergency department procedures"], "The memo announces that the east entrance will be locked overnight and directs staff to the north entrance.", { p: "l2memo" }),
    M("K", "A night-shift nurse arrives at 5:45 a.m. on Tuesday, March 4. Which entrance should she use?", ["Only the north entrance", "Only the east entrance", "Either the east or the north entrance", "Whichever exterior door is propped open"], "The east entrance is locked from 11 p.m. to 6 a.m., so at 5:45 a.m. staff must use the north entrance.", { p: "l2memo" }),
    M("C", "The tone of the memo is best described as", ["professional and informative", "angry and accusatory", "humorous and casual", "sad and apologetic"], "The memo states facts and instructions politely and directly.", { p: "l2memo" }),
    M("I", "Which statement would the authors of both passages most likely agree with?", ["A moderate amount of coffee is not necessarily harmful for most healthy adults.", "Coffee has been proven to prevent heart disease.", "All adults should avoid caffeine completely.", "Pregnant women should drink at least four cups of coffee a day."], "Passage A reports a possible benefit at 3–4 cups; Passage B warns mainly about high intake and specific groups.", { p: "l2coffee" }),
    M("I", "Why does the author of Passage A point out that the studies were observational?", ["To caution that the studies cannot prove coffee caused the lower risk", "To show that the studies were poorly written", "To argue that coffee raises the risk of heart disease", "To explain how coffee should be brewed"], "Observational studies show an association, not a cause.", { p: "l2coffee" }),
    M("C", "How does the focus of Passage B differ from that of Passage A?", ["Passage B emphasizes possible risks of caffeine, while Passage A reports a possible benefit of coffee.", "Passage B tells a personal story, while Passage A gives a set of directions.", "Passage B argues that coffee cures insomnia, while Passage A argues that it causes heart disease.", "Passage B is about tea, while Passage A is about coffee."], "A discusses a lower heart disease risk; B discusses raised heart rate, insomnia, and groups who should limit caffeine.", { p: "l2coffee" }),
    M("I", "A nurse must arrive at Regional Hospital by 8:00 a.m. What is the latest time she can board the bus at the Library?", ["6:52 a.m.", "7:37 a.m.", "7:05 a.m.", "8:22 a.m."], "The 6:52 bus reaches the hospital at 7:18. The next one (7:37) arrives at 8:03, which is too late.", { p: "l2bus" }),
    M("I", "How long does the bus take to travel from Main St. Station to Regional Hospital?", ["38 minutes", "33 minutes", "45 minutes", "26 minutes"], "6:40 to 7:18 is 38 minutes, and every run takes the same time.", { p: "l2bus" }),
  ],
  [
    M("NA", "What is 3/4 + 5/6?", ["1 7/12", "8/10", "1 1/2", "1 5/12"], "Use a common denominator of 12: 9/12 + 10/12 = 19/12 = 1 7/12."),
    M("NA", "A patient's weight dropped from 180 lb to 171 lb. What is the percent decrease?", ["5%", "5.3%", "9%", "95%"], "Change ÷ original = 9 ÷ 180 = 0.05 = 5%."),
    F("MD", "A newborn weighs 2.5 kg. What is the weight in pounds? (1 kg = 2.2 lb)", 5.5, "2.5 × 2.2 = 5.5 lb.", { u: "lb" }),
    M("MD", "A patient's temperature is 38°C. What is it in degrees Fahrenheit? (°F = 1.8 × °C + 32)", ["100.4°F", "68.4°F", "98.6°F", "102.2°F"], "1.8 × 38 = 68.4; 68.4 + 32 = 100.4°F."),
    M("NA", "Solve for x: 5(x − 2) = 3x + 4", ["x = 7", "x = 3", "x = 1", "x = −3"], "5x − 10 = 3x + 4 → 2x = 14 → x = 7."),
    M("NA", "Which is the solution to −2x + 6 > 14?", ["x < −4", "x > −4", "x < 4", "x > 4"], "−2x > 8. Dividing by a negative number flips the sign: x < −4."),
    M("MD", "A right triangle has legs of 6 in and 8 in. What is its perimeter?", ["24 in", "14 in", "48 in", "28 in"], "Hypotenuse = √(36 + 64) = 10 in. Perimeter = 6 + 8 + 10 = 24 in."),
    M("MD", "What is the median of this data set: 12, 7, 15, 9, 7, 20?", ["10.5", "9", "7", "11.7"], "In order: 7, 7, 9, 12, 15, 20. Median = (9 + 12) ÷ 2 = 10.5."),
    M("NA", "A pair of shoes costs $84. It is on sale for 25% off, and 8% sales tax is added to the sale price. What is the total cost?", ["$68.04", "$66.36", "$69.30", "$63.00"], "Sale price: 84 × 0.75 = $63.00. With tax: 63 × 1.08 = $68.04."),
    S("NA", "Select ALL of the values that are equal to 0.25.", ["1/4", "25%", "2/5", "0.025", "5/20"], [0, 1, 4], "1/4 = 0.25, 25% = 0.25, and 5/20 = 0.25. 2/5 = 0.4 and 0.025 is ten times smaller."),
  ],
  [
    M("AP", "Which vessels carry oxygen-rich blood from the lungs to the heart?", ["Pulmonary veins", "Pulmonary arteries", "Venae cavae", "Coronary arteries"], "Pulmonary veins return oxygenated blood to the left atrium. Pulmonary arteries carry deoxygenated blood to the lungs."),
    O("AP", "Put these structures in the order that blood flows through them, starting at the right atrium.", ["Right atrium", "Right ventricle", "Pulmonary artery", "Lungs", "Pulmonary veins", "Left atrium"], "Right atrium → right ventricle → pulmonary artery → lungs → pulmonary veins → left atrium."),
    M("AP", "What happens when the diaphragm contracts?", ["The chest cavity enlarges, pressure drops, and air flows into the lungs.", "The chest cavity shrinks and air is forced out of the lungs.", "The airways close to prevent choking.", "Blood is pumped from the lungs to the heart."], "Contraction flattens the diaphragm, increasing thoracic volume and lowering pressure, so air flows in."),
    M("AP", "Which hormone lowers blood glucose?", ["Insulin", "Glucagon", "Cortisol", "Epinephrine"], "Insulin, from pancreatic beta cells, moves glucose into cells."),
    M("AP", "Which hormone increases water reabsorption in the kidneys, producing more concentrated urine?", ["Antidiuretic hormone (ADH)", "Calcitonin", "Oxytocin", "Melatonin"], "ADH makes the collecting ducts more permeable to water."),
    S("AP", "Select ALL of the bones that are found in the upper limb.", ["Humerus", "Radius", "Femur", "Ulna", "Tibia"], [0, 1, 3], "The humerus, radius, and ulna are upper limb bones. The femur and tibia are in the lower limb."),
    M("BIO", "Which describes the result of meiosis?", ["Four genetically different haploid cells", "Two genetically identical diploid cells", "Four genetically identical diploid cells", "Two genetically different haploid cells"], "Meiosis produces four unique haploid gametes. Mitosis produces two identical diploid cells."),
    M("BIO", "Brown eyes (B) are dominant over blue eyes (b). Two heterozygous parents (Bb × Bb) have a child. What is the probability that the child has blue eyes?", ["25%", "50%", "75%", "0%"], "The Punnett square gives BB, Bb, Bb, bb. Only bb (25%) shows blue eyes."),
    M("CHEM", "Compared with a solution at pH 5, a solution at pH 3 has a hydrogen ion concentration that is", ["100 times greater", "2 times greater", "100 times smaller", "20 times greater"], "pH is logarithmic: two units lower means 10 × 10 = 100 times more H⁺."),
    M("CHEM", "Which coefficients balance this equation? __C₃H₈ + __O₂ → __CO₂ + __H₂O", ["1, 5, 3, 4", "1, 3, 3, 4", "2, 7, 6, 8", "1, 4, 3, 2"], "C: 3 → 3 CO₂. H: 8 → 4 H₂O. O: 6 + 4 = 10, so 5 O₂."),
    M("CHEM", "The bonds between oxygen and hydrogen inside a water molecule are best described as", ["polar covalent bonds", "nonpolar covalent bonds", "ionic bonds", "hydrogen bonds"], "O and H share electrons unequally. Hydrogen bonds are attractions between separate water molecules."),
    M("SR", "A researcher gives tomato plants 0 g, 10 g, or 20 g of fertilizer and measures tomato weight. What is the independent variable?", ["The amount of fertilizer", "The weight of tomatoes produced", "The type of tomato plant", "The amount of sunlight"], "The independent variable is the one the researcher deliberately changes."),
    M("SR", "In a drug trial, one group receives an identical-looking sugar pill. The sugar-pill group is the", ["control group", "experimental group", "independent variable", "hypothesis"], "The control group receives a placebo so it can be compared with the treatment group."),
    M("SR", "A student notices that ice cream sales and sunburn cases both rise in July and concludes that eating ice cream causes sunburn. What is the main flaw?", ["A correlation does not prove causation; hot, sunny weather likely causes both.", "The student should have used a larger thermometer.", "Sunburns cannot be measured.", "Ice cream sales do not change with the seasons."], "Two variables can rise together because of a third factor without one causing the other."),
  ],
  [
    M("CSE", "Choose the word that correctly completes the sentence: “Neither the nurses nor the doctor ___ available this afternoon.”", ["is", "are", "were", "be"], "With “neither…nor,” the verb agrees with the nearer subject, “doctor,” which is singular."),
    M("CSE", "Which sentence joins the two clauses with “however” correctly?", ["The patient's family arrived early; however, the surgeon was delayed.", "The patient's family arrived early, however, the surgeon was delayed.", "The patient's family arrived early however the surgeon was delayed.", "The patient's family arrived early; however the surgeon, was delayed."], "Two independent clauses joined by “however” need a semicolon before it and a comma after it."),
    M("CSE", "Which phrase correctly shows the lockers that belong to several nurses?", ["the nurses' lockers", "the nurse's lockers", "the nurses's lockers", "the nurses lockers'"], "For a plural noun ending in s, add only an apostrophe: nurses'."),
    M("CSE", "Choose the verb that correctly completes the sentence: “By the time the ambulance arrived, the bleeding ___.”", ["had stopped", "has stopped", "stops", "will stop"], "The past perfect shows an action finished before another past action."),
    M("CSE", "Which sentence uses a colon correctly?", ["Bring three items to the lab: goggles, gloves, and a notebook.", "The items you need are: goggles, gloves, and a notebook.", "Bring: goggles, gloves, and a notebook.", "Bring three items to the lab, goggles: gloves, and a notebook."], "A colon follows a complete independent clause to introduce a list."),
    S("CSE", "Select ALL of the sentences that are complete and correctly punctuated.", ["Although she was tired.", "The clinic opens at nine, and it closes at five.", "She studied for weeks, she passed easily.", "Because the road was icy, the bus was late.", "Running down the hall to the elevator."], [1, 3], "The first and last choices are fragments, and the third is a comma splice."),
    M("KL", "What type of sentence is this? “The lab closed early because the power failed, and the students rescheduled their exams.”", ["Compound-complex", "Compound", "Complex", "Simple"], "It has two independent clauses joined by “and” plus one dependent clause."),
    M("KL", "Which sentence is free of a dangling or misplaced modifier?", ["Walking to class, I saw a rainbow over the hospital.", "Walking to class, a rainbow appeared over the hospital.", "A rainbow appeared walking to class over the hospital.", "Over the hospital walking to class, a rainbow was seen."], "The modifier “Walking to class” must describe the person walking."),
    M("KL", "Which sentence uses parallel structure?", ["The nurse checked vitals, updated the chart, and called the physician.", "The nurse checked vitals, updating the chart, and called the physician.", "The nurse checked vitals, updated the chart, and a call to the physician.", "The nurse was checking vitals, updated the chart, and to call the physician."], "All three items use the same verb form."),
    M("VO", "In the word “appendectomy,” the suffix “-ectomy” means", ["surgical removal", "visual examination", "cutting into", "surgical repair"], "-ectomy means removal. -otomy is cutting into, -scopy is examination, and -plasty is repair."),
    M("VO", "Read the sentence: “The patient's condition was precarious; any small change could make it worse.” What does “precarious” mean?", ["unstable", "improving", "painful", "ordinary"], "The context clue shows the condition was unstable."),
    M("VO", "Which word is an antonym of “benign”?", ["malignant", "harmless", "mild", "gentle"], "Benign means not harmful; malignant means harmful or cancerous."),
  ],
];
