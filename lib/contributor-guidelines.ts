// Add the receiving email here to show a clickable contact link on the guest-post page.
export const CONTRIBUTOR_EMAIL: string = 'merceralexrusskie@gmail.com';
export const SPONSORED_PLACEMENT_POLICY = 'The fee covers editorial review, publication of approved content, and any promotion agreed in writing. Published paid articles are labelled Sponsored Content. Links included as part of the placement use rel="sponsored". Payment does not buy ranking credit, indexing, or a favourable review.';

// Canonical pricing data - source of truth for all contribution packages.
// Keep in sync with GuestPostSubmission.packageType in lib/types.ts.
export const contributorPackages = [
  {
    id: 'bulk',
    tier: 'Bulk Package',
    accentColor: 'brand-purple',
    badge: 'Best Value',
    price: '$120',
    per: '/ 5 articles',
    saving: 'Save $30 vs Standard',
    description: 'Book five sponsored placements at a discounted rate. Each article is reviewed before it is approved for publication.',
    features: ['5 sponsored articles', 'Priority scheduling', 'Dedicated account manager'],
    packageType: 'Bulk Package ($120 / 5 articles)' as const,
  },
  {
    id: 'standard',
    tier: 'Standard',
    accentColor: 'brand-amber',
    badge: null,
    price: '$30',
    per: null,
    saving: null,
    description: 'Publish one approved sponsored article for BondsGame readers.',
    features: ['Editorial review', 'Byline & author bio', 'Sponsored Content label'],
    packageType: 'Standard ($30)' as const,
  },
  {
    id: 'featured',
    tier: 'Featured Editorial',
    accentColor: 'brand-red',
    badge: 'Popular',
    price: '$50',
    per: null,
    saving: null,
    description: 'Get priority scheduling and consideration for a homepage feature. We confirm any additional promotion before you book.',
    features: ['Everything in Standard', 'Priority scheduling', 'Homepage feature consideration'],
    packageType: 'Featured Editorial ($50)' as const,
  },
] as const;

export const contributorSections = [
  {
    id: 'about',
    title: 'About BondsGame',
    paragraphs: [
      'BondsGame covers video games, PC hardware and the people who make and play games. We welcome practical, experience-based articles for PC, PlayStation, Xbox and Nintendo players, as well as developers and creators working in gaming.',
      'Write for a knowledgeable peer. Skip textbook definitions, explain the problem you encountered and get to the part that helps someone play, build or understand something better.',
    ],
    items: [],
  },
  {
    id: 'why-write',
    title: 'Why write for us',
    paragraphs: [],
    items: [
      { title: 'Reach', description: 'Share your experience with gaming and hardware readers. Any additional promotion is confirmed before booking; audience size and distribution are not guaranteed.' },
      { title: 'Credit', description: 'Accepted articles include your byline and a short contributor bio. Include a photo you have permission to use and a relevant website or portfolio link.' },
      { title: 'Editorial support', description: 'We can work with you on the angle, outline and revisions so the finished article is clear and useful.' },
      { title: 'Payment', description: 'Any commissioned contributor fee and payment schedule must be agreed in writing before work starts. Sponsored placement fees are charges to advertisers, not payments to writers.' },
      { title: 'A first step', description: 'You do not need a publishing history. A useful idea, first-hand experience and a clear outline are a good place to start.' },
    ],
  },
  {
    id: 'what-we-publish',
    title: 'What we publish',
    paragraphs: ['We look for articles written by people who do the work, for people who want to learn from it. Aim for 1,200–2,500 words unless the editor agrees that your topic needs a different length.'],
    items: [
      { title: 'Tutorials', description: 'Walk readers through a real task, such as configuring accessible controls, building a game prototype or troubleshooting a PC gaming issue.' },
      { title: 'Opinion pieces', description: 'Make a clear argument about gaming or the industry, supported by evidence and your own experience.' },
      { title: 'In-depth guides', description: 'Create a well-organized reference that helps readers solve a specific problem. Explain what you tested and the limits of your advice.' },
      { title: 'Case studies', description: 'Tell us what worked, what failed and what you would change in a game-development, community or hardware project.' },
      { title: 'Process and workflow tips', description: 'Share the habits, templates and systems that make game development, content creation or community management easier.' },
      { title: 'Success stories', description: 'Explain how a strategy, tool or change improved your project. Mention your company or product only when it helps explain the lesson, and disclose your connection.' },
      { title: 'An unexpected idea', description: 'Pitch something useful, original and rooted in your experience. A strong angle matters more than fitting a familiar format.' },
    ],
  },
  {
    id: 'what-we-dont-publish',
    title: 'What we do not publish',
    paragraphs: ['We turn down submissions that do not meet our editorial standards, including:'],
    items: [
      { title: '', description: 'Ghostwritten articles attributed to a CEO, brand or unnamed team member. The named contributor should be responsible for the work and available for editorial questions.' },
      { title: '', description: 'Content marketing in disguise, keyword-stuffed copy, promotional product reviews or articles built around unnecessary product links.' },
      { title: '', description: 'Press releases, generic listicles or unsupported claims presented as original reporting.' },
      { title: '', description: 'Work already published elsewhere, in full or in substantial part, or work copied from another creator.' },
      { title: '', description: 'Mostly AI-generated writing without first-hand experience, fabricated quotes, invented benchmarks or screenshots presented without permission.' },
      { title: '', description: 'Uncommissioned best-product roundups, scored reviews or head-to-head comparisons. Discuss these formats with an editor before drafting so the testing method and independence can be reviewed.' },
    ],
  },
  {
    id: 'great-contributors',
    title: 'What makes a great contributor',
    paragraphs: [],
    items: [
      { title: 'You have done the thing', description: 'Write from first-hand experience. Keep notes, sources and examples that an editor can check.' },
      { title: 'You have a voice', description: 'Sound like a person talking to another person. Explain your decisions without corporate language or exaggerated claims.' },
      { title: 'You are practical', description: 'Each section should leave the reader with something useful to try, check or understand.' },
      { title: 'You are open to feedback', description: 'Be ready to clarify your reasoning, revisit a source and revise the draft with your editor.' },
    ],
  },
  {
    id: 'how-to-pitch',
    title: 'How to pitch',
    paragraphs: ['Send an outline rather than writing a full article first. A pitch is the easiest point to reshape an idea. Share a viewable document with a 200–300 word outline and include these four things:'],
    items: [
      { title: '1. Audience', description: 'Who is the article for, and what experience level does it assume?' },
      { title: '2. Takeaway', description: 'What will readers be able to do or understand after reading it?' },
      { title: '3. Why you', description: 'What makes you the right person to cover this topic? Link to relevant work, previous writing or a portfolio.' },
      { title: '4. Outline', description: 'List the main headings and add a line or two explaining what each section covers. Mention any screenshots, measurements or examples you can provide.' },
    ],
  },
  {
    id: 'what-happens-next',
    title: 'What happens next',
    paragraphs: ['Review time depends on editorial capacity and the amount of fact-checking needed. A response date, drafting deadline and publication schedule are agreed directly with the team; submitting a pitch does not guarantee acceptance or publication.'],
    items: [
      { title: '1. Review', description: 'The team considers the audience fit, originality and supporting evidence. Not every submission can be accepted.' },
      { title: '2. Outline approval', description: 'If the idea fits, an editor may suggest a different angle, structure or scope before you start writing.' },
      { title: '3. Drafting', description: 'Agree on a deadline and any commissioning terms. Let the editor know early if your availability changes.' },
      { title: '4. Editing', description: 'Work through feedback and revisions together, including source checks, image permissions and disclosures.' },
      { title: '5. Publishing and promotion', description: 'An approved article is scheduled with its byline and any required sponsorship disclosure. Promotion depends on editorial suitability and available channels.' },
    ],
  },
  {
    id: 'contributor-expectations',
    title: 'What we ask of you',
    paragraphs: [],
    items: [
      { title: '', description: 'Submit original work written for BondsGame and tell us if you are pitching the same idea elsewhere.' },
      { title: '', description: 'Work with your editor, respond to feedback and flag any factual uncertainty before publication.' },
      { title: '', description: 'Agree on a delivery date and tell us promptly if it changes.' },
      { title: '', description: 'Follow our editorial and publishing policy, particularly when writing about your employer, products or business partners.' },
      { title: '', description: 'Disclose affiliations, sponsorships, review samples and other conflicts of interest. Supply sources and permissions for quoted material, images and data.' },
    ],
  },
  {
    id: 'writing-tips',
    title: 'Quick writing tips',
    paragraphs: [],
    items: [
      { title: '', description: 'Open with the problem, not a long introduction.' },
      { title: '', description: 'Use real examples, screenshots, code or measurements from your own work. For performance tests, include the hardware, settings, game version and testing method.' },
      { title: '', description: 'Explain your reasoning, including what did not work and where results may differ.' },
      { title: '', description: 'Use clear headings and short paragraphs so readers can scan the article.' },
      { title: '', description: 'Finish with next steps the reader can act on.' },
    ],
  },
];

export const contributorFaqs = [
  { question: 'Does BondsGame accept gaming guest posts?', answer: 'Yes. If you want to write for a gaming blog, pitch an original guide, tutorial, opinion piece or case study. Send a 200–300 word outline explaining who it helps, what they will learn and what first-hand experience you bring.' },
  { question: 'Do I need writing experience?', answer: 'No. You need a useful idea, relevant experience and a clear outline. Editorial feedback can help you turn that outline into an article.' },
  { question: 'What is the Bulk Package?', answer: 'The Bulk Package costs $120 for five sponsored placements, saving $30 compared with five Standard placements. It includes priority scheduling and a dedicated account manager.' },
  { question: 'What is the difference between Standard and Featured Editorial?', answer: 'Standard ($30) covers one approved sponsored article. Featured Editorial ($50) adds priority scheduling and consideration for a homepage feature.' },
  { question: 'Can I link to my company or portfolio?', answer: 'Yes, where the link helps readers and the editorial team approves it. Disclose your connection. Links included as part of a paid placement use rel="sponsored"; ordinary editorial references are not paid links.' },
  { question: 'What word count do you prefer?', answer: 'We look for 1,200–2,500 words. Practical guides and installation walkthroughs typically work well at 1,500–2,000 words. Agree a target length with your editor before you start writing.' },
  { question: 'What formatting should I follow?', answer: 'Use clear H2/H3 headings, short paragraphs, and bullet points or numbered lists where helpful. Open with the problem, include real examples or screenshots, and close with actionable next steps. Avoid keyword stuffing and promotional language.' },
  { question: 'Can I republish my article on my own blog later?', answer: 'Ask your editor before republishing. Any waiting period, attribution and canonical link back to BondsGame must be agreed in writing.' },
  { question: 'What if my pitch is rejected?', answer: 'You are welcome to pitch again with a different topic or angle. A rejection does not prevent you from contributing in the future.' },
  { question: 'Are contributors paid, or do contributors pay?', answer: 'Sponsored placement fees are paid by the advertiser or submitting partner. Any separate commissioned writing fee must be agreed with the editor before work begins. Sending an enquiry does not arrange a contributor payment or guarantee publication.' },
  { question: 'What should I confirm before paying?', answer: 'Confirm the package, fee, publication scope, agreed promotion, and any cancellation or refund terms in writing before paying. Sending an inquiry does not book a placement.' },
];
