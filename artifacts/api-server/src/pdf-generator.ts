import PDFDocument from "pdfkit";
import { Response } from "express";

interface ResourceInfo {
  id: number;
  title: string;
  description: string;
  category: string;
  subjectName: string;
  tags: string[] | null;
  isVerified: boolean;
  isTopperNote: boolean;
}

const GOLD = "#C9A227";
const NAVY = "#0a1628";
const DARK_GRAY = "#333333";
const MID_GRAY = "#666666";
const LIGHT_GRAY = "#999999";

function drawHeader(doc: PDFKit.PDFDocument, resource: ResourceInfo) {
  doc.rect(0, 0, doc.page.width, 90).fill(NAVY);

  doc
    .fillColor(GOLD)
    .fontSize(22)
    .font("Helvetica-Bold")
    .text("AskUs", 40, 22, { lineBreak: false });

  doc.fillColor("#ffffff").fontSize(10).font("Helvetica").text("Law Student Resource Platform", 40, 50);

  const categoryLabel = resource.category.replace(/_/g, " ").toUpperCase();
  doc
    .fillColor(GOLD)
    .fontSize(9)
    .font("Helvetica-Bold")
    .text(categoryLabel, doc.page.width - 150, 30, { width: 110, align: "right" });

  doc
    .fillColor("#aaaacc")
    .fontSize(8)
    .font("Helvetica")
    .text(resource.subjectName.toUpperCase(), doc.page.width - 150, 48, { width: 110, align: "right" });
}

function drawFooter(doc: PDFKit.PDFDocument, pageNum: number) {
  const y = doc.page.height - 40;
  doc
    .moveTo(40, y - 5)
    .lineTo(doc.page.width - 40, y - 5)
    .strokeColor("#dddddd")
    .lineWidth(0.5)
    .stroke();

  doc
    .fillColor(LIGHT_GRAY)
    .fontSize(8)
    .font("Helvetica")
    .text(
      `AskUs — Academic Resource Platform for Indian Law Students | Page ${pageNum}`,
      40,
      y,
      { align: "center", width: doc.page.width - 80 }
    );
}

function drawResourceTitle(doc: PDFKit.PDFDocument, resource: ResourceInfo) {
  doc.moveDown(1);
  doc
    .fillColor(NAVY)
    .fontSize(20)
    .font("Helvetica-Bold")
    .text(resource.title, 40, 115, { width: doc.page.width - 80 });

  doc.moveDown(0.4);
  doc
    .fillColor(MID_GRAY)
    .fontSize(10)
    .font("Helvetica")
    .text(resource.description, 40, undefined, { width: doc.page.width - 80 });

  const badgeY = doc.y + 10;
  const badges: { text: string; color: string }[] = [];
  if (resource.isVerified) badges.push({ text: "✓ Verified", color: "#22c55e" });
  if (resource.isTopperNote) badges.push({ text: "★ Topper Note", color: GOLD });

  let bx = 40;
  for (const badge of badges) {
    doc.fillColor(badge.color).fontSize(8).font("Helvetica-Bold").text(badge.text, bx, badgeY, { lineBreak: false });
    bx += 90;
  }

  doc.moveDown(1.5);
  doc
    .moveTo(40, doc.y)
    .lineTo(doc.page.width - 40, doc.y)
    .strokeColor(GOLD)
    .lineWidth(1.5)
    .stroke();
  doc.moveDown(1);
}

function sectionHeading(doc: PDFKit.PDFDocument, title: string) {
  doc.moveDown(0.8);
  doc.fillColor(NAVY).fontSize(13).font("Helvetica-Bold").text(title, 40);
  doc
    .moveTo(40, doc.y + 2)
    .lineTo(doc.page.width - 40, doc.y + 2)
    .strokeColor("#e2e8f0")
    .lineWidth(0.5)
    .stroke();
  doc.moveDown(0.6);
}

function paragraph(doc: PDFKit.PDFDocument, text: string) {
  doc
    .fillColor(DARK_GRAY)
    .fontSize(10)
    .font("Helvetica")
    .text(text, 40, undefined, { width: doc.page.width - 80, align: "justify" });
  doc.moveDown(0.5);
}

function bulletList(doc: PDFKit.PDFDocument, items: string[]) {
  for (const item of items) {
    doc
      .fillColor(GOLD)
      .fontSize(10)
      .text("•", 40, undefined, { lineBreak: false, width: 20 });
    doc
      .fillColor(DARK_GRAY)
      .fontSize(10)
      .font("Helvetica")
      .text(item, 58, undefined, { width: doc.page.width - 98 });
    doc.moveDown(0.3);
  }
}

function numberedList(doc: PDFKit.PDFDocument, items: string[]) {
  items.forEach((item, i) => {
    doc
      .fillColor(GOLD)
      .fontSize(10)
      .font("Helvetica-Bold")
      .text(`${i + 1}.`, 40, undefined, { lineBreak: false, width: 25 });
    doc
      .fillColor(DARK_GRAY)
      .fontSize(10)
      .font("Helvetica")
      .text(item, 65, undefined, { width: doc.page.width - 105 });
    doc.moveDown(0.3);
  });
}

function qaPair(doc: PDFKit.PDFDocument, q: string, a: string) {
  doc.moveDown(0.4);
  doc.fillColor(NAVY).fontSize(10).font("Helvetica-Bold").text(`Q. ${q}`, 40, undefined, { width: doc.page.width - 80 });
  doc.moveDown(0.2);
  doc.fillColor(DARK_GRAY).fontSize(10).font("Helvetica").text(`Ans. ${a}`, 48, undefined, { width: doc.page.width - 88, align: "justify" });
  doc.moveDown(0.5);
}

function caseBlock(doc: PDFKit.PDFDocument, label: string, content: string) {
  doc
    .fillColor(NAVY)
    .fontSize(10)
    .font("Helvetica-Bold")
    .text(label + ":", 40, undefined, { lineBreak: false, width: 100 });
  doc
    .fillColor(DARK_GRAY)
    .fontSize(10)
    .font("Helvetica")
    .text(content, 40, undefined, { width: doc.page.width - 80, align: "justify" });
  doc.moveDown(0.5);
}

const CONTENT: Record<string, Record<string, { sections: Array<{ type: string; heading?: string; text?: string; items?: string[]; pairs?: Array<[string, string]>; blocks?: Array<[string, string]> }> }>> = {
  "Constitutional Law": {
    notes: {
      sections: [
        { type: "para", text: "The Constitution of India came into force on 26 January 1950. It is the supreme law of the land and forms the fundamental framework of Indian governance. The Constitution consists of a Preamble, 25 Parts, 448 Articles, 12 Schedules, 5 Appendices, and 104 Amendments as of 2023." },
        { type: "heading", heading: "The Preamble" },
        { type: "para", text: 'The Preamble declares India to be a Sovereign, Socialist, Secular, Democratic Republic that secures to all citizens Justice (social, economic and political), Liberty of thought, expression, belief, faith and worship, Equality of status and opportunity, and Fraternity assuring dignity of the individual and unity and integrity of the Nation. The words "Socialist" and "Secular" were inserted by the 42nd Amendment, 1976.' },
        { type: "heading", heading: "Fundamental Rights (Part III – Articles 12–35)" },
        { type: "bullets", items: ["Article 14: Right to Equality — Equality before law and equal protection of laws.", "Article 19: Six freedoms including speech, assembly, association, movement, residence, and profession.", "Article 21: Right to Life and Personal Liberty — includes right to privacy (Puttaswamy, 2017), right to livelihood.", "Article 21A: Right to Education (86th Amendment, 2002) — free and compulsory for children 6–14.", "Article 32: Right to Constitutional Remedies — 'Heart and Soul' of the Constitution (Dr. B.R. Ambedkar)."] },
        { type: "heading", heading: "Directive Principles of State Policy (Part IV – Articles 36–51)" },
        { type: "para", text: "DPSPs are non-justiciable guidelines for the State. Key ones include Article 39A (equal justice and free legal aid), Article 44 (Uniform Civil Code), Article 45 (early childhood care), Article 46 (promotion of educational and economic interests of SC/ST), Article 47 (duty of the State to raise the level of nutrition and standard of living). In Minerva Mills (1980), the Supreme Court held that harmony between Fundamental Rights and DPSPs is a basic feature of the Constitution." },
        { type: "heading", heading: "Amendment Procedure (Article 368)" },
        { type: "para", text: "The Constitution can be amended by Parliament by a special majority (two-thirds of members present and voting, plus majority of total membership of each House). Certain provisions require ratification by at least half the state legislatures. The Basic Structure Doctrine (Kesavananda Bharati, 1973) limits Parliament's amending power." },
      ],
    },
    case_laws: {
      sections: [
        { type: "heading", heading: "Kesavananda Bharati v. State of Kerala, AIR 1973 SC 1461" },
        { type: "blocks", blocks: [["Court", "Supreme Court of India (13-Judge Constitutional Bench)"], ["Citation", "AIR 1973 SC 1461 | (1973) 4 SCC 225"], ["Date of Decision", "24 April 1973"], ["Facts", "The petitioner, Swami Kesavananda Bharati, challenged the Kerala Land Reforms Amendment Act, 1969, under Article 26 (freedom to manage religious affairs). The case raised the broader issue of the extent of Parliament's power to amend the Constitution under Article 368."], ["Issues", "1. Does Parliament have unlimited power to amend any provision of the Constitution under Article 368? 2. Does Article 31C (inserted by 25th Amendment) violate Fundamental Rights?"], ["Held", "By a thin 7:6 majority, the Court held that while Parliament has wide powers of amendment, it cannot destroy the 'Basic Structure' of the Constitution. Basic features include supremacy of the Constitution, republican and democratic form of government, secular character, separation of powers, and federal character."], ["Ratio Decidendi", "Parliament cannot use its amending power to abrogate the basic structure or essential features of the Constitution. Amendments inconsistent with basic structure are void."], ["Significance", "Overruled Golak Nath (1967). Established the Basic Structure Doctrine which remains the cornerstone of Indian constitutional law."]] },
        { type: "heading", heading: "Maneka Gandhi v. Union of India, AIR 1978 SC 597" },
        { type: "blocks", blocks: [["Citation", "AIR 1978 SC 597 | (1978) 1 SCC 248"], ["Facts", "The government impounded the petitioner's passport without giving any reason under Section 10(3)(c) of the Passports Act, 1967. She challenged this as a violation of Articles 14, 19, and 21."], ["Held", "The Supreme Court held that the right to travel abroad is part of personal liberty under Article 21. The procedure depriving a person of liberty must be fair, just, and reasonable — not arbitrary, fanciful or oppressive."], ["Significance", "Expanded Article 21 to include due process of law (substantive fairness), linking Articles 14, 19, and 21 in a 'golden triangle'."]] },
      ],
    },
    bare_acts: {
      sections: [
        { type: "heading", heading: "THE CONSTITUTION OF INDIA – Key Articles" },
        { type: "para", text: "This document sets out the fundamental provisions of the Constitution of India as adopted on 26 November 1949 and brought into force on 26 January 1950." },
        { type: "heading", heading: "PART III – FUNDAMENTAL RIGHTS" },
        { type: "para", text: "Article 12 – Definition of 'State': In this Part, unless the context otherwise requires, 'the State' includes the Government and Parliament of India and the Government and the Legislature of each of the States and all local or other authorities within the territory of India or under the control of the Government of India." },
        { type: "para", text: "Article 13 – Laws inconsistent with or in derogation of the fundamental rights: (1) All laws in force in the territory of India immediately before the commencement of this Constitution, in so far as they are inconsistent with the provisions of this Part, shall, to the extent of such inconsistency, be void. (2) The State shall not make any law which takes away or abridges the rights conferred by this Part and any law made in contravention of this clause shall, to the extent of the contravention, be void." },
        { type: "para", text: "Article 14 – Equality before law: The State shall not deny to any person equality before the law or the equal protection of the laws within the territory of India." },
        { type: "para", text: "Article 19 – Protection of certain rights regarding freedom of speech, etc.: (1) All citizens shall have the right — (a) to freedom of speech and expression; (b) to assemble peaceably and without arms; (c) to form associations or unions; (d) to move freely throughout the territory of India; (e) to reside and settle in any part of the territory of India; and (g) to practise any profession, or to carry on any occupation, trade or business." },
        { type: "para", text: "Article 21 – Protection of life and personal liberty: No person shall be deprived of his life or personal liberty except according to procedure established by law." },
        { type: "para", text: "Article 32 – Remedies for enforcement of rights conferred by this Part: (1) The right to move the Supreme Court by appropriate proceedings for the enforcement of the rights conferred by this Part is guaranteed. (2) The Supreme Court shall have power to issue directions or orders or writs, including writs in the nature of habeas corpus, mandamus, prohibition, quo warranto and certiorari, whichever may be appropriate, for the enforcement of any of the rights conferred by this Part." },
        { type: "heading", heading: "PART IV – DIRECTIVE PRINCIPLES OF STATE POLICY" },
        { type: "para", text: "Article 38 – State to secure a social order for the promotion of welfare of the people: The State shall strive to promote the welfare of the people by securing and protecting as effectively as it may a social order in which justice, social, economic and political, shall inform all the institutions of the national life." },
        { type: "para", text: "Article 44 – Uniform civil code for the citizens: The State shall endeavour to secure for the citizens a uniform civil code throughout the territory of India." },
      ],
    },
    previous_papers: {
      sections: [
        { type: "heading", heading: "Constitutional Law – Previous Year Question Papers (2019–2023)" },
        { type: "para", text: "Compiled from BA LLB Semester I & Semester III examinations across leading Indian law universities." },
        { type: "heading", heading: "2023 Paper" },
        { type: "numbered", items: ["Critically examine the Basic Structure Doctrine as propounded in Kesavananda Bharati v. State of Kerala. (15 marks)", "Explain the relationship between Fundamental Rights (Part III) and Directive Principles (Part IV) in light of judicial pronouncements. (15 marks)", "Discuss the scope of Article 21 with reference to the right to privacy after Justice K.S. Puttaswamy v. Union of India. (15 marks)", "Write short notes on: (a) Writ of Mandamus; (b) Article 32 vs Article 226; (c) Doctrine of Colourable Legislation. (5 marks each)", "Analyze the concept of 'State' under Article 12 with relevant case law. (10 marks)"] },
        { type: "heading", heading: "2022 Paper" },
        { type: "numbered", items: ["Explain the procedure for Constitutional Amendment under Article 368 and its limitations. (15 marks)", "Discuss the doctrine of Judicial Review in India. Is it part of the Basic Structure? (15 marks)", "Analyze the concept of Equality under Articles 14, 15, and 16 with leading cases. (15 marks)", "Write short notes on: (a) Habeas Corpus; (b) Preamble as an aid to interpretation; (c) Separation of Powers in India. (5 marks each)", "Examine the constitutional status of Article 370 after the Constitution (Application to Jammu and Kashmir) Order, 2019. (10 marks)"] },
        { type: "heading", heading: "2021 Paper" },
        { type: "numbered", items: ["Examine the justiciability of Directive Principles and their enforceability through courts. (15 marks)", "What is the scope of freedom of speech under Article 19(1)(a)? Discuss the reasonable restrictions permissible. (15 marks)", "Explain the Federal structure of India. Is India a true federation? (15 marks)", "Write short notes on: (a) President's Rule under Article 356; (b) Emergency Provisions; (c) Right to Education. (5 marks each)"] },
      ],
    },
    important_questions: {
      sections: [
        { type: "heading", heading: "Constitutional Law – 50 Important Questions for Examination" },
        { type: "qa", pairs: [["What is the Basic Structure Doctrine? Name five basic features.", "The Basic Structure Doctrine (Kesavananda Bharati, 1973) holds that Parliament cannot amend the Constitution so as to destroy its essential features. Key basic features include: (1) Supremacy of the Constitution, (2) Republican and democratic form of government, (3) Secular character, (4) Separation of powers, (5) Judicial review, (6) Federal character, (7) Free and fair elections."], ["Distinguish between Article 32 and Article 226.", "Article 32 is a Fundamental Right itself — it grants power to the Supreme Court to issue writs for enforcement of Fundamental Rights only. Article 226 grants wider power to High Courts to issue writs not only for Fundamental Rights but for 'any other purpose' as well. The Supreme Court under Article 32 can only be approached for Fundamental Rights, while the High Court under Article 226 has broader jurisdiction. However, Article 32 cannot be suspended except during an Emergency under Article 359."], ["Explain the Golden Triangle theory.", "The 'Golden Triangle' refers to the inter-linkage of Articles 14 (equality), 19 (freedoms), and 21 (right to life). Propounded in Maneka Gandhi v. Union of India (1978), the Court held that any law affecting personal liberty must pass the triple test: (a) must not be arbitrary (Art. 14), (b) must not violate freedoms (Art. 19), and (c) must follow a fair, just and reasonable procedure (Art. 21)."], ["What are the writs available under Article 32?", "The Supreme Court can issue five types of writs: (1) Habeas Corpus — to produce the body of a detained person; (2) Mandamus — to command a public authority to perform a duty; (3) Certiorari — to quash an order of a lower court/tribunal; (4) Prohibition — to prevent a lower court from exceeding its jurisdiction; (5) Quo Warranto — to challenge the authority of a person holding a public office."]] },
      ],
    },
  },
  "Contract Law": {
    notes: {
      sections: [
        { type: "para", text: "The Indian Contract Act, 1872 is the primary statute governing contracts in India. It came into force on 1 September 1872 and applies to the whole of India." },
        { type: "heading", heading: "Essential Elements of a Valid Contract (Section 10)" },
        { type: "bullets", items: ["Offer and Acceptance (Sections 2(a) and 2(b))", "Lawful Consideration (Section 2(d))", "Capacity of Parties (Section 11)", "Free Consent (Sections 13–22)", "Lawful Object (Section 23)", "Agreement not declared void (Sections 24–30)", "Certainty and Possibility of Performance"] },
        { type: "heading", heading: "Communication, Acceptance and Revocation (Sections 3–9)" },
        { type: "para", text: "An offer is complete when communicated to the offeree. Acceptance must be absolute, unqualified, and communicated. A counter-offer is a rejection of the original offer. Revocation of offer is complete against the offeror when put in transmission; it is complete against offeree when it comes to his knowledge (Section 4)." },
        { type: "heading", heading: "Consideration" },
        { type: "para", text: "Consideration is 'something in return' (quid pro quo). It need not be adequate but must be real (Chidambara Iyer v. P.S. Renga Iyer). Past consideration is valid in India (unlike English law). Consideration must move at the desire of the promisor. A stranger to the contract cannot sue (Tweddle v. Atkinson principle adopted)." },
        { type: "heading", heading: "Free Consent (Sections 13–22)" },
        { type: "bullets", items: ["Coercion (S.15): Committing or threatening to commit an act forbidden by IPC/BNS, or unlawful detaining property.", "Undue Influence (S.16): Dominant position used to obtain unfair advantage. Burden shifts to the dominant party.", "Fraud (S.17): Includes false assertion, active concealment, promise made without intention to perform.", "Misrepresentation (S.18): Innocent false statement; Rescission remedy available.", "Mistake (Ss.20–22): Bilateral mistake of fact makes contract void (S.20); unilateral mistake generally does not (S.22)."] },
        { type: "heading", heading: "Void and Voidable Agreements" },
        { type: "para", text: "Section 2(g): Void agreements are agreements not enforceable by law. Section 2(i): Voidable contracts are agreements enforceable at the option of one or more parties. Agreement in restraint of trade (S.27), marriage (S.26), legal proceedings (S.28), and wagering agreements (S.30) are void." },
      ],
    },
    case_laws: {
      sections: [
        { type: "heading", heading: "Hadley v. Baxendale (1854) 9 Exch 341" },
        { type: "blocks", blocks: [["Facts", "A crankshaft of the plaintiff's mill broke. Defendants were common carriers engaged to transport the broken shaft to Greenwich for repair. Due to neglect, delivery was delayed by five days, causing loss of profits to the mill."], ["Issue", "What is the measure of damages for breach of contract?"], ["Held", "A party may recover damages for: (1) losses arising naturally from the breach (natural consequences), and (2) losses which were reasonably in the contemplation of both parties at the time of contracting. Loss of profits was not recoverable as the carriers were not informed that the mill would be idle without the shaft."], ["Rule in India", "Adopted under Section 73, Indian Contract Act — compensation for breach is limited to losses reasonably foreseeable as the probable result of the breach."]] },
        { type: "heading", heading: "Balfour v. Balfour [1919] 2 KB 571" },
        { type: "blocks", blocks: [["Facts", "A husband promised to pay his wife a monthly allowance while she remained in England for health reasons. He later failed to pay."], ["Held", "The agreement was not a legally binding contract as it lacked intention to create legal relations — a characteristic of domestic/social arrangements."], ["Indian Law", "Indian Contract Act does not expressly mention intention to create legal relations, but courts apply this principle through Section 10's requirement of a 'lawful' agreement."]] },
      ],
    },
    bare_acts: {
      sections: [
        { type: "heading", heading: "THE INDIAN CONTRACT ACT, 1872 – Key Provisions" },
        { type: "para", text: "An Act to define and amend the law relating to contracts. WHEREAS it is expedient to define and amend certain parts of the law relating to contracts; It is hereby enacted as follows:" },
        { type: "para", text: "Section 2 – Interpretation clause: (a) When one person signifies to another his willingness to do or to abstain from doing anything, with a view to obtaining the assent of that other to such act or abstinence, he is said to make a proposal; (b) When the person to whom the proposal is made signifies his assent thereto, the proposal is said to be accepted; (c) A proposal, when accepted, becomes a promise; (d) When, at the desire of the promisor, the promisee or any other person has done or abstained from doing, or does or abstains from doing, or promises to do or to abstain from doing, something, such act or abstinence or promise is called a consideration for the promise; (e) Every promise and every set of promises, forming the consideration for each other, is an agreement; (h) An agreement enforceable by law is a contract." },
        { type: "para", text: "Section 10 – What agreements are contracts: All agreements are contracts if they are made by the free consent of parties competent to contract, for a lawful consideration and with a lawful object, and are not hereby expressly declared to be void." },
        { type: "para", text: "Section 73 – Compensation for loss or damage caused by breach of contract: When a contract has been broken, the party who suffers by such breach is entitled to receive, from the party who has broken it, compensation for any loss or damage caused to him thereby, which naturally arose in the usual course of things from such breach, or which the parties knew, when they made the contract, to be likely to result from the breach of it." },
      ],
    },
    important_questions: {
      sections: [
        { type: "heading", heading: "Contract Law – Important Questions & Model Answers" },
        { type: "qa", pairs: [["What is the doctrine of Privity of Contract? Does it apply in India?", "The doctrine of Privity states that only a party to a contract can sue on it. In India, unlike English law, a third party (beneficiary) can sometimes sue on a contract made for his benefit — this is an exception recognised in Khwaja Muhammad Khan v. Hussaini Begum (1910). Other exceptions include trusts, assignment, agency, and liability in tort."], ["Explain 'anticipatory breach' of contract.", "Anticipatory breach occurs when a party repudiates his contractual obligation before the due date of performance (Section 39). The aggrieved party may either treat the contract as dissolved and immediately sue for damages, or keep the contract alive and wait for the due date. In Hochester v. De La Tour (1853), the court recognised the right to sue immediately on anticipatory breach."], ["What is 'Specific Performance' and when is it granted?", "Specific performance is an equitable remedy under the Specific Relief Act, 1963 whereby the court directs the party in breach to actually perform the contract. It is granted when monetary compensation is inadequate (e.g., contracts for unique property or goods). The 2018 amendment made specific performance a general rule rather than discretionary for contracts for immovable property."]] },
      ],
    },
    previous_papers: {
      sections: [
        { type: "heading", heading: "Contract Law – Previous Year Papers (2019–2023)" },
        { type: "heading", heading: "2023 Paper" },
        { type: "numbered", items: ["Discuss the essentials of a valid contract under the Indian Contract Act 1872. (15 marks)", "Explain the rule in Hadley v. Baxendale and its application under Section 73 of the ICA. (15 marks)", "Examine the doctrine of frustration under Section 56. Is COVID-19 pandemic a ground of frustration? (15 marks)", "Write short notes on: (a) Quasi-Contracts; (b) Contingent Contracts; (c) Unlawful Consideration. (5 marks each)", "Distinguish between void and voidable contracts with illustrations. (10 marks)"] },
        { type: "heading", heading: "2022 Paper" },
        { type: "numbered", items: ["Explain the different forms of coercion, undue influence, fraud and misrepresentation under the Indian Contract Act. (20 marks)", "Discuss the principles governing specific performance of contracts with reference to the Specific Relief (Amendment) Act 2018. (15 marks)", "Write short notes on: (a) Promissory Estoppel; (b) Novation and Rescission; (c) Indemnity and Guarantee. (5 marks each)"] },
      ],
    },
  },
  "Bharatiya Nyaya Sanhita (BNS)": {
    notes: {
      sections: [
        { type: "para", text: "The Bharatiya Nyaya Sanhita, 2023 (BNS) replaced the Indian Penal Code, 1860 (IPC) and came into force on 1 July 2024. It has 358 Sections organised in 20 Chapters." },
        { type: "heading", heading: "Key Changes from IPC to BNS" },
        { type: "bullets", items: ["Sedition (IPC S.124A) has been omitted. New Section 152 BNS deals with 'Acts endangering sovereignty, unity, and integrity of India.'", "Organised Crime (new S.111) and Terrorist Acts (new S.113) have been added.", "Hit-and-Run provisions: S.106(2) prescribes up to 10 years for causing death by rash driving and fleeing.", "Community Service introduced as a punishment for minor offences.", "Definition of 'murder' rationalised under S.101 (previously S.300 IPC)."] },
        { type: "heading", heading: "BNS vs IPC — Key Section Mapping" },
        { type: "bullets", items: ["IPC S.299 (Culpable Homicide) → BNS S.100", "IPC S.300 (Murder) → BNS S.101", "IPC S.302 (Punishment for Murder) → BNS S.103", "IPC S.304B (Dowry Death) → BNS S.80", "IPC S.376 (Rape) → BNS S.63", "IPC S.378 (Theft) → BNS S.303", "IPC S.415 (Cheating) → BNS S.318", "IPC S.441 (Criminal Trespass) → BNS S.329", "IPC S.499 (Defamation) → BNS S.356", "IPC S.124A (Sedition) → OMITTED (replaced by BNS S.152)"] },
        { type: "heading", heading: "Offences Against Women (Chapter V)" },
        { type: "bullets", items: ["S.63 – Rape: Minimum 10 years, extendable to life.", "S.70 – Gang rape: Minimum 20 years, extendable to life or death.", "S.74 – Assault with intent to outrage modesty.", "S.79 – Stalking: 1st offence 3 years, 2nd offence 5 years.", "S.77 – Voyeurism."] },
        { type: "heading", heading: "Offences Against Property (Chapter XVII)" },
        { type: "bullets", items: ["S.303 – Theft: up to 3 years + fine.", "S.308 – Extortion: up to 3 years + fine.", "S.309 – Robbery: up to 10 years + fine (or life if armed).", "S.316 – Cheating: up to 3 years + fine.", "S.329 – Mischief: up to 3 months + fine."] },
      ],
    },
    case_laws: {
      sections: [
        { type: "heading", heading: "K.M. Nanavati v. State of Maharashtra, AIR 1962 SC 605" },
        { type: "blocks", blocks: [["Court", "Supreme Court of India"], ["Facts", "Nanavati, a Naval Commander, shot and killed Ahuja who he believed was having an affair with his wife. He argued grave and sudden provocation."], ["Issue", "Whether killing under provocation amounts to culpable homicide not amounting to murder?"], ["Held", "The Supreme Court held that the time gap between the discovery of the affair and the killing was too long to constitute 'sudden and grave provocation' under Exception 1 to Section 300 IPC (now S.101 BNS Exception 1). Nanavati was convicted of murder. This was also the last jury trial in India, leading to abolition of jury system."]] },
        { type: "heading", heading: "State of Maharashtra v. Mohd. Sajid Husain, (2008) 1 SCC 213" },
        { type: "blocks", blocks: [["Facts", "The case involved interpretation of 'common intention' under Section 34 IPC (S.3(5) BNS)."], ["Held", "Common intention requires prior meeting of minds. Each accused must share a common intention at the time of the act. Direct evidence is not necessary — it can be inferred from circumstances."]] },
      ],
    },
  },
  "Code of Civil Procedure (CPC)": {
    notes: {
      sections: [
        { type: "para", text: "The Code of Civil Procedure, 1908 (CPC) governs the procedure for civil courts in India. It consists of 158 Sections in the main body and 51 Orders with Rules." },
        { type: "heading", heading: "Jurisdiction of Civil Courts" },
        { type: "para", text: "Jurisdiction is the power of a court to hear and determine a cause. Types: (1) Territorial/Local jurisdiction — determined by location of defendant/property or cause of action; (2) Pecuniary jurisdiction — based on value of suit; (3) Subject-matter jurisdiction — specific courts for specific matters (e.g., family courts, commercial courts); (4) Original and appellate jurisdiction." },
        { type: "heading", heading: "Res Judicata (Section 11)" },
        { type: "para", text: "Res judicata prevents relitigation of a matter already decided by a competent court. Essentials: (1) Former suit — same matter in issue; (2) Between same parties or those claiming under them; (3) Previously litigated and decided; (4) By a court competent to try the subsequent suit; (5) The matter was heard and finally decided. The doctrine serves the public policy principle — 'interest reipublicae ut sit finis litium' (it is in public interest that there should be an end to litigation)." },
        { type: "heading", heading: "Res Sub Judice (Section 10)" },
        { type: "para", text: "Section 10 bars a court from proceeding with a suit if the matter in issue is directly and substantially in issue in a previously filed suit between the same parties pending in the same or any other court in India competent to grant relief." },
        { type: "heading", heading: "Temporary Injunctions (Order XXXIX)" },
        { type: "para", text: "Three-part test for injunction: (1) Prima facie case in favour of applicant; (2) Balance of convenience in applicant's favour; (3) Irreparable injury if injunction is refused. Leading case: Dalpat Kumar v. Prahlad Singh (1992) 1 SCC 719." },
        { type: "heading", heading: "Written Statement and Plaint" },
        { type: "bullets", items: ["Plaint (Order VII): Must contain material facts, cause of action, relief claimed, value of suit.", "Written Statement (Order VIII): Must be filed within 30 days (extendable to 90 days) of service of summons. Must specifically deny all allegations.", "Order VIII Rule 10: If defendant fails to file WS, court may pronounce judgment.", "Amendment of pleadings: Allowed at any stage to determine real questions in controversy (Order VI Rule 17)."] },
      ],
    },
    case_laws: {
      sections: [
        { type: "heading", heading: "Manohar Lal Chopra v. Seth Hiralal, AIR 1962 SC 527" },
        { type: "blocks", blocks: [["Facts", "An injunction was granted under CPC even though the subject matter of the suit was arbitrable."], ["Held", "The Supreme Court held that Section 94 and Order XXXIX of the CPC give courts independent power to grant injunctions even when the matter is referred to arbitration. The section operates independently."]] },
        { type: "heading", heading: "Satyadhyan Ghosal v. Deorjin Debi, AIR 1960 SC 941" },
        { type: "blocks", blocks: [["Issue", "Scope and application of Section 11 CPC (Res Judicata)."], ["Held", "The principle of res judicata is based on public policy. Once a matter is heard and finally decided between parties by a competent court, neither party can re-agitate the same matter. The principle applies to issues of law as well as fact."]] },
      ],
    },
    bare_acts: {
      sections: [
        { type: "heading", heading: "CODE OF CIVIL PROCEDURE, 1908 – Key Provisions" },
        { type: "para", text: "Section 9 – Courts to try all civil suits unless barred: The Courts shall (subject to the provisions herein contained) have jurisdiction to try all suits of a civil nature excepting suits of which their cognizance is either expressly or impliedly barred." },
        { type: "para", text: "Section 10 – Stay of suit: No Court shall proceed with the trial of any suit in which the matter in issue is also directly and substantially in issue in a previously instituted suit between the same parties, or between parties under whom they or any of them claim, litigating under the same title where such suit is pending in the same or any other Court in India having jurisdiction to grant the relief claimed, or in any Court beyond the limits of India established or continued by the Central Government and having like jurisdiction." },
        { type: "para", text: "Section 11 – Res judicata: No Court shall try any suit or issue in which the matter directly and substantially in issue has been directly and substantially in issue in a former suit between the same parties, or between parties under whom they or any of them claim, litigating under the same title, in a Court competent to try such subsequent suit or the suit in which such issue has been subsequently raised, and has been heard and finally decided by such Court." },
        { type: "para", text: "Order I Rule 1 – Who may be joined as plaintiff: All persons may be joined in one suit as plaintiffs in whom any right to relief in respect of or arising out of the same act or transaction or series of acts or transactions is alleged to exist, whether jointly, severally or in the alternative, where if such persons brought separate suits, any common question of law or fact would arise." },
        { type: "para", text: "Order XXXIX Rule 1 – Cases in which temporary injunction may be granted: Where in any suit it is proved by affidavit or otherwise — (a) that any property in dispute in a suit is in danger of being wasted, damaged or alienated by any party to the suit, or wrongfully sold in execution of a decree, or (b) that the defendant threatens, or intends, to remove or dispose of his property with a view to defrauding his creditors, or (c) that the defendant threatens to dispossess the plaintiff or otherwise cause injury to the plaintiff in relation to any property in dispute in the suit, the Court may by order grant a temporary injunction to restrain such act." },
      ],
    },
    previous_papers: {
      sections: [
        { type: "heading", heading: "CPC – Previous Year Papers (2019–2023)" },
        { type: "heading", heading: "2023 Paper" },
        { type: "numbered", items: ["Explain the doctrine of Res Judicata and its essentials under Section 11 CPC. Distinguish it from Res Sub Judice. (20 marks)", "Discuss the conditions and procedure for grant of temporary injunction under Order XXXIX CPC. (15 marks)", "Examine the powers of an Executing Court under CPC. Can it go behind the decree? (15 marks)", "Write short notes on: (a) Interpleader suit; (b) Representative suit; (c) Set-off and Counter-claim. (5 marks each)"] },
        { type: "heading", heading: "2022 Paper" },
        { type: "numbered", items: ["Explain the concept of jurisdiction in civil courts. What is the consequence of a decree passed without jurisdiction? (15 marks)", "Discuss the rules relating to amendment of pleadings under Order VI Rule 17. When can amendment be refused? (15 marks)", "Write short notes on: (a) Arrest before judgment; (b) Summary suits; (c) Restitution. (5 marks each)"] },
      ],
    },
    important_questions: {
      sections: [
        { type: "heading", heading: "CPC – Important Questions with Model Answers" },
        { type: "qa", pairs: [["What is the difference between a decree and an order?", "A decree (Section 2(2) CPC) is the formal expression of an adjudication that conclusively determines the rights of the parties with regard to all or any of the matters in controversy in a suit. It may be preliminary, final, or partly both. An order (Section 2(14) CPC) is the formal expression of any decision of a civil court that is not a decree. Key distinction: a decree finally determines rights; an order need not be conclusive."], ["Explain the concept of 'cause of action' in CPC.", "Cause of action is the bundle of essential facts which a plaintiff must prove to get a decree. It must exist at the time the suit is filed (Section 9). The suit should be filed where the cause of action wholly or partly arises, or where the defendant resides/carries on business (Section 20 CPC)."]] },
      ],
    },
  },
};

function getDefaultContent(resource: ResourceInfo): { sections: Array<{ type: string; heading?: string; text?: string; items?: string[]; pairs?: Array<[string, string]>; blocks?: Array<[string, string]> }> } {
  const subjectKey = resource.subjectName;
  const catKey = resource.category;

  if (CONTENT[subjectKey] && CONTENT[subjectKey][catKey]) {
    return CONTENT[subjectKey][catKey];
  }

  if (CONTENT[subjectKey]) {
    const available = Object.keys(CONTENT[subjectKey]);
    if (available.length > 0) return CONTENT[subjectKey][available[0]];
  }

  return {
    sections: [
      { type: "para", text: `This document is part of the AskUs academic resource library for Indian law students. It covers ${resource.title} under the subject ${resource.subjectName}.` },
      { type: "heading", heading: "Overview" },
      { type: "para", text: resource.description },
      { type: "heading", heading: "Key Topics Covered" },
      { type: "bullets", items: resource.tags?.map(t => t.replace(/^#/, "").replace(/-/g, " ")) ?? ["Fundamental principles", "Legislative framework", "Judicial precedents", "Important provisions"] },
      { type: "heading", heading: "Examination Tip" },
      { type: "para", text: "For best results in examination, focus on understanding the underlying principles, landmark case laws, and important statutory provisions. Practice writing structured answers with proper headings, case citations, and relevant sections." },
    ],
  };
}

export function generateResourcePdf(resource: ResourceInfo, res: Response): void {
  const safeTitle = resource.title.replace(/[^a-zA-Z0-9\s\-_]/g, "").replace(/\s+/g, "_").substring(0, 80);

  const doc = new PDFDocument({ margin: 0, size: "A4", bufferPages: true });

  const chunks: Buffer[] = [];
  doc.on("data", (chunk: Buffer) => chunks.push(chunk));
  doc.on("end", () => {
    const pdfBuffer = Buffer.concat(chunks);
    res.setHeader("Content-Type", "application/pdf");
    res.setHeader("Cache-Control", "no-cache");
    res.setHeader("Content-Disposition", `attachment; filename="${safeTitle}.pdf"`);
    res.setHeader("Content-Length", pdfBuffer.length);
    res.send(pdfBuffer);
  });
  doc.on("error", (err: Error) => {
    console.error("PDF generation error:", err);
    if (!res.headersSent) {
      res.status(500).json({ error: "PDF generation failed" });
    }
  });

  const content = getDefaultContent(resource);

  drawHeader(doc, resource);
  drawResourceTitle(doc, resource);

  for (const section of content.sections) {
    if (doc.y > doc.page.height - 100) {
      doc.addPage({ margin: 0 });
      drawHeader(doc, resource);
      doc.moveDown(5.5);
    }

    if (section.type === "heading" && section.heading) {
      sectionHeading(doc, section.heading);
    } else if (section.type === "para" && section.text) {
      paragraph(doc, section.text);
    } else if (section.type === "bullets" && section.items) {
      bulletList(doc, section.items);
    } else if (section.type === "numbered" && section.items) {
      numberedList(doc, section.items);
    } else if (section.type === "qa" && section.pairs) {
      for (const [q, a] of section.pairs) {
        if (doc.y > doc.page.height - 120) {
          doc.addPage({ margin: 0 });
          drawHeader(doc, resource);
          doc.moveDown(5.5);
        }
        qaPair(doc, q, a);
      }
    } else if (section.type === "blocks" && section.blocks) {
      for (const [label, val] of section.blocks) {
        if (doc.y > doc.page.height - 100) {
          doc.addPage({ margin: 0 });
          drawHeader(doc, resource);
          doc.moveDown(5.5);
        }
        caseBlock(doc, label, val);
      }
    }
  }

  const range = doc.bufferedPageRange();
  for (let i = 0; i < range.count; i++) {
    doc.switchToPage(i);
    drawFooter(doc, i + 1);
  }

  doc.end();
}
