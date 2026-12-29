// Analyst challenges: short "apply the idea in a new setting" problems used in today's mission and
// the daily challenge. Every setting is fictional (the countries do not exist), so the player has
// to reason from the concept rather than recall a headline. Imported only by server code and the
// standalone demo backend: the answer keys never ship in the normal browser bundle.
//
// In the source below the first choice is always the right one; choices are laid out in a fixed,
// well-mixed order at load time (see CHALLENGES).
import type { DeskId } from "@/lib/game/desks";

export interface Challenge {
  id: string;
  desk: DeskId;
  /** the idea being applied, shown after answering */
  concept: string;
  /** the fictional situation */
  scenario: string;
  question: string;
  choices: string[];
  answer: number;
  why: string;
}

type Raw = Omit<Challenge, "answer">;

const RAW: Raw[] = [
  // ------------------------------------------------------------ economy
  {
    id: "eco-tariff-price",
    desk: "economy",
    concept: "Tariffs",
    scenario: "Norvale puts a 25% tariff on imported washing machines to protect its own factories. Most washing machines sold in Norvale are imported.",
    question: "What is the most likely effect inside Norvale in the first year?",
    choices: [
      "Washing machines cost shoppers more, and local makers gain room to raise prices or sell more",
      "Foreign exporters pay the whole tariff out of their profits, so prices in Norvale's shops do not change at all",
      "Washing machines get cheaper because there is less foreign competition",
      "Norvale's exports of washing machines rise sharply",
    ],
    why: "A tariff is a tax paid by the importer when goods cross the border. Much of it is usually passed on to buyers, and local producers facing less competition can charge more. Who bears the cost in the end depends on how easily buyers and sellers can switch.",
  },
  {
    id: "eco-rate-rise",
    desk: "economy",
    concept: "Interest rates and inflation",
    scenario: "Prices in Tessara are rising 9% a year. Its central bank raises its main interest rate from 3% to 6%.",
    question: "What is the central bank trying to do?",
    choices: [
      "Make borrowing dearer so spending cools and price rises slow down",
      "Make borrowing cheaper so businesses invest more",
      "Raise more money for the government, which receives the extra interest that borrowers pay",
      "Force shops to cut prices by law",
    ],
    why: "Higher interest rates make loans and mortgages cost more, so households and firms borrow and spend less. Weaker demand takes pressure off prices. The cost is slower growth and, often, higher unemployment for a time.",
  },
  {
    id: "eco-currency-fall",
    desk: "economy",
    concept: "Exchange rates",
    scenario: "The currency of Kaldor loses 30% of its value against the dollar in a month. Kaldor imports most of its fuel and exports coffee.",
    question: "Who inside Kaldor is hurt most directly?",
    choices: [
      "Drivers and anyone buying imported fuel, which now costs far more in local money",
      "Coffee exporters, because the dollars they earn abroad are now worth less when they change them at home",
      "Foreign tourists visiting Kaldor",
      "Nobody: exchange rates only matter to banks",
    ],
    why: "A weaker currency makes imports dearer and exports more competitive. Coffee growers paid in dollars gain when they convert to local money, and tourists find Kaldor cheap. Importers and consumers of foreign goods carry the pain.",
  },
  {
    id: "eco-sanction-bypass",
    desk: "economy",
    concept: "Sanctions",
    scenario: "A group of countries bans imports of oil from Varesh. Within months Varesh is selling almost the same volume, at a discount, to 2 large countries that did not join the ban.",
    question: "What does this tell an analyst about the sanctions?",
    choices: [
      "They cut Varesh's income per barrel but will not stop its exports unless more buyers join",
      "They have failed completely, because Varesh sells the same number of barrels and so loses nothing",
      "They have worked: Varesh can no longer sell oil",
      "They prove the 2 buyers are military allies of Varesh",
    ],
    why: "Sanctions bite hardest when they are broad. Partial sanctions usually reroute trade rather than end it: the target sells to others, often at a discount, so it loses revenue without being cut off. Buying discounted oil is a commercial choice and does not by itself show an alliance.",
  },
  {
    id: "eco-debt-default",
    desk: "economy",
    concept: "Sovereign debt",
    scenario: "Maruvia owes foreign lenders more than it can repay this year. It asks the IMF for an emergency loan.",
    question: "What does the IMF typically require in return?",
    choices: [
      "A programme of policy changes, such as cutting the deficit, meant to make the debt payable",
      "Ownership of Maruvia's ports and mines until the last payment on the loan has been made",
      "That Maruvia hand over territory as security",
      "Nothing: IMF loans are grants",
    ],
    why: "IMF lending comes with conditions, often spending cuts, tax rises or reforms, intended to restore a country's ability to repay. Those conditions are frequently unpopular at home, which is why IMF programmes are politically sensitive.",
  },
  // ------------------------------------------------------------ energy
  {
    id: "ene-single-supplier",
    desk: "energy",
    concept: "Energy security",
    scenario: "Ostrava buys 80% of its natural gas from one neighbour through a single pipeline. Relations between the 2 governments are getting worse.",
    question: "Which risk rises most for Ostrava?",
    choices: [
      "The supplier can use gas as leverage, and a cut-off would leave Ostrava with few quick alternatives",
      "The neighbour will send more gas than Ostrava can use, which will push its own gas producers out of business",
      "Ostrava will be forced to export gas",
      "None: pipelines cannot be shut for political reasons",
    ],
    why: "Depending on one supplier and one route creates a point of pressure. Diversifying, through other suppliers, LNG terminals, storage or domestic generation, costs money up front but reduces how much any single partner can squeeze.",
  },
  {
    id: "ene-chokepoint",
    desk: "energy",
    concept: "Chokepoints",
    scenario: "A narrow strait carries a fifth of the world's seaborne oil. Fighting nearby makes insurers refuse to cover tankers passing through.",
    question: "What happens to oil prices in countries far from the fighting?",
    choices: [
      "They tend to rise, because oil is traded on a world market and supply has become riskier",
      "Nothing changes, because countries that buy their oil elsewhere are not touched by events in the strait",
      "They fall, because tankers stay in port",
      "They are fixed by OPEC and cannot move",
    ],
    why: "Oil is priced globally. When a chokepoint is threatened, buyers everywhere compete for the remaining supply and pay a risk premium, even if their own oil never passes through the strait.",
  },
  {
    id: "ene-cartel-cut",
    desk: "energy",
    concept: "Producer cartels",
    scenario: "A group of oil exporters agrees that each member will pump 5% less to push prices up. One member quietly keeps pumping at full capacity.",
    question: "Why is this a recurring problem for such groups?",
    choices: [
      "Each member gains by selling more at the higher price while the others hold back, so cheating is tempting",
      "Pumping less oil is technically impossible",
      "International law forbids any production cuts",
      "Higher prices make buyers stop using oil within weeks, so every member that keeps the deal loses money at once",
    ],
    why: "A production cut works only if members stick to it. But the best position for any single member is to let the others cut while it sells more at the raised price. That incentive to free-ride is why quota discipline is the central struggle inside producer groups.",
  },
  {
    id: "ene-mineral-processing",
    desk: "energy",
    concept: "Critical minerals",
    scenario: "Lithium is mined in many countries, but 70% of it is refined into battery-grade material in a single country, Corvania.",
    question: "Where does the real supply risk sit for battery makers elsewhere?",
    choices: [
      "In refining: Corvania could restrict exports even though the ore comes from many places",
      "In mining: the ore comes from so many countries that no buyer can be sure of its quality",
      "Nowhere: mined ore can be used in batteries directly",
      "In shipping: lithium cannot be moved by sea",
    ],
    why: "A supply chain is only as diverse as its narrowest stage. If processing is concentrated, the processor holds leverage regardless of how many mines exist. This is why governments worried about minerals invest in refining, not just mining.",
  },
  {
    id: "ene-subsidy",
    desk: "energy",
    concept: "Fuel subsidies",
    scenario: "The government of Zelonia keeps petrol at half the world price. Global oil prices double, and the cost of the subsidy now eats a quarter of the budget.",
    question: "What is the government's core dilemma?",
    choices: [
      "Cutting the subsidy saves the budget but raises prices at the pump and risks protests",
      "Cutting the subsidy would lower petrol prices",
      "Keeping the subsidy is free for a country with its own oil, but voters dislike cheap petrol",
      "There is no dilemma: subsidies pay for themselves",
    ],
    why: "Fuel subsidies are popular and expensive. When world prices jump, the bill balloons, but removing them hits living costs at once. Many governments have faced unrest after cutting fuel subsidies, so reforms are often gradual and paired with direct help for poorer households.",
  },
  // ------------------------------------------------------------ security
  {
    id: "sec-deterrence",
    desk: "security",
    concept: "Deterrence",
    scenario: "Brenmark fears an attack from a larger neighbour. It signs a defence pact with a major power, which stations troops on Brenmark's soil.",
    question: "How is this meant to keep the peace?",
    choices: [
      "It raises the expected cost of attacking, so the neighbour is less likely to try",
      "It gives Brenmark enough troops to defeat the neighbour alone, so it no longer needs allies",
      "It legally obliges the neighbour to disarm",
      "It removes the cause of the dispute",
    ],
    why: "Deterrence works on an opponent's calculations: an attack must look more costly than it is worth. Stationed allied troops act as a 'tripwire' that makes the ally's involvement credible. It manages the threat without resolving the underlying dispute.",
  },
  {
    id: "sec-security-dilemma",
    desk: "security",
    concept: "The security dilemma",
    scenario: "Arden buys new missiles, saying they are purely defensive. Its rival Calder responds by buying more of its own. Arden then orders still more.",
    question: "What is this spiral called, and why does it happen?",
    choices: [
      "A security dilemma: steps one side takes to feel safer make the other feel threatened",
      "A proxy war: both sides are fighting through third parties",
      "Collective security: both sides buy weapons because they belong to the same alliance and share its costs",
      "Appeasement: each side is giving in to the other",
    ],
    why: "Because states cannot be sure of each other's intentions, defensive preparations can look offensive from the other side. Each response confirms the other's fears. Arms control, transparency and hotlines are attempts to break that loop.",
  },
  {
    id: "sec-ceasefire-vs-peace",
    desk: "security",
    concept: "Ceasefire versus peace agreement",
    scenario: "After 2 years of war, the governments of Halden and Rovia agree to stop shooting from midnight. Borders, prisoners and reparations are left for later talks.",
    question: "What has actually been agreed?",
    choices: [
      "A ceasefire: the fighting pauses, but the dispute itself is not settled",
      "A peace treaty: the war is legally over, and the details of borders and prisoners follow automatically",
      "An armistice that makes Halden the winner",
      "A surrender by Rovia",
    ],
    why: "A ceasefire stops the violence; a peace agreement settles the issues behind it. Many ceasefires hold for years without a settlement, and many collapse. An analyst watches whether the follow-on talks begin and whether violations are punished.",
  },
  {
    id: "sec-proxy",
    desk: "security",
    concept: "Proxy conflict",
    scenario: "In Tamsin's civil war, one outside power arms the government and a rival power arms the rebels. Neither sends its own troops.",
    question: "Why might both outside powers prefer this arrangement?",
    choices: [
      "They can weaken a rival's position while limiting their own casualties and the risk of direct war",
      "It guarantees the war will end quickly",
      "International law lets states arm others freely, but it bans them from ever sending their own troops abroad",
      "It costs them nothing",
    ],
    why: "Backing local forces lets a power pursue its aims at lower cost and with deniability. The price is paid locally: outside support tends to prolong wars, because each side can be resupplied whenever it starts to lose.",
  },
  {
    id: "sec-blockade",
    desk: "security",
    concept: "Coercion short of war",
    scenario: "The navy of Durran begins 'inspecting' every cargo ship heading to the island of Pell, turning many back. No shots are fired.",
    question: "What is Durran doing?",
    choices: [
      "Applying coercion below the threshold of open war, daring others to be the first to use force",
      "Carrying out a routine customs check with no political meaning",
      "Making a formal declaration of war on Pell, which every ship's captain must be told about before the search",
      "Protecting Pell's shipping from pirates",
    ],
    why: "Quarantines, inspections and blockades squeeze a target while leaving the decision to escalate to someone else. This 'grey zone' pressure is hard to answer: responding with force looks like starting the war, while not responding lets the squeeze work.",
  },
  // ------------------------------------------------------------ diplomacy
  {
    id: "dip-veto",
    desk: "diplomacy",
    concept: "The Security Council veto",
    scenario: "13 of the 15 members of the UN Security Council vote for a resolution demanding a ceasefire. One of the 5 permanent members votes against.",
    question: "What happens to the resolution?",
    choices: [
      "It fails: a 'no' from any permanent member blocks it, whatever the majority",
      "It passes, because it has more than the 9 votes needed and a single 'no' cannot stop a large majority",
      "It passes but applies only to the 13 countries that voted for it",
      "It goes to the International Court of Justice to decide",
    ],
    why: "A Security Council resolution needs 9 votes and no veto from the 5 permanent members (China, France, Russia, the United Kingdom and the United States). This is why the Council is often paralysed when a permanent member or its close partner is involved.",
  },
  {
    id: "dip-mediator",
    desk: "diplomacy",
    concept: "Mediation",
    scenario: "Two governments at war refuse to meet face to face. A small neutral state offers to carry messages between them and host talks.",
    question: "What makes a mediator useful to both sides?",
    choices: [
      "Both trust it enough to pass on proposals, and neither loses face by 'talking to the enemy' directly",
      "It has the power to force both sides to sign",
      "It studies the evidence from both sides and then decides which of them is legally right, as a court would",
      "It replaces the 2 governments at the table",
    ],
    why: "Mediators lower the cost of talking. They carry messages, test ideas neither side wants to propose openly, and give leaders cover at home. A mediator has influence, not command: the parties still have to agree.",
  },
  {
    id: "dip-recognition",
    desk: "diplomacy",
    concept: "Recognition and sovereignty",
    scenario: "A region of Serrano declares independence and sets up its own government. Only 3 countries recognise it; Serrano says it remains part of its territory.",
    question: "Why does recognition by other states matter so much to the new government?",
    choices: [
      "Without it, joining international organisations, signing treaties and trading normally are all much harder",
      "Once 3 countries recognise it, it becomes a full UN member, and the other states must then accept its passports",
      "Recognition decides who wins militarily",
      "It does not matter: declaring independence is enough",
    ],
    why: "Statehood in practice depends heavily on others accepting it. A government can control territory and still be shut out of the UN, world finance and aviation or postal systems. UN membership needs a Security Council recommendation and a two-thirds vote of the General Assembly.",
  },
  {
    id: "dip-two-level",
    desk: "diplomacy",
    concept: "Negotiating at 2 levels",
    scenario: "The leaders of Veyra and Olmstead agree a border deal at a summit. Veyra's parliament, where the opposition holds a majority, must approve it.",
    question: "What should an analyst watch next?",
    choices: [
      "Whether Veyra's leader can get the deal through at home, since a signed deal is not yet a deal in force",
      "Nothing: once leaders sign, the agreement is in force",
      "Only the reaction in Olmstead, because the signature of Veyra's leader already binds Veyra's parliament and courts",
      "Whether the UN Secretary-General approves the deal",
    ],
    why: "Leaders negotiate with each other and with their own politics at the same time. Many agreements are signed and then stall in ratification. The distinction between announced, signed, ratified and implemented is one of the most useful an analyst can keep.",
  },
  {
    id: "dip-sanction-relief",
    desk: "diplomacy",
    concept: "Sequencing concessions",
    scenario: "Country A wants sanctions lifted before it limits its weapons programme. Country B wants the limits verified before lifting anything.",
    question: "What kind of deal design usually breaks this deadlock?",
    choices: [
      "Step-by-step: each side makes a small, verifiable move in return for a matching move",
      "One side gives up everything first to show good faith, and trusts the other to answer later",
      "Both sides drop the talks and try again in 10 years",
      "A third country decides who goes first by lottery",
    ],
    why: "When neither side trusts the other to deliver, phased and verified exchanges let each test the other at low risk. If one side cheats, the other has given up only a little. Most arms control and sanctions-relief deals are built this way.",
  },
  // ------------------------------------------------------------ power
  {
    id: "pow-coalition",
    desk: "power",
    concept: "Coalition government",
    scenario: "In Lindor's election the largest party wins 34% of the seats in parliament. No party has a majority.",
    question: "What usually happens next in a parliamentary system?",
    choices: [
      "Parties negotiate to form a coalition that together commands a majority",
      "The largest party governs alone for a full term, because it won more seats than any other",
      "The election is automatically rerun until one party wins 50%",
      "The head of state rules by decree",
    ],
    why: "In parliamentary systems the government must hold the confidence of parliament. Without a majority, parties bargain over posts and policy to build one. The largest party does not always end up leading: what counts is who can assemble a majority.",
  },
  {
    id: "pow-no-confidence",
    desk: "power",
    concept: "Votes of no confidence",
    scenario: "A small party leaves Lindor's governing coalition, which now holds 48% of the seats. The opposition calls a vote of no confidence.",
    question: "What is at stake in that vote?",
    choices: [
      "If a majority votes against the government, it falls and a new one must be formed or an election held",
      "Nothing binding: it is a symbolic protest",
      "If a majority votes against the government, the opposition leader becomes president for the rest of the term",
      "The courts decide whether the government may continue",
    ],
    why: "A government that loses the confidence of parliament cannot continue. The result is a new coalition, a caretaker government or an early election, depending on the country's rules. Coalition arithmetic is therefore a constant source of political risk.",
  },
  {
    id: "pow-term-limits",
    desk: "power",
    concept: "Term limits",
    scenario: "The president of Quessa is in his final permitted term. His party proposes changing the constitution so that he can run again.",
    question: "Why do analysts treat this as a warning sign for a democracy?",
    choices: [
      "Term limits are a check on entrenched power; removing them for a sitting leader weakens that check",
      "A constitution can never be changed legally, so any proposal to amend one is already an attack on democracy",
      "It means an election will not be held",
      "It always leads to a military coup",
    ],
    why: "Changing the rules to benefit the person currently in power is a common step in democratic backsliding. It is not proof on its own: the analyst also asks how the change is made, whether courts and voters can block it, and whether elections stay competitive.",
  },
  {
    id: "pow-turnout",
    desk: "power",
    concept: "Reading election results",
    scenario: "A referendum in Ostrel passes with 95% in favour. Turnout was 31%, and the main opposition told its supporters to stay home.",
    question: "What is the most careful way to describe the result?",
    choices: [
      "The measure passed, but a boycott means the 95% does not show how the whole public feels",
      "The measure is backed by 95% of Ostrel's people, since those who stayed at home would have voted the same way",
      "The result is automatically invalid",
      "Most of the public opposed the measure",
    ],
    why: "A share of votes cast is not a share of the population. Under a boycott, opponents are missing from the count, so both '95% support it' and 'most oppose it' go beyond the evidence. Turnout and who took part are part of the result.",
  },
  {
    id: "pow-caretaker",
    desk: "power",
    concept: "Caretaker governments",
    scenario: "After an inconclusive election, Morwen's outgoing prime minister stays on while parties negotiate. A major trade treaty is waiting to be signed.",
    question: "What would normally be expected of the outgoing government?",
    choices: [
      "To handle routine business and leave major new commitments to the incoming government",
      "To sign as many long-term deals as it can, so that the next government cannot undo its work",
      "To dissolve parliament and cancel the negotiations",
      "To hand power to the army until talks end",
    ],
    why: "By convention a caretaker government keeps the state running but avoids big, hard-to-reverse decisions, because it lacks a fresh mandate. How strictly this is followed varies by country and is sometimes disputed.",
  },
  // ------------------------------------------------------------ tech
  {
    id: "tec-export-controls",
    desk: "tech",
    concept: "Export controls",
    scenario: "Astoria bans its companies from selling the most advanced computer chips to Meridia, citing military uses.",
    question: "What is the likeliest long-term response from Meridia?",
    choices: [
      "Heavy investment in building its own chip industry, even at high cost",
      "Giving up on advanced computing altogether",
      "Dropping its own research, because buying older chips is always cheaper than building factories",
      "No response, because chips are easy to substitute",
    ],
    why: "Export controls slow a rival in the short term but give it a strong reason to become self-sufficient. The open question is always how long the lead lasts, and whether allies who make similar technology apply the same controls.",
  },
  {
    id: "tec-attribution",
    desk: "tech",
    concept: "Attribution in cyberspace",
    scenario: "A cyberattack shuts down hospitals in Pellan. The government blames a neighbouring state within hours but publishes no evidence.",
    question: "How should a careful analyst record this?",
    choices: [
      "As an allegation by Pellan's government, pending technical evidence or independent confirmation",
      "As a confirmed attack by the neighbouring state, because a government would not accuse another without proof",
      "As proof that no state was involved",
      "As an act of war under international law",
    ],
    why: "Tracing a cyberattack to its author is slow and uncertain: attackers route through other countries and imitate one another. A fast official accusation is a fact about what the government said, not yet a fact about who did it.",
  },
  {
    id: "tec-cables",
    desk: "tech",
    concept: "Undersea cables",
    scenario: "Two of the 3 undersea cables linking the island state of Tavi to the world are cut in the same week.",
    question: "Why does this matter far beyond slow video calls?",
    choices: [
      "Banking, trade and government communications all ride on those cables, with satellites able to carry only a fraction",
      "Undersea cables carry only television",
      "It hardly does: almost all international data already travels by satellite, so the cables are only kept as a spare",
      "Cables are owned by the UN, which will repair them at once",
    ],
    why: "Nearly all intercontinental data, including financial transactions, moves through undersea fibre-optic cables. Cuts are usually accidents (anchors, fishing), but their concentration at a few landing points makes them a strategic vulnerability.",
  },
  {
    id: "tec-data-rules",
    desk: "tech",
    concept: "Data sovereignty",
    scenario: "Kestrel passes a law requiring that personal data about its citizens be stored on servers inside the country.",
    question: "Which trade-off does this create?",
    choices: [
      "More legal control over the data for Kestrel, but higher costs for firms and possibly fewer services",
      "Better privacy for everyone at no cost, because where data is stored makes no difference to the companies",
      "Faster internet for everyone in Kestrel",
      "An end to all foreign investment by law",
    ],
    why: "Data localisation gives a state jurisdiction over data and can protect it from foreign access, but it fragments services, raises costs and can also make domestic surveillance easier. Whether it improves privacy depends on the state's own rules.",
  },
  {
    id: "tec-dual-use",
    desk: "tech",
    concept: "Dual-use technology",
    scenario: "A company in Norvale sells a drone designed for crop spraying. A foreign army starts buying it in bulk.",
    question: "Why is this hard for regulators to control?",
    choices: [
      "The same product has peaceful and military uses, so banning it also hits ordinary trade",
      "Drones cannot physically be used by armies",
      "Trade rules cover only weapons sold by governments, so a private company can never be asked for a licence",
      "It is not hard: civilian goods can never be restricted",
    ],
    why: "Dual-use goods serve both civilian and military ends. Controls have to judge the buyer and the likely use, not just the item, which is why they rely on licences, end-user checks and lists that are constantly argued over.",
  },
  // ------------------------------------------------------------ humanitarian
  {
    id: "hum-refugee-idp",
    desk: "humanitarian",
    concept: "Refugees and internally displaced people",
    scenario: "Fighting in Sorrel forces 400,000 people from their homes. 300,000 move to other parts of Sorrel; 100,000 cross into neighbouring Ibren.",
    question: "How are these 2 groups described under international law?",
    choices: [
      "The 300,000 are internally displaced people; the 100,000 who crossed a border may be refugees",
      "All 400,000 are refugees, because anyone who has to leave home during a war has that legal status",
      "All 400,000 are economic migrants",
      "Only people living in camps count as refugees",
    ],
    why: "A refugee has crossed an international border and cannot return because of persecution or conflict; the 1951 Refugee Convention protects them. People displaced inside their own country stay under their government's responsibility, even when that government caused the flight.",
  },
  {
    id: "hum-famine-declaration",
    desk: "humanitarian",
    concept: "How famine is declared",
    scenario: "Aid agencies warn that a besieged region of Dantar is 'at risk of famine'. A month later, experts formally classify famine there.",
    question: "What changed between the warning and the classification?",
    choices: [
      "Measured thresholds for hunger, child malnutrition and deaths were crossed, according to the evidence gathered",
      "The UN Security Council voted to call it a famine",
      "Food prices in Dantar's markets rose above a fixed level, which sets off the famine label automatically",
      "The government of Dantar asked for the label",
    ],
    why: "Famine is a technical classification (IPC Phase 5) with thresholds for extreme food shortage, acute malnutrition and mortality. By the time it is declared, many deaths have already happened, which is why 'risk of famine' warnings matter.",
  },
  {
    id: "hum-access",
    desk: "humanitarian",
    concept: "Humanitarian access",
    scenario: "Warehouses near the border of Dantar are full of food, but an armed group controlling the roads refuses to let convoys through.",
    question: "What is the main obstacle to relief here?",
    choices: [
      "Access: aid exists but cannot reach people without the consent of those who control the territory",
      "Supply: there is not enough food in the world",
      "Funding: the food in the warehouses has not been paid for, so the agencies are not allowed to hand it out",
      "Weather: convoys cannot drive in the dry season",
    ],
    why: "Modern famines are mostly about access and conflict, not global shortage. Aid agencies negotiate with whoever holds the ground. Under the laws of war, parties must allow rapid passage of relief for civilians in need.",
  },
  {
    id: "hum-proportionality",
    desk: "humanitarian",
    concept: "The laws of war",
    scenario: "An army identifies an enemy command post inside a crowded apartment block.",
    question: "What does international humanitarian law require of the attacker?",
    choices: [
      "To weigh expected civilian harm against the military gain and take feasible precautions; excessive harm makes the attack unlawful",
      "Nothing more: once the enemy uses a building, the attacker may destroy it by any means, and all harm to civilians there is the enemy's responsibility alone",
      "Never to attack any building that contains a civilian",
      "To get permission from the UN before each strike",
    ],
    why: "The rules of distinction, proportionality and precaution apply even when the other side breaks the law by placing forces among civilians. A military target does not remove the duty to limit civilian harm, and expected harm must not be excessive compared with the advantage.",
  },
  {
    id: "hum-aid-neutrality",
    desk: "humanitarian",
    concept: "Neutrality of aid",
    scenario: "An aid organisation working on both sides of a front line is asked by one government to share the locations of clinics in rebel areas.",
    question: "Why would the organisation refuse?",
    choices: [
      "Its access depends on all sides trusting that it takes no part in the fighting",
      "Aid organisations are barred from talking to governments",
      "Clinics in rebel areas count as military targets, so naming them would be a crime",
      "It would have to pay tax on the information",
    ],
    why: "Humanitarian work rests on neutrality, impartiality and independence. If one side sees aid workers as helping its enemy, they lose access and become targets. Guarding that trust can mean refusing requests that look harmless.",
  },
  // ------------------------------------------------------------ tradecraft
  {
    id: "trd-official-statement",
    desk: "tradecraft",
    concept: "A statement is not the same as the fact",
    scenario: "A defence ministry announces that its forces shot down 40 enemy drones overnight. Reporters confirm the ministry said this; nobody independent has counted the wreckage.",
    question: "What exactly has been confirmed?",
    choices: [
      "That the ministry made the claim. The number of drones shot down is still unverified",
      "That 40 drones were shot down, because reporters repeated the ministry's number in their stories",
      "That no drones were shot down",
      "That the reporters are biased",
    ],
    why: "A verified statement that an official said something does not establish the underlying claim. Careful reporting attributes it ('the ministry said') until there is independent evidence. Wartime figures from any party deserve that treatment.",
  },
  {
    id: "trd-single-source",
    desk: "tradecraft",
    concept: "Corroboration",
    scenario: "One anonymous post says a president has secretly resigned. It is shared 2 million times. No news agency has confirmed it.",
    question: "How much does the 2 million shares add to its reliability?",
    choices: [
      "Nothing: it is still one unverified source, repeated",
      "A great deal: 2 million people would not all share something without checking it first",
      "It proves the post is false",
      "It makes it a confirmed fact once it passes 1 million",
    ],
    why: "Repetition is not corroboration. A claim is corroborated when independent sources with their own access to the facts agree. A million copies of one post are still one source.",
  },
  {
    id: "trd-correlation",
    desk: "tradecraft",
    concept: "Correlation and causation",
    scenario: "Protests in Ravel began the week after a new fuel tax. A minister says the tax 'obviously' caused them. Food prices had also doubled that month, and an opposition leader had just been arrested.",
    question: "What is the sound analytic judgement?",
    choices: [
      "The tax may be one cause, but timing alone cannot separate it from the other triggers",
      "The tax is the main cause, because the protests began soon after it and a minister confirmed the link",
      "The tax played no part, because other things also happened",
      "Protests never have causes",
    ],
    why: "Events that follow one another are not necessarily cause and effect. With several plausible triggers, the careful move is to list the competing explanations and ask what evidence would tell them apart, such as what protesters themselves are demanding.",
  },
  {
    id: "trd-estimative",
    desk: "tradecraft",
    concept: "Estimative language",
    scenario: "An analyst writes: 'It is likely that the ceasefire will hold through the month.' The ceasefire collapses after 10 days.",
    question: "Was the analyst wrong?",
    choices: [
      "Not necessarily: 'likely' leaves real room for the other outcome. Judge the reasoning and the record over many forecasts",
      "Yes: the ceasefire collapsed, so the forecast was wrong, and the analyst should have used a word that leaves no room for a second outcome",
      "No: forecasts cannot be evaluated at all",
      "Yes, and the analyst should have said 'certain' to be safe",
    ],
    why: "'Likely' means roughly a 55 to 80% chance, so the other outcome should happen some of the time. One result cannot settle whether a probability was well judged. Calibration is tested across many forecasts: of the things you called likely, about 2 in 3 should happen.",
  },
  {
    id: "trd-headline",
    desk: "tradecraft",
    concept: "Neutral headlines",
    scenario: "A court in Elmar rules that a planned election can go ahead. The opposition had asked for a delay.",
    question: "Which headline is the most neutral and accurate?",
    choices: [
      "Elmar court rules election can go ahead, rejecting opposition request for delay",
      "Court crushes opposition's desperate bid to stop vote",
      "Judges hand ruling party a gift before election",
      "Democracy saved as court defies critics",
    ],
    why: "A neutral headline says who did what, without loaded verbs ('crushes'), motives it cannot know ('a gift') or verdicts on the outcome ('democracy saved'). Each of the others tells the reader what to think before giving them the facts.",
  },
];

function hash(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  return h >>> 0;
}

/** Fixed, well-mixed choice order per challenge, so the right answer is not always first. */
function layout(c: Raw): Challenge {
  let seed = hash(`ch:${c.id}`) || 1;
  const rnd = () => ((seed = Math.imul(seed ^ (seed >>> 15), 2246822507) ^ Math.imul(seed ^ (seed >>> 13), 3266489909)) >>> 0) / 4294967296;
  const order = c.choices.map((_, i) => i);
  for (let i = order.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [order[i], order[j]] = [order[j]!, order[i]!];
  }
  return { ...c, choices: order.map((i) => c.choices[i]!), answer: order.indexOf(0) };
}

export const CHALLENGES: Challenge[] = RAW.map(layout);
export const CHALLENGES_BY_ID = new Map(CHALLENGES.map((c) => [c.id, c]));

/** What the browser may see before answering. */
export type PublicChallenge = Omit<Challenge, "answer" | "why">;
export const toPublicChallenge = ({ id, desk, concept, scenario, question, choices }: Challenge): PublicChallenge => ({ id, desk, concept, scenario, question, choices });
