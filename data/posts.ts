// POSTS holds the full text of each post; each one renders at /writing/[slug].
// WRITING is the list on the home page, in display order.

/** Inline text: plain words, a link, inline code, or a footnote marker pointing at notes[note - 1]. */
export type Inline = string | { text: string; href: string } | { code: string } | { note: number };

/**
 * One block of a post. A string is a plain paragraph; an Inline[] is a
 * paragraph with links, code or footnote markers; lines keep their line
 * breaks; code is a preformatted block.
 */
export type Block = string | Inline[] | { heading: string } | { lines: string[] } | { code: string };

export type Post = {
  slug: string;
  date: string;
  title: string;
  lede?: string;
  hero?: string;
  paragraphs: Block[];
  /** Footnotes, shown under a rule at the end. The first is note 1. */
  notes?: Inline[][];
};

/** The words of a block without markup, for page descriptions. */
export function blockText(block: Block): string {
  if (typeof block === 'string') return block;
  if (Array.isArray(block)) return block.map(part => typeof part === 'string' ? part : 'text' in part ? part.text : 'code' in part ? part.code : '').join('');
  if ('heading' in block) return block.heading;
  return 'lines' in block ? block.lines.join(' ') : block.code;
}

export function getPost(slug: string): Post | undefined {
  return POSTS.find(post => post.slug === slug);
}

/** A row in the Writing list: a post on this site, or a link to one elsewhere. */
export type WritingEntry = { slug: string } | { title: string; date: string; href: string };

export const WRITING: WritingEntry[] = [
  { slug: 'when-a-database-commits-but-your-application-thinks-it-failed' },
  { slug: 'laggards-luddites-and-the-lost' },
  { slug: 'miguel-angel-asturias-came-home' },
  { slug: 'designing-for-the-most-excluded' },
  { slug: 'my-favorite-movie-y-tu-mama-tambien' },
  { slug: 'what-food-means' },
  { slug: 'the-sign' },
];

/** Pieces shown before "show more". The rest stay hidden until asked for. */
export const FEATURED_WRITING_COUNT = 2;

export const POSTS: Post[] = [
  {
    slug: 'when-a-database-commits-but-your-application-thinks-it-failed', date: '2026',
    title: 'What Happens When a Database Commits but Your Application Thinks It Failed?',
    lede: 'How Statloom reconciles the uncertain outcome of a PostgreSQL commit after a connection failure.',
    paragraphs: [
      'A Statloom worker finishes a job by updating the job row and storing its result in one PostgreSQL transaction. After COMMIT, it acknowledges the Kafka delivery. That ordering is straightforward until the connection fails at the commit boundary: the database may have committed the transaction, or it may never have received COMMIT. The client exception does not distinguish the two.',
      'Treating every commit-time connection error as a rollback invites a blind retry against a result that may already be durable. Treating it as success lets the queue advance without proof that the database accepted the outcome. Statloom instead treats it as an unknown outcome and asks PostgreSQL again through a fresh connection.',
      'The completion write is fenced by the ownership established when the worker claimed the job. A worker can only complete the attempt it still owns:',
      { code: `UPDATE job
SET status='succeeded', claimed_by=NULL,
    lease_expires_at=NULL, finished_at=now()
WHERE id=:id AND status='running'
  AND claimed_by=:w AND attempt_count=:a
RETURNING id` },
      'The transaction inserts the result with that update. A stale worker, or one whose attempt has been superseded, matches no row and cannot add another result. The schema also keeps a unique result per job and rejects a succeeded job without its result. Those constraints protect the durable job outcome; they do not imply exactly-once computation. Work may be re-offered after an uncertain connection failure, but only one fenced completion can become the durable result.',
      { heading: 'Faults at the commit boundary' },
      ['The tests use a small, test-only TCP proxy rather than a mocked ', { code: 'commit()' }, ' exception. It recognizes psycopg’s cleartext simple-query COMMIT and can arm one fault for the next command. That makes the client error follow real PostgreSQL traffic while allowing the test to control which side of the boundary survives.'],
      'In the first experiment, the proxy forwards COMMIT, waits for PostgreSQL’s reply, drops the reply, and resets the client connection. The transaction commits; a direct connection sees the completed job and its result. The worker still receives a driver error because its connection never received the acknowledgement.',
      'In the second experiment, the proxy closes both sides before forwarding COMMIT. PostgreSQL never receives the command. After it observes the lost connection, it aborts the unfinished transaction. The worker sees an invalidated connection in both cases, but the durable state is different. This is why the error is classified as an unknown outcome rather than proof of rollback.',
      'The less obvious case is a connection loss while PostgreSQL is still holding the transaction open. The proxy accepts COMMIT from the worker, holds it instead of forwarding it, then resets only the worker side. PostgreSQL’s side remains connected to the proxy. The original transaction has already performed the fenced completion update and result insert, so it still holds the job row lock, but it has neither committed nor aborted.',
      'A fresh connection reads the committed version of the row: it is still running, still owned by the original worker, and still on the same attempt. That observation does not show that the first completion disappeared; it only shows that the transaction is not visible yet. A re-offer of the completion competes for the same row lock and waits. In the test, the new statement reaches its statement timeout and rolls back. That timeout is a definite result for the new statement, not evidence about the older transaction.',
      'The test then releases the held command. PostgreSQL commits the older transaction, and a later re-offer finds that its fenced update matches no row. In the companion path, the proxy closes the server-side connection instead; PostgreSQL aborts the old transaction, releases the lock, and a later re-offer can complete. The held-commit test exercises both endings.',
      { heading: 'Reconciling durable state' },
      'After a transport failure around a write, Statloom opens a fresh session and reads the durable job state. The failed session is not asked to explain a transaction it did not confirm. The recovery decision is deliberately narrow: does this worker still own this attempt?',
      ['If the job is terminal, requeued, missing, or owned by a later attempt, the worker stops. If the row is still running with the same owner and attempt count, it may make another fenced offer within a bounded reconciliation budget. The old transaction may still be active, so the offer can wait or time out; that does not change the recovery rule. A lease expiring by itself does not revoke ownership in Statloom. A later claim increments ', { code: 'attempt_count' }, ', and that is what fences the old worker out.'],
      'This separates two questions that are easy to collapse during failure handling. The worker does not need to decide whether its prior COMMIT succeeded before it reconnects. It needs to establish whether it still has authority to write. If it does, the conditional update is safe to offer again; if it does not, the database has already chosen a later state. A zero-row update is therefore a normal reconciliation result, not a transient error to override.',
      ['If PostgreSQL cannot be reached within the reconciliation budget, the worker returns ', { code: 'UNRESOLVED' }, ' and does not acknowledge Kafka. It leaves the delivery available rather than converting an unreadable durable state into a success signal.'],
      'A missing COMMIT reply does not establish rollback, and a disconnected client may leave an active transaction behind. Recovery has to remain correct under either outcome: read the durable state, preserve ownership fencing, and acknowledge the queue only after the result is established.',
    ],
  },
  {
    slug: 'laggards-luddites-and-the-lost', date: '2026', title: 'Laggards, Luddites, and the Lost',
    hero: '/blog/luddites.jpg',
    paragraphs: [
      { heading: 'Part I' },
      'For 3 months I used a flip phone. I bought it because I was trying to get rid of this feeling of exhaustion I had. I noticed I always felt tired and couldn’t really figure out the root cause of it. I came to the conclusion that it was because of my attention span and that if I reduced my screentime the problem would be solved.',
      'Anyone who has had the same thought knows where this is going ... I could not reduce my screentime (at least consistently). I weighed my options and decided I’ll just delete social media apps because they had the highest usage. After doing this still nothing changed and my top apps just got replaced with other things like scrolling my photo albums looking for videos to watch and a Slack page (shameless I know). I spoke to my friend about the problem I was having and he handed me a flip phone from the console of his car. This, I believed, was the solution to all my problems.',
      'The logic was simple: there were too many things to do on my smartphone so if I picked up a flip phone then the problem would be solved. For the most part it worked and it was a drastic improvement to my quality of life. My grades were better, my sleep was improving, and I was exercising more. The only drawback was that my flip phone had a terrible map and did not work consistently so I’d leave my iPad (which had LTE) in my car in case I needed directions somewhere. It seemed like a unique situation at first but every day I’d come across some missing function in my life. I couldn’t carry around an iPad all day so eventually I just picked my iPhone back up.',
      'For the first time ever I began to contemplate on the utility and functions of the products I use.',
      { heading: 'Part II' },
      'In ’96 the company RIM, which would later become BlackBerry, released their interactive pager. It had two clear functions: send and receive short messages. BlackBerry’s main customers were productive professionals and the functions they’d later implement would reflect this.',
      { lines: [
        '1996–1998: Send and receive messages (two way pager)',
        '1999: Email (BB 850)',
        '2000–2001: Bigger screen + calendar and contacts synced to corporate servers (BB 957)',
        '2002: First model with phone capabilities (BB 5810)',
        '2005: BBM launches (which is kind of just iMessage for BlackBerry)',
        '2006: First camera and media player (BB Pearl 8100)',
      ] },
      ['Pretty satisfying evolution, I can imagine the smile on white collar Americans’ faces whenever they heard a new BlackBerry phone was about to be released. BlackBerry understood their market but they also knew how to scale without neglecting task ecologies. A task ecology, according to Ruby Thelot', { note: 1 }, ', describes the full context of a task. Thelot’s essay also introduced two more relevant terms: functional adjacency and transitional convergence.'],
      'Functional adjacency is when a device absorbs a second function that’s complementary or inverse to its main one. Transitional convergence is when you combine an old format and a new format on one device during the overlap period when both are still in use. For functional adjacency think how an MP3 player can also play the radio, and for transitional convergence think a VHS/DVD combo player.',
      'Year after year BlackBerry was making these increasingly functionally adjacent products for their productive customers. Each additional function was added with their tasks in mind. They were such a hit that banks, law firms, consultancies, and even government agencies were buying them in bulk before handing them out to their employees. In 2009, President Obama fought to keep his BlackBerry and the NSA had to concede by creating a hardened version for him. At this point carrying a BlackBerry was the status quo for any serious professional.',
      'Enter Steve Jobs. The year is 2007 and Apple has just announced their brand new iPhone. This presentation still gets praised today for its masterclass in storytelling and visual presentation. But that’s not what we’re going to talk about. In the speech he makes it clear that the iPhone is a combination of three devices: an iPod, a phone, and an internet communicator.',
      ['“…are you getting it yet?”', { note: 2 }],
      'Calling, texting, email and web browsing all fall in the same communication task ecology but music had no place in it, yet it felt natural on the iPhone. This is because people used to carry both phones and iPods which made the combination seamless. Apple had achieved an unrivaled level of functional adjacency.',
      'The smartphone went from being a corporate tool to being everyone’s. Apple created an App Store that would let people publish their own functions, sending Apple to the top of the smartphone industry seemingly overnight. Now anyone could propose a function and you had virtually an unlimited amount of options. BlackBerry put up a decent fight but by 2010 a survey found 40% of BlackBerry users planned to transition to an iPhone.',
      'Normally the designer would have designed the phone with a fixed number of functions in mind. For the first time ever this responsibility was handed to the market of users.',
      'This quickly revealed a problem that Apple failed to consider: the aggregate of all of these functions. Functional divergence is the combination of unrelated functions on a single device which causes confusion by preventing users from completing the tasks they set out to do (basically functional adjacency’s annoying cousin). A bank might create a bank app, a game studio builds a game, a news org builds a news app, etc. all these apps are reasonable on their own but no one is responsible for aggregation so unrelated tasks pile onto one device. This leads to concept bleed, which Thelot says is the leaking of one activity’s logic onto another, impeding the user from achieving the goal they intended.',
      'Suddenly you open your phone and you’re caught swiping in and out of Instagram, TikTok, and X completely forgetting to send that text message you originally intended to.',
      { heading: 'Part III' },
      'In 2008 Apple released their iPod Touch with a built-in App Store. The first generation with no memory of computing before concept bleeding had been born and they now had access to a store with virtually unlimited amounts of potential utility. This creates a type of person who both distrusts technology and is its largest adopter, making it extremely hard to categorize them. The tech industry and policymakers have a stake in Gen Z’s AI usage and adoption, making them the type of group that is forced to lean on misconceptions like laggards and luddites.',
      'Gen Z are known for being nostalgic about past trends. They look back to the technology of the 2000s and long for it. Often you find younger people using older iPhones, iPods, flip phones, wired headphones, etc. They’re also known for their skeptical attitude towards technology. They’re seen as anti-AI, the first generation to practice detoxing from phone usage, and have a general deep distrust towards big tech companies.',
      'Almost two decades of chronic context switching, colliding logics and massive conceptual bleeding can leave anyone exhausted. Gen Z has spotted this nagging feeling but cannot identify it completely. They partly owe the fatigue to things like social media algorithms and infinite scroll platforms. But this self-diagnosis is missing the vocabulary Gen Z needs to demand the functional products they want.',
      'I don’t believe Gen Z are some backwards trend hopping hippies. Their retro purchases are perfectly rational (maybe inarticulate) responses to chronic exhaustion from never being able to use devices with a closed set of functions. It may seem like they are stubborn regressives who are stuck in the past but you must realize that they’ve never lived in the past they’re trying to emulate. They are not luddites either. In fact, they are one of AI’s strongest adopters, so regardless of whether or not members of Gen Z have strong feelings about AI and its implementations, they have an extremely high usage rate. They consider AI part of their everyday lives and many have integrated it as an important part of their daily workflows. Many have even replaced their former traditional search engines with AI.',
      'Trillions of dollars have gone into the AI industry yet founders and builders are struggling to create products for everyday casual AI users. What makes it ironic is that a lot of these founders come from the same generation. It’s unfortunate these young founders are falling into the same trap as older industry leaders and policymakers. They’re building these agents and are hyperfocused on maxing out their potential utility without realizing this is driving people further and further away from AI tools.',
      'We don’t have to start shrinking the capability of our products, it just needs to be hidden behind something closed and legible. Before the iPod Touch, Apple sold a regular clickwheel iPod which was a fully general computer hiding behind a couple of buttons with one purpose. Founders should focus on products that can be built almost as if they were crafts. Crafts are refined through tradition and accumulated solutions. Your product should be a trusted tool I can grab off my shelf and probably use for the next hundred years.',
    ],
    notes: [
      ['A lot of the terms and definitions used here are from Ruby Justice Thelot’s essay ', { text: '‘Why Are iPods So Popular?’', href: 'https://beingonline.substack.com/p/why-are-ipods-so-popular' }, '. Go read his work. Now.'],
      ['This is a reference to Steve Jobs’ ', { text: '2007 iPhone announcement presentation', href: 'https://www.youtube.com/watch?v=GK55ElsVzxM' }, '.'],
    ],
  },
  {
    slug: 'miguel-angel-asturias-came-home', date: '2026', title: 'Asturias’ Wake',
    hero: '/blog/miguel-angel-asturias.jpg',
    paragraphs: [
      'I recently found myself in Guatemala for a beautiful wedding. By pure coincidence, my trip lined up with the public wake of Miguel Ángel Asturias, our first Nobel laureate.',
      'Earlier this year I stood in Père Lachaise Cemetery in Paris and left flowers for him. He is the only Central American to win the Nobel Prize in Literature, and he had rested in Paris for half a century, a long way from the country he spent his life writing about. A few months later I was walking through the Palacio Nacional and there he was again. Same man. New address. His ashes had finally come home in an urn shaped like a kernel of corn, a nod to Men of Maize and the cornfields that cover Maya country.',
      'Around me were elderly Indigenous men and women standing very still, staring at the urn. I kept wondering what they saw. A Nobel laureate? A man who wrote their grandparents into literature? Or the loved ones they never got to bury? Because the government murdered them.',
      'I will be honest. I didn’t know how to feel. So I did what any serious literary pilgrim would do and stepped outside for a cigarette.',
      'You cannot stand in front of Asturias without remembering what he stood for. He wrote El Señor Presidente about a dictator who ruled through fear, a man who decided who counted as a person and who did not. He wrote about dehumanization, tyranny and absolute power, and he paid for it with years in exile. Asturias loved Guatemala. He also knew exactly what was wrong with it and was never afraid to call out its hypocrisy.',
      'Outside, a taxi driver named Mario offered me a lighter. We talked about why I was in Guatemala and then about where we had each been. He told me he has only left Guatemala twice. The first time was for Colombia, to watch his son play soccer. The second time was El Salvador. Not once had he wanted to go north. My family is from Huehuetenango, where so many men grow up seeing the journey to the US as the only way forward, so that stuck with me.',
      'I asked what he was doing in El Salvador.',
      'Mario told me, in detail I will not forget, that he was arrested under the state of exception the Bukele government declared in 2022, with no due process and no formal charge. The same border agents who arrested him warned him that the judge did not like Guatemalans. They were right. The judge admitted there was no legal ground for the case and sentenced him to 30 years and 6 months anyway.',
      'For three years Mario had no lawyer and no way to reach his wife and young children. Mario is a big man. He showed me photos from the day he was released, 95 pounds with his ribs showing. What he worried about most was the men he left behind, men facing 20, 30 and 40 years who may never see their cases move or their children grow up.',
      'I felt small standing next to him.',
      'He did not tell it like a speech. He told it like a fact, the way you tell someone the bus is running late.',
      'I keep thinking about the distance between those two moments. Inside, a country honoring a man who warned it about absolute power. Outside, a man holding a lighter who had lived the warning.',
      'Seeing Miguel Ángel Asturias finally rest in Guatemala was one of the great honors of my life. But I do not think he came home to be admired. I think he came home to be read. The themes of El Señor Presidente never left Central America, and I do not think they will in my lifetime.',
      'If Miguel is watching, I do not think he would be surprised. I think he would ask what we plan to do about it. I hope we find a better answer than I had standing outside with a cigarette.',
    ],
  },
  {
    slug: 'designing-for-the-most-excluded', date: '2026', title: 'Designing for the Most Excluded',
    hero: '/blog/metro-cards.jpeg',
    paragraphs: [
      'I’ve recently been reading Harold Booher’s Handbook of Human Systems Integration and it got me thinking about my time using public transportation here in Mexico City.',
      'As I mentioned in a previous post, I’ve been in Mexico City for the past two weeks. There is also a lot that could be said and has been said about this city’s planning, its contradictions, its efficiency in such an overwhelming city. But what keeps coming back to me is the metro.',
      'When it opened in 1969, 1/3 of the population was illiterate and less than 6% had completed primary school. Design understood this constraint, led by Lance Wyman, and found the perfect solution. They gave every station a single icon so riders could use the entire system through color and visual signs alone, no literacy required. Each icon pulled from local history, surrounding geography and cultural memory.',
      'They did not design for the average user. They designed for the most excluded one.',
      'Now contrast that with Robert Moses, the man who shaped modern New York City. Moses made it extraordinarily difficult for buses chartered by Black groups to obtain permits to enter state parks. He blocked a proposed Long Island Railroad extension to Jones Beach. He built a city optimized for the car owning class and called it progress. The assumptions baked into that infrastructure did not disappear. They compounded.',
      'That is Booher’s core argument. Systems don’t fail because of bad technology. They fail because the humans inside them were never actually designed for. Most infrastructure is built around a fictional average user. Educated. Locally fluent. Car-owning. Digitally literate. That user is not neutral. That user is a choice. And when that choice goes unexamined, it does not produce neutral outcomes. It reproduces whoever had power when the system was built.',
      'The CDMX metro outlasted the very problem it was designed to solve because icons turn out to work better for everyone, literate or not. That is what good human systems integration looks like. And it only happened because someone refused to treat exclusion as a given.',
      'The best engineering does not optimize around existing inequities. It interrogates them.',
      'For the next three weeks I’ll be in New York City as part of this traveling summer of mine. If you are in the city please text me. I know everyone is busy but I’m especially looking forward to the next few weeks.',
    ],
  },
  {
    slug: 'my-favorite-movie-y-tu-mama-tambien', date: '2026', title: 'My Favorite Movie: Y Tu Mamá También',
    hero: '/blog/y-tu-mama-tambien.jpg',
    paragraphs: [
      'I came back from Mexico a month ago. Wow, how time passes. I’m still thinking about what Mexico means to me. Watching the World Cup these last few months, it has been on my mind even more. As a Latino, I felt proud walking around Alameda Central and seeing moms, students and teachers, your average Mexicans, protesting the injustice rooted in the violence of Mexico.',
      'I’ve been thinking about Y Tu Mamá También. I remember first hearing about Alfonso Cuarón and thinking, oh wow that’s cool, that’s my dad’s name, and he just won Best Director at the Oscars. I saw the movie when I was pretty young. Looking back, I didn’t really understand it. I just thought I had to like it because it was Mexican, because it was Latino.',
      'Coming back from Mexico, I understand it now. The wealth inequity across Latin America. The trauma done to the land and the trauma carried by its people. I’m not going to get into all of it here. If you catch me in person, buy me a beer.',
      'I’ll leave you with my favorite scene. The beauty and random chaos of Mexico City are like nowhere else in the world, but it’s all underlined by broken hearts. Let me change topics before I ramble. Oaxaca is beautiful. You feel the grandness of José María Velasco Gómez’s art just by opening your eyes. The virgin beaches remind you of a childhood dream of innocence and hope.',
      'The best scene, for me, is Doña Marta. How rich it must be to be 98 and look back at everything you can call yours. Not what you own in the physical world, but what you remember. The trauma, the violence, the love, the joy. It’s all yours to keep. As a young person, I can only imagine what she saw, and what I hope she was spared. Knowing Mexico, I’m sure violence and injustice are some of the memories she looks back on. I think about the grandmother I never met, and the war, the violence.',
      'I’m not Mexican, by the way. I’m Guatemalan.',
      'I’m not Mexican btw, I’m Guatemalan',
    ],
  },
  {
    slug: 'what-food-means', date: '2026', title: 'What Food Means',
    hero: 'https://www.lefoodist.com/images/A_NEW_WEBSITE/Product_Pages/cooking_class__and_lunch_steps/Step_1_of_Morning_Cooking_Class_and_Lunch_1.jpg',
    lede: 'What does food mean to you?',
    paragraphs: [
      'Food means a lot to me. Growing up it carried worry and anxiety around my body and around money. But it was also a passion. A focus activity in a world full of distractions. A connection to my roots, a love language and a substance that just fuels my body. Food has always held two truths at once for me and I have never fully figured out how to reconcile them.',
      'I am a Francophile. I think it was the football and the busy streets that got my 18 year old self’s attention. France felt like a place that took things seriously in a way that I respected but did not fully understand yet.',
      'I had the chance to revisit France while couch surfing in March. It was a pleasure to take in the city and share meals with friends. But what really pulled me back into Paris was the food. That is a strange thing for me to say because I think my taste in food has always been defined by seasoning, quantity and practicality. Those are Latin values around food. You season everything. You feed everyone. You do not waste anything. French cuisine at first glance feels like the opposite of all that.',
      'After speaking with my chef friend Paulo who is from São Paulo I started to understand the connection better. Paulo helped me see that French cuisine is not about restraint for its own sake. It is about intention. Every technique exists for a reason. Every ingredient is chosen. There is a discipline to it that once you understand it starts to feel less foreign and more familiar.',
      'That conversation led me to Le Foodist in Paris. Le Foodist runs cooking classes and market tours in the heart of the city and I signed up not knowing exactly what to expect. What I found was something I did not anticipate. The class was less about following a recipe and more about understanding why. Why you build a sauce a certain way. Why temperature matters at each step. Why the French treat the act of cooking as something worth slowing down for.',
      'For someone who grew up eating food that was made fast and made with love those two things always felt like they could not coexist. Le Foodist proved me wrong. The food we made that morning was simple. It was also the best thing I ate in Paris.',
      'I left that kitchen thinking about my grandmother’s cooking. About the way she moved through a kitchen without measuring anything. About how that same confidence and intention exists in both traditions even if the results taste completely different. Food does not have to come from the same place to come from the same feeling.',
      'I am still figuring out what food means to me. But I think it means more than I used to let myself admit.',
    ],
  },
  {
    slug: 'the-sign', date: '2025', title: 'The Sign',
    hero: 'https://www.cincinnati.com/gcdn/authoring/authoring-images/2025/05/28/PCIN/83896046007-cincinnati-sign.jpg',
    paragraphs: [
      'Imagine this. You are traveling the world and after hearing so many locals talk about their homes you feel your brain chemistry start to shift. After all that you land back home in Hebron, Kentucky at Cincinnati/Northern Kentucky International Airport. You are disappointed with your life decisions. You are on I-275 N and you see it. An ugly old beaten up sign that reminds you of the gray nights from your childhood. You drive past a disappointing skyline and then you see it. The CINCINNATI sign.',
      'That old sign was the best possible representation of the city. It was romantic in the way that only ugly things can be romantic. It was ugly like the city. I always imagined Cincinnati like drinking a martini at an airport bar or smoking a cigar near the Ohio River. There was something honest about it.',
      'I loved driving up from CVG just to see that dirty sign with its flickering lights. It felt authentic in a way that very few things in mid-sized American cities still do. It did not try to be anything it was not. It just sat there on the hillside looking tired and a little broken and somehow perfect.',
      'Cincinnati has always been a city that does not get enough credit. It sits in this strange middle space between the Midwest and the South, between old money and working class grit, between a city trying to grow and a city that remembers when it already was something. The sign captured all of that without trying.',
      'The new sign is cleaner. It is brighter and more legible and probably a better civic investment. I understand why the city did it. Cincinnati has spent the last decade trying to shake the rust off and show the country that it is worth paying attention to. The new sign fits that story.',
      'But it feels disingenuous. It looks like it could be anywhere. It does not have the weight of a place that has actually lived through something. The old sign had that weight. You could feel the decades in it.',
      'That has been my reality and the reality of this city for the past 20 years. Cincinnati keeps trying to become something new and in doing that it keeps leaving behind the things that made it worth coming home to in the first place.',
    ],
  },
];
