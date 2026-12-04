import type { StageGrowGuide } from "../exhibits/types";

export const CONVENTIONAL_GROW_GUIDES: Record<string, StageGrowGuide> = {
  early: {
    id: "early",
    name: "Early Self",
    whyHere: {
      b: "The Early Self steps forward whenever safety, autonomy, or basic needs feel cornered—it relies on fierce self-protection, keeping score, and protecting ‘what’s mine’ before trusting anyone’s goodwill.",
      p: "The Early Self (Order 2) steps forward when safety or autonomy feels cornered—protecting immediate wants, reading situations as ‘win or lose,’ and guarding closely against being controlled.",
    },
    runningSentences: [
      "If I don’t look out for myself first, nobody else will",
      "When someone tells me no, they’re trying to take what’s mine",
      "If I let my guard down around people, they’ll use it against me",
      "Rules only matter if someone is watching or has leverage",
      "Whoever blinks first loses this round",
    ],
    reframeReflection: {
      b: "Holding that protective rule in front of you—*“I’m holding a belief that…”*—honors the grit that kept you alive while giving you room to see whether this specific person is actually an enemy today.",
      p: "Setting that survival rule down where you can see it honors the self-protection that kept you going—while letting you test whether this moment actually requires full armor.",
    },
    protectiveBargains: [
      "not to get played or taken advantage of",
      "to keep control of what’s mine",
      "to avoid feeling helpless or trapped",
      "to win before someone else wins",
      "not to owe anyone anything",
      "to stay ready for a sudden blow",
    ],
    braverWays: [
      {
        b: "Test one tiny trust move with a proven, reliable friend without giving up your common sense.",
        p: "Test one low-stakes trust move with a reliable person while keeping your clear boundaries.",
      },
      {
        b: "Pause ten seconds when someone says ‘no’—separating an ordinary boundary from an attack.",
        p: "Wait ten seconds after hearing ‘no’ to see whether it is a simple limit rather than a personal threat.",
      },
      {
        b: "Own one small piece of cause-and-effect in how a blow-up happened without blaming only them.",
        p: "Notice one small step you took that triggered the pushback coming back at you.",
      },
      {
        b: "Chant briefly when cornered so fierce energy becomes clean self-respect instead of burning bridges.",
        p: "Take three slow breaths when cornered so self-advocacy stays firm without escalating into a fight.",
      },
    ],
    weeklyExperiments: [
      {
        id: "early-work-no",
        arena: "Work",
        title: "Separate ‘no’ from an attack",
        summary: {
          b: "When a colleague or supervisor declines a request, wait 30 seconds before answering—testing if they can still be fair.",
          p: "When someone blocks or declines a request at work, wait 30 seconds before reacting to test if fairness is still possible.",
        },
        commitment: {
          b: "To protect my standing at work without burning useful alliances.",
          p: "To advocate for my needs at work without turning every disagreement into a turf war.",
        },
        instead: {
          b: "Push back hard right away, keep a mental tally of slights, or tune out completely.",
          p: "Strike back immediately, keep a mental scoreboard, or withdraw cooperation.",
        },
        hidden: {
          b: "I am fiercely committed to never being pushed around or made to look weak.",
          p: "I am fiercely committed to never letting anyone take advantage of me.",
        },
        assumption: {
          b: "If I don’t push back hard at the first ‘no,’ people will take everything.",
          p: "If I don’t push back immediately, they will keep pushing me around.",
        },
        test: {
          b: "Next time someone says no on a small work detail, ask one plain question (‘What’s the constraint?’) instead of snapping.",
          p: "On one small refusal this week, ask ‘What works on your side?’ before defending—and note what happens.",
        },
      },
      {
        id: "early-family-score",
        arena: "Family",
        title: "Drop one ledger tally",
        summary: {
          b: "Do one small generous thing at home without keeping score of who owes whom afterward.",
          p: "Offer one small practical help at home without tracking whether it gets paid back today.",
        },
        commitment: {
          b: "To feel genuine warmth at home instead of constantly guarding fairness.",
          p: "To enjoy real ease at home instead of watching every favor like a balance sheet.",
        },
        instead: {
          b: "Track every chore or slight and bring up last month’s tally when frustrated.",
          p: "Keep an unspoken tally of effort and withhold care until they match it.",
        },
        hidden: {
          b: "I am committed to never being the sucker who gives more than they get.",
          p: "I am committed to never ending up on the losing end of a deal.",
        },
        assumption: {
          b: "If I stop keeping score, people close to me will take me for granted.",
          p: "If I stop tracking who owes what, I’ll get used.",
        },
        test: {
          b: "Offer one small kindness to someone close this week with zero expectation of a return—and notice how your chest feels afterward.",
          p: "Do one small unannounced favor for a safe person this week without mentioning it or tallying it.",
        },
      },
      {
        id: "early-comm-own",
        arena: { b: "Community / SGI", p: "Community" },
        title: "See one ripple I started",
        summary: {
          b: "Notice one moment in a group where your own tone or guardedness shaped how others responded back.",
          p: "Trace one tense moment back one step to see how your own move helped trigger their reaction.",
        },
        commitment: {
          b: "To be trusted and respected in my community without constant suspicion.",
          p: "To build steady reliability in my circle without feeling controlled.",
        },
        instead: {
          b: "Pin 100% of every conflict on ‘how they acted’ and walk away.",
          p: "Blame the other person completely and tune out of the group.",
        },
        hidden: {
          b: "I am committed to never admitting fault if it hands someone leverage over me.",
          p: "I am committed to never giving anyone ammunition to use against me.",
        },
        assumption: {
          b: "If I own my 10% of a friction, they’ll pin the whole 100% on me.",
          p: "If I admit any mistake, others will jump on it and take control.",
        },
        test: {
          b: "In one safe conversation, own a tiny 10% piece cleanly (‘I came in pretty sharp there’)—and observe if trust grows.",
          p: "With one trusted person, own a small part of a misunderstanding cleanly without surrendering your boundary.",
        },
      },
      {
        id: "early-inner-pause",
        arena: "Inner",
        title: "Ten-second impulse gap",
        summary: {
          b: "Catch one urge to fire back or grab immediate relief, feel your heels for 10 seconds, and choose.",
          p: "Catch one immediate defensive impulse, wait 10 seconds with both feet flat, and choose your next move.",
        },
        commitment: {
          b: "To steer my own life consciously instead of reacting to every spark.",
          p: "To stay in genuine charge of my choices instead of running on reflex.",
        },
        instead: {
          b: "React instantly to prove I’m not helpless, then clean up the mess later.",
          p: "React in the first two seconds to regain control, even when it backfires later.",
        },
        hidden: {
          b: "I am committed to never feeling slow, frozen, or caught off guard.",
          p: "I am committed to never being caught defenseless.",
        },
        assumption: {
          b: "If I pause for ten seconds, I’ll lose the upper hand.",
          p: "If I slow down, the situation will slip out of my control.",
        },
        test: {
          b: "Once today when irritated, keep your mouth closed and feet planted for 10 full seconds before speaking.",
          p: "Once today when triggered, count ten slow seconds before replying to a text or comment.",
        },
      },
    ],
    turnOverrides: {
      ripen: {
        autonomy: {
          ex: [
            "‘Nobody tells me what to do’—while reacting automatically to every provocation.",
            "Fighting every constraint feels like freedom, yet external triggers still pull your strings.",
            "‘I’m choosing what actually serves my future instead of biting at every bait.’",
            "True autonomy begins when you steer your grit rather than letting reflexes steer you.",
          ],
          tryIt: "Notice one provocation today that you choose NOT to answer—proving you own your steering wheel.",
        },
        competence: {
          ex: [
            "Relying on street-smart improvisation while skipping steady follow-through.",
            "Short-term wins fade fast when promises and craft aren’t kept.",
            "‘My boldness gets me in the door; keeping one small promise builds real power.’",
            "Grit plus reliability makes people genuinely count on you.",
          ],
          tryIt: "Pick one concrete promise you made this week and finish it 10 minutes early.",
        },
        relate: {
          featured: true,
          ex: [
            "Treating every interaction as a transaction: what’s my angle, what’s theirs?",
            "You stay safe from betrayal, yet nobody ever gets close enough to be real.",
            "‘What does this look like from behind their eyes—without dropping my own spine?’",
            "Seeing another person’s inner world as real opens the door from survival deals to real friendship.",
          ],
          tryIt: "Ask one trusted person how their week felt from their side—and listen for 60 seconds without pitching your angle.",
        },
        gift: {
          featured: true,
          ex: [
            "Using fierce self-advocacy as a blunt club even in safe rooms.",
            "Strength turns into intimidation or alienation when there’s no actual danger.",
            "‘I keep my backbone ready for real danger, and bring steady fairness to ordinary rooms.’",
            "Courage ripens into clean, protective strength that others feel safe beside.",
          ],
          tryIt: "Use your clear ‘no’ once this week in a calm, respectful tone without raising heat.",
        },
        root: {
          ex: [
            "Forcing fake politeness before feeling genuinely respected.",
            "Surface niceness collapses into resentment the moment friction hits.",
            "‘I can honor my own survival grit while slowly learning where trust is earned.’",
            "Real growth builds on your grit instead of shaming it.",
          ],
          tryIt: "Name one crisis in your life where your Early Self grit genuinely saved you—with gratitude.",
        },
        vitality: {
          ex: [
            "Chasing quick adrenaline wins and crashing into boredom or suspicion afterward.",
            "Constant vigilance drains your energy flat.",
            "‘I’m channeling my drive into building one real thing that lasts past Friday.’",
            "Energy steadies when aimed at creation rather than defense.",
          ],
          tryIt: {
            b: "Chant 3 minutes with one clear, constructive goal for someone you care about—not just beating an obstacle.",
            p: "Spend 10 minutes today building something tangible rather than defending territory.",
          },
        },
      },
      frame: {
        lens: {
          featured: true,
          ex: [
            "‘They blocked me on purpose—that’s just how people are.’",
            "Your immediate threat-filter feels like plain reality.",
            "‘My alarm sees a battle here—let me check if it’s actually just a scheduling mix-up.’",
            "Your threat interpretation becomes something you can inspect instead of obey.",
          ],
          tryIt: "Write down one alternative explanation for a frustrating ‘no’ before acting on the first one.",
        },
        brake: {
          featured: true,
          ex: [
            "‘I want real allies’—while keeping a hidden rule never to let anyone close enough to disappoint you.",
            "One hand reaches out while the other bolts the gate.",
            "‘Part of me wants trust; another part is guarding hard against getting burned.’",
            "Seeing the protective bargain stops you from blaming everyone outside.",
          ],
          tryIt: "Try the Family or Community experiment in Step 6 to test one tiny piece of that guard.",
        },
        law: {
          ex: [
            "‘Whoever gives first loses.’",
            "A zero-sum rule treats every relationship like a battlefield.",
            "‘Let me test one small fair gesture with a reliable friend and watch the actual outcome.’",
            "One disconfirming week weakens a lifelong survival law.",
          ],
          tryIt: "Test one small gesture of goodwill with someone steady and log whether they exploited it.",
        },
        aim: {
          ex: [
            "‘People burned me before, so I stay hard.’",
            "Old scars decide who you are allowed to be today.",
            "‘What kind of reliable, strong person do I want to build from here?’",
            "Future purpose takes over from past defense.",
          ],
          tryIt: "Name one person whose steady integrity you respect and borrow one habit of theirs today.",
        },
        both: {
          ex: [
            "‘Either I’m tough and dominate, or I’m soft and get used.’",
            "False binary locks out healthy cooperation.",
            "‘I can hold firm boundaries AND stay fair and generous.’",
            "Firmness and fairness can stand in the same pair of shoes.",
          ],
          tryIt: "Pair one clear limit with one warm gesture in the same conversation today.",
        },
        experiment: {
          ex: [
            "Deciding in theory to ‘trust people more’ and tightening up the moment someone slips.",
            "Abstract goals vanish under stress.",
            "‘Today I’ll ask one clarifying question before assuming bad intent.’",
            "Small real-world tests rewire what your nervous system expects.",
          ],
          tryIt: "Run one of the 4 Safe-to-Fail Experiments in Grow Step 6 within the next 48 hours.",
        },
      },
      step: {
        tasks: {
          featured: true,
          ex: [
            "Trying to control the other person’s reaction so you can’t be blindsided.",
            "Burnout from managing both your actions and everyone else’s response.",
            "‘My task is acting cleanly and keeping my word; how they react is theirs.’",
            "Clean boundaries free up massive energy.",
          ],
          tryIt: "State one clean expectation once without hovering to force their agreement.",
        },
        equality: {
          ex: [
            "Viewing every room as ‘above or below’—who has the leverage?",
            "Even winning feels lonely because nobody stands beside you as an equal.",
            "‘Nobody has to lose here for my dignity to stay intact.’",
            "Level ground makes real partnership possible.",
          ],
          tryIt: "Credit someone else’s smart idea openly today without worrying it lowers your standing.",
        },
        imperfect: {
          ex: [
            "Covering up small mistakes because admitting them feels like weakness.",
            "Hiding flaws isolates you and breeds distrust.",
            "‘Owning a small slip plainly shows real strength, not weakness.’",
            "Clean accountability earns genuine respect.",
          ],
          tryIt: "Admit one tiny mistake plainly (‘My bad, I missed that line—fixing it now’) without blaming.",
        },
        agency: {
          ex: [
            "Going all-in on huge promises or quitting the instant friction shows up.",
            "All-or-nothing swings keep you stuck.",
            "‘One steady 10-minute step today beats a dramatic gesture.’",
            "Consistent small steps build real momentum.",
          ],
          tryIt: "Pick one small habit you can keep 5 days in a row—no heroics.",
        },
        contribution: {
          featured: true,
          ex: [
            "Asking ‘What do I get out of this?’ before lifting a finger.",
            "Transactional focus shrinks your world to who owes you.",
            "‘How can I add real value to this room without losing myself?’",
            "Contribution widens your circle of genuine allies.",
          ],
          tryIt: {
            b: "Do one practical service for your family or SGI group today without announcing it.",
            p: "Offer one practical help to someone in your circle today without tracking return.",
          },
        },
        today: {
          ex: [
            "‘When people finally treat me fairly, then I’ll open up.’",
            "Waiting for a flawless world keeps you guarded forever.",
            "‘Today I’ll offer one clean, fair move first.’",
            "Taking the first fair step shifts the whole room.",
          ],
          tryIt: "Make one small, fair first move before tonight.",
        },
      },
    },
  },
  diplomat: {
    id: "diplomat",
    name: "Diplomat",
    whyHere: {
      b: "The Diplomat is on stage when belonging feels like the floor under your feet—you read the room before anyone speaks, protect shared harmony (even at an SGI meeting or family table), and instinctively soften your own view so the bond stays warm.",
      p: "The Diplomat lens steps forward when belonging feels like the floor under your feet—you read the room instantly, sense unspoken expectations, and instinctively adjust your voice so no connection cracks.",
    },
    runningSentences: [
      "If I disagree openly with my circle, they will pull away",
      "When someone I care about is disappointed in me, I must fix the mood right away",
      "I shouldn't share a real preference until I know what everyone else wants",
      "Keeping the harmony is my responsibility, even if I swallow my own view",
      "If I say no to a request, I'm letting the group down",
    ],
    reframeReflection: {
      b: "Holding that sentence as an object—*“I’m holding a belief that…”*—does not ask you to betray your circle or turn cold. It simply returns the steering wheel to you, so your loyalty and Ichinen come from real choice rather than fear of exile.",
      p: "Setting that rule down in front of you—*“I’m holding a belief that…”*—does not mean turning cold or rejecting your people. It means you can care deeply about the bond without letting unspoken approval run your voice.",
    },
    protectiveBargains: [
      "to keep the bond warm",
      "to avoid disappointing people I love",
      "not to be seen as selfish or disloyal",
      "to stay inside the circle",
      "to keep the room calm",
      "to belong without friction",
    ],
    braverWays: [
      {
        b: "Offer warm loyalty without silent scorekeeping—naming one honest preference before scanning the room.",
        p: "Offer warm loyalty without silent scorekeeping—stating one plain preference before scanning the room.",
      },
      {
        b: "Let someone’s brief disappointment belong to their task while staying steady and kind.",
        p: "Let another person’s brief disappointment belong to them while staying steady, warm, and present.",
      },
      {
        b: "Chant for a moment before answering a request so my ‘yes’ or ‘no’ comes from genuine vow, not reflex.",
        p: "Pause for three breaths before answering a request so my ‘yes’ or ‘no’ is chosen rather than automatic.",
      },
      {
        b: "Share one real, unpolished question in my circle instead of polishing it to fit what everyone expects.",
        p: "Share one real, unpolished thought in a trusted group instead of tailoring it to match the room.",
      },
    ],
    weeklyExperiments: [
      {
        id: "dip-work-pref",
        arena: "Work",
        title: "Name one preference first",
        summary: {
          b: "Speak one real take in a meeting or team thread before polling what everyone else thinks—without adding three apologies.",
          p: "Voice one genuine preference or view in a work conversation before polling the room—without softening it away.",
        },
        commitment: {
          b: "To contribute my real judgment in work discussions cleanly and warmly.",
          p: "To share my real judgment in work conversations cleanly and without resentment.",
        },
        instead: {
          b: "Wait to read the senior voices first, nod along, or cushion my point with ‘maybe this is silly, but…’",
          p: "Wait to hear the consensus first, nod along, or cushion my point with ‘I could be totally wrong, but…’",
        },
        hidden: {
          b: "I am fiercely committed to never sounding difficult, disloyal, or out of step with the team.",
          p: "I am fiercely committed to never sounding difficult, uncooperative, or out of step with the team.",
        },
        assumption: {
          b: "If I state a different view plainly first, people will cool toward me or think I’m not a team player.",
          p: "If I state a different view plainly first, colleagues will pull back or think I’m not a team player.",
        },
        test: {
          b: "In one low-stakes meeting this week, state one clear preference in one sentence before asking what others want—and record their actual words afterward.",
          p: "In one low-stakes meeting this week, state one clear preference in one sentence before polling anyone—and log their actual response afterward.",
        },
      },
      {
        id: "dip-family-no",
        arena: "Family",
        title: "Warm ‘no’ without over-explaining",
        summary: {
          b: "Decline one optional request from family or close friends in one kind sentence, letting them hold their own reaction.",
          p: "Decline one optional favor or plan in one kind sentence without writing a five-line apology.",
        },
        commitment: {
          b: "To protect my real energy and keep family bonds honest rather than quietly resentful.",
          p: "To protect my time and keep close relationships honest instead of building silent resentment.",
        },
        instead: {
          b: "Say ‘sure!’ automatically and feel exhausted later, or invent an elaborate excuse so nobody feels let down.",
          p: "Say ‘yes’ on autopilot and feel drained later, or invent an elaborate excuse so nobody feels disappointed.",
        },
        hidden: {
          b: "I am committed to never being the person who disappoints someone I love.",
          p: "I am committed to never being the source of disappointment for someone I care about.",
        },
        assumption: {
          b: "If I say no without a bulletproof excuse, the bond will crack and they’ll feel unloved.",
          p: "If I say no plainly without over-explaining, they will pull away or feel hurt.",
        },
        test: {
          b: "Say no to one optional request this week in one warm sentence (‘I’m resting tonight, love you—let’s catch up Sunday’), then stay warmly in contact the next day.",
          p: "Decline one optional plan this week in one warm sentence without justifying it—and note whether the relationship actually cools the next day.",
        },
      },
      {
        id: "dip-comm-circle",
        arena: { b: "Community / SGI", p: "Community" },
        title: "Honest voice in the circle",
        summary: {
          b: "Share one real, unpolished struggle or question at a discussion meeting or with a fellow member instead of the ‘good member’ script.",
          p: "Share one unpolished question or real take in your community circle instead of repeating the expected line.",
        },
        commitment: {
          b: "To practice genuine faith-equals-daily-life honesty rather than performing harmony.",
          p: "To bring my real self into community conversations instead of performing agreement.",
        },
        instead: {
          b: "Give the tidy encouragement everyone expects while keeping my real doubt or tension silent.",
          p: "Echo the group’s familiar tone while keeping my real question or hesitation quiet.",
        },
        hidden: {
          b: "I am committed to never disrupting the uplifting mood or looking like my practice isn’t working.",
          p: "I am committed to never disrupting the group’s smooth mood or standing out awkwardly.",
        },
        assumption: {
          b: "If I bring an unfinished struggle or different view into the circle, I won’t truly belong here.",
          p: "If I bring an unfinished thought or different view into the group, I’ll lose my place in it.",
        },
        test: {
          b: "Before one meeting or call with a member, chant 3 minutes to be real rather than impressive—then share one honest sentence about what is actually alive for you.",
          p: "In one group conversation this week, share one honest sentence about what you actually think or wonder—and watch who leans in.",
        },
      },
      {
        id: "dip-inner-pause",
        arena: "Inner",
        title: "The 3-second pause after a flicker",
        summary: {
          b: "Notice when someone’s face hesitates mid-sentence, breathe to your feet for 3 seconds, and hold your point instead of rushing to take it back.",
          p: "Catch the micro-moment a listener’s face hesitates, exhale for 3 seconds, and stay steady without retracting your sentence.",
        },
        commitment: {
          b: "To let my body stay grounded in my own dignity even when the emotional weather shifts.",
          p: "To stay grounded in my own perspective for three seconds when someone else looks unsure.",
        },
        instead: {
          b: "Immediately backtrack (‘Oh, never mind, whatever you prefer!’) the instant I sense tension.",
          p: "Immediately backtrack (‘Actually, either way is fine!’) the moment I spot a flicker of discomfort.",
        },
        hidden: {
          b: "I am committed to keeping the room’s temperature comfortable at all times.",
          p: "I am committed to keeping the emotional temperature smooth before anything else.",
        },
        assumption: {
          b: "If a moment of awkwardness stays in the air for three seconds, something bad will break between us.",
          p: "If brief awkwardness stays in the air for three seconds, it means the connection is failing.",
        },
        test: {
          b: "Once this week, when you state a small preference and notice a pause, exhale slowly into your feet and wait three full seconds before speaking again.",
          p: "Once this week, when you state a preference and notice a pause, breathe out slowly and wait three seconds without rushing to smooth it over.",
        },
      },
    ],
    turnOverrides: {
      ripen: {
        autonomy: {
          ex: [
            "‘I’m just being supportive’—while saying yes to three weekend commitments you secretly dread.",
            "Belonging owns the steering wheel; resentment builds silently behind a warm smile.",
            "‘I care about this group, and I’m choosing Saturday afternoon to rest so my Sunday help is genuine.’",
            "Loyalty stays warm, and your calendar belongs to an actual choice instead of fear of letting people down.",
          ],
          tryIt: {
            b: "Before saying yes to the next request, chant for one minute or pause for three breaths and ask: would I choose this if nobody noticed?",
            p: "Before saying yes to the next request, pause for three breaths and ask: would I choose this if nobody were watching?",
          },
        },
        competence: {
          ex: [
            "Checking three people’s reactions before trusting your own read of a simple email.",
            "Confidence rises and falls with the last nod you received in the room.",
            "‘Here is what I think makes sense based on what I’ve seen—and I’d love to hear your angle too.’",
            "You bring real preparation to the table alongside openness, rather than borrowing every verdict.",
          ],
          tryIt: "Write your own two-line take on a decision before asking a friend or colleague what they think.",
        },
        relate: {
          featured: true,
          ex: [
            "Mirroring what the other person wants so perfectly that they never actually meet who is in the room with them.",
            "Peaceful on the surface, lonely underneath—because only the agreeable part of you showed up.",
            "‘I love you, and I see this one differently—let’s stay in the conversation.’",
            "Real contact begins when two distinct people stay warm without erasing their differences.",
          ],
          tryIt: {
            b: "Share one honest preference with someone you trust today without apologizing for having it—practicing cherry, plum, peach, and damson in one room.",
            p: "Share one honest preference with someone you trust today without apologizing for having it—letting both views sit in the same room.",
          },
        },
        gift: {
          featured: true,
          ex: [
            "Reading every micro-expression at the table and exhausting yourself managing everyone else’s mood.",
            "Your gift of attunement turns into hyper-vigilance and quiet self-erasure.",
            "‘I notice the tension in the room—and I can be warm without fixing everyone’s feelings.’",
            "Attunement ripens into grounded, unanxious citizenship: steady warmth that doesn’t collapse under friction.",
          ],
          tryIt: "Notice one moment today where you feel pulled to rescue someone else’s mild discomfort—smile, breathe, and let them have their own moment.",
        },
        root: {
          ex: [
            "Forcing blunt, edgy disagreements just to prove you aren’t a ‘people-pleaser’ anymore.",
            "Rebelling against the circle is still governed by the circle—just turned upside down.",
            "‘My loyalty and care are real strengths; I’m deepening them until they can hold honesty too.’",
            "Horizontal roots grow strong enough to carry real friendship and real individuality together.",
          ],
          tryIt: "Name one way your loyalty genuinely serves your family or community—without belittling it as ‘codependency.’",
        },
        vitality: {
          ex: [
            "Running through social obligations on duty and collapsing exhausted once you get home.",
            "Doing what ‘a good friend or member’ should do, with your own heart absent.",
            "‘I’m showing up to the parts that genuinely matter to me, with all of me present.’",
            "Energy returns when care is offered freely rather than paid as a tax for belonging.",
          ],
          tryIt: {
            b: "Pick one act of care or SGI connection this week and do it explicitly from your own joy, not silent obligation.",
            p: "Pick one act of care this week and offer it explicitly from your own joy rather than silent obligation.",
          },
        },
      },
      frame: {
        lens: {
          featured: true,
          ex: [
            "‘People just don’t do things that way around here—it’s obvious.’",
            "The group’s unspoken norm looks like plain gravity rather than one possible rule.",
            "‘I’m noticing how strongly my circle’s unwritten rule feels like the only natural option.’",
            "The norm shifts from Subject (the glasses you look through) to Object (a rule you can examine).",
          ],
          tryIt: "Write down one unwritten rule in your family, team, or circle—and add: ‘That is one culture, not a law of physics.’",
        },
        brake: {
          featured: true,
          ex: [
            "‘I want to speak up more’—while secretly keeping a second vow: never risk disapproval.",
            "One foot presses the gas while the other stands hard on the brake to protect belonging.",
            "‘Part of me wants my voice; another part is working overtime to keep the bond safe.’",
            "You stop calling yourself weak or fake and see the protective bargain clearly.",
          ],
          tryIt: "Use Step 6’s Weekly Safe-to-Fail Lab below to test one tiny piece of that hidden bargain this week.",
        },
        law: {
          ex: [
            "‘If I disagree openly, the warmth between us will vanish.’",
            "A childhood or relational prediction treated as an iron law that never gets tested.",
            "‘Let me test whether a gentle disagreement actually breaks a sturdy relationship.’",
            "A single safe disconfirming conversation weakens an assumption that held for years.",
          ],
          tryIt: "Before one small disagreement, write down your fear’s exact prediction—then check what actually happens.",
        },
        aim: {
          ex: [
            "‘I’ve always been the peacemaker—that’s just who I am.’",
            "Past survival roles dictate every present room before you even decide.",
            "‘What kind of friend or colleague do I want to be when both honesty and care matter?’",
            "An active purpose replaces automatic appeasing.",
          ],
          tryIt: "Finish this line once: ‘In this conversation, I want to stand for…’ before scanning anyone’s face.",
        },
        both: {
          ex: [
            "‘Either I agree and keep the peace, or I speak honestly and hurt them.’",
            "A false either/or traps you between self-erasure and needless rupture.",
            "‘I can care deeply about us AND hold a different view right now.’",
            "Holding both at once opens the exact door from Diplomat toward Expert and beyond.",
          ],
          tryIt: "Practice one sentence this week using ‘and’ instead of ‘but’: ‘I value our plan, and I see one risk we should look at.’",
        },
        experiment: {
          ex: [
            "Reading three books on boundaries while still swallowing every ‘no’ at dinner.",
            "Insight without live data leaves the nervous system convinced that speaking up equals exile.",
            "‘Today I’ll state where I want to eat before asking anyone else—just to watch what happens.’",
            "Real-world evidence updates what your chest believes far faster than another theory.",
          ],
          tryIt: "Pick one of the 4 Weekly Safe-to-Fail Experiments in Grow Step 6 and try it within 48 hours.",
        },
      },
      step: {
        tasks: {
          featured: true,
          ex: [
            "Feeling responsible for fixing someone else’s frown the moment they hear your honest boundary.",
            "Carrying their feelings and your honesty in the same tangled bundle.",
            "‘Speaking kindly and clearly is my task; how they process their surprise is theirs.’",
            "You stay warm and respectful while setting down a weight that was never yours to carry.",
          ],
          tryIt: "When someone looks briefly disappointed at your boundary, silently remind yourself: ‘Kindness is mine; their mood is theirs.’",
        },
        equality: {
          ex: [
            "Treating a mentor, boss, or older relative’s preference as automatically overriding your own reality.",
            "Belonging built on quiet deference rather than two whole adults meeting face to face.",
            "‘I respect your experience deeply—and my honest perspective belongs at this table too.’",
            "Horizontal equality lets admiration and self-respect live in the same posture.",
          ],
          tryIt: "Notice one person whose approval makes you shrink an inch—and keep your spine upright while listening warmly.",
        },
        imperfect: {
          ex: [
            "Rehearsing a delicate message twelve times so nobody could possibly misread or dislike it.",
            "Waiting for a flawless, friction-free phrasing that keeps you silent all week.",
            "‘I’d rather send one clear, imperfect, kind sentence today than polish myself into silence.’",
            "Courage to be imperfect turns relational fear into real dialogue.",
          ],
          tryIt: "Send one honest, warm message after reading it once—without rewriting it three times to make sure nobody could frown.",
        },
        agency: {
          ex: [
            "‘I need to transform every dynamic in my family this month’—and freezing completely.",
            "Over-sized resolutions scare the relational alarm into shutting the whole attempt down.",
            "‘One calm sentence in one safe moment this week is enough to shift the pattern.’",
            "Right-sized steps build real nervous-system confidence week by week.",
          ],
          tryIt: "Shrink your goal for this week to a 30-second moment with one fundamentally safe person.",
        },
        contribution: {
          featured: true,
          ex: [
            "Walking into a meeting asking silently: ‘Do they like me? Did I say the right thing?’",
            "Your attention stays locked on how you look rather than what the room actually needs.",
            "‘What honest question or care can I offer this group right now—even if it’s unpolished?’",
            "Shifting from ‘Am I approved of?’ to ‘How can I help?’ frees your voice at once.",
          ],
          tryIt: {
            b: "Before your next conversation or SGI meeting, switch your inner question from ‘Will they approve of me?’ to ‘How can I encourage one person here genuinely?’",
            p: "Before your next group conversation, switch your inner question from ‘Will they approve of me?’ to ‘What genuinely helps the people in this room?’",
          },
        },
        today: {
          ex: [
            "‘Once things settle down next month, I’ll finally start being more honest about what I want.’",
            "Waiting for a conflict-free season that never arrives.",
            "‘Right here, at lunch today, I can name what I actually feel like eating.’",
            "Present-tense practice turns developmental theory into a lived Tuesday.",
          ],
          tryIt: "Name one tiny, honest preference aloud today—before tonight.",
        },
      },
    },
  },
  expert: {
    id: "expert",
    name: "Expert",
    whyHere: {
      b: "The Expert steps forward when craft, accuracy, and being right feel like the anchor of your dignity—catching every flaw in a plan or study point before anyone finishes speaking.",
      p: "The Expert (Order 3/4) steps forward when precision and technical mastery feel like the floor of your standing—spotting every methodological flaw, tightening up details, and struggling to hand off an unfinished draft.",
    },
    runningSentences: [
      "If I share an unfinished draft, I’ll look incompetent",
      "If I don’t catch every flaw myself, nobody else will do it properly",
      "Admitting I don’t know in front of peers lowers my standing",
      "There is one right method here, and it’s my job to defend it",
      "Yes, that might work in theory, but here are three reasons it’s sloppy",
    ],
    reframeReflection: {
      b: "Holding that standard as Object—*“I’m holding a belief that…”*—keeps your love of precision while reminding you that *cherry, plum, peach, and damson* allows more than one valid way to build a result.",
      p: "Setting that rule down in front of you protects your genuine craft while freeing you from mistaking *your current method* for the only valid truth in the room.",
    },
    protectiveBargains: [
      "never to look sloppy or uninformed",
      "to protect my hard-earned craft",
      "not to depend on unreliable shortcuts",
      "to stay the one who knows",
      "to avoid making a preventable error",
      "to earn respect through precision",
    ],
    braverWays: [
      {
        b: "Share an 80% draft early and invite someone else’s genuine angle before polishing.",
        p: "Share an 80% draft early and ask what works for the larger goal before perfecting every detail.",
      },
      {
        b: "Replace one ‘Yes, but…’ reflex with ‘Help me see what you’re aiming at’ in a conversation today.",
        p: "Pause one ‘Yes, but…’ correction and ask ‘What outcome matters most here?’ first.",
      },
      {
        b: "Say ‘I don’t know yet—let’s check’ once in front of peers with relaxed dignity.",
        p: "Say ‘I don’t know that piece yet’ aloud without scrambling to prove expertise elsewhere.",
      },
      {
        b: "Hand off one small task and let the other person finish it their own imperfect way.",
        p: "Delegate one discrete task without rewriting their method behind them.",
      },
    ],
    weeklyExperiments: [
      {
        id: "exp-work-draft",
        arena: "Work",
        title: "Ship an 80% rough draft",
        summary: {
          b: "Show an unpolished outline to a trusted colleague early to test whether clarity beats perfection.",
          p: "Share a rough 80% draft before polishing every corner, asking solely for directional feedback.",
        },
        commitment: {
          b: "To contribute cleanly and move real outcomes forward instead of bottlenecking on perfection.",
          p: "To deliver shared outcomes faster without stalling projects on endless refinement.",
        },
        instead: {
          b: "Hold the document back for two extra nights tweaking margins and footnotes.",
          p: "Polish every edge privately until the deadline is already breathing down my neck.",
        },
        hidden: {
          b: "I am fiercely committed to never letting anyone spot a careless flaw in my work.",
          p: "I am fiercely committed to never releasing work anyone could critique as sloppy.",
        },
        assumption: {
          b: "If I share something unfinished, peers will think I don’t know my craft.",
          p: "If people see a rough draft, my credibility will drop.",
        },
        test: {
          b: "Send one rough 5-bullet outline to a peer this week marked ‘Early rough cut—does this aim at the right target?’ and note their reply.",
          p: "Share one early rough outline this week with a peer and ask if the direction lands—without apologizing for rough edges.",
        },
      },
      {
        id: "exp-family-how",
        arena: "Family",
        title: "Let them do it their way",
        summary: {
          b: "Watch someone close handle a household task differently than you—and stay warm without stepping in to correct.",
          p: "Let a partner or family member finish an everyday task their own way without coaching the technique.",
        },
        commitment: {
          b: "To keep home warm and mutual rather than turning everyday life into an inspection.",
          p: "To enjoy real partnership at home instead of silently grading how chores get done.",
        },
        instead: {
          b: "Drop a helpful ‘actually it’s faster if you…’ or quietly redo it after they leave the room.",
          p: "Jump in with ‘a better way’ or redo the task once they turn around.",
        },
        hidden: {
          b: "I am committed to never letting inefficiency or suboptimal habits slide.",
          p: "I am committed to never letting things get done poorly when I know the better method.",
        },
        assumption: {
          b: "If I don’t correct the method, standards will crumble and things won’t get done right.",
          p: "If I stay quiet about the better method, everything will turn sloppy.",
        },
        test: {
          b: "Once this week, notice a ‘wrong’ way someone packs or cooks something, smile, thank them, and leave it completely untouched.",
          p: "Once this week, let someone finish a shared task their way from start to finish without offering one tip.",
        },
      },
      {
        id: "exp-comm-yesbut",
        arena: { b: "Community / SGI", p: "Community" },
        title: "Retire ‘Yes, but…’ for one hour",
        summary: {
          b: "In one meeting or study call, ask a curious question before offering a correction or distinction.",
          p: "In one group conversation, swap your automatic ‘Yes, but…’ correction for one genuine curious question.",
        },
        commitment: {
          b: "To help others grow in understanding rather than winning technical points.",
          p: "To invite other voices in instead of shutting down dialogue with rapid critique.",
        },
        instead: {
          b: "Jump in with the precise Gosho distinction or technical caveat the second someone simplifies.",
          p: "Interrupt mentally or aloud to fix minor factual inaccuracies before hearing their real point.",
        },
        hidden: {
          b: "I am committed to never letting an imprecise statement pass uncorrected.",
          p: "I am committed to never letting an inaccurate framing stand unchallenged.",
        },
        assumption: {
          b: "If I don’t clarify the exact nuance right away, everyone will leave confused.",
          p: "If I don’t fix the error immediately, the group will adopt bad reasoning.",
        },
        test: {
          b: "For one whole conversation or SGI study hour this week, let minor inaccuracies pass and ask ‘What helped you most in that?’",
          p: "In one conversation this week, respond first with ‘Say more about what you noticed there’ before adding any critique.",
        },
      },
      {
        id: "exp-inner-idk",
        arena: "Inner",
        title: "Say ‘I don’t know’ cleanly",
        summary: {
          b: "Practice saying ‘I don’t know that yet’ aloud once without adding a defensive disclaimer.",
          p: "Practice admitting one genuine gap in knowledge aloud without rushing to prove how much else you know.",
        },
        commitment: {
          b: "To stay open as a lifelong learner rather than guarding an image of certainty.",
          p: "To stay genuinely curious rather than exhausted from defending expertise.",
        },
        instead: {
          b: "Pivot fast to something I *do* know well, or guess confidently to cover the gap.",
          p: "Pivot immediately to adjacent facts I know well so nobody spots the blind spot.",
        },
        hidden: {
          b: "I am committed to never appearing unprepared or out of my depth.",
          p: "I am committed to never feeling exposed as unknowledgeable.",
        },
        assumption: {
          b: "If I admit I don’t know, people will discount everything else I bring.",
          p: "If I say ‘I don’t know,’ peers will lose confidence in me.",
        },
        test: {
          b: "When asked something outside your wheelhouse this week, say ‘I honestly don’t know—let’s look together’ and watch people’s faces.",
          p: "Say ‘I don’t know yet’ once in a work or peer chat this week without hedging, and note their reaction.",
        },
      },
    ],
    turnOverrides: {
      ripen: {
        autonomy: {
          ex: [
            "‘I’m independent!’—while still rigidly obeying your profession’s or guild’s exact rulebook.",
            "You broke free of crowd opinion only to lock yourself inside technical dogma.",
            "‘The rulebook serves the real problem here—and I can adapt it when context asks.’",
            "Genuine autonomy uses craft as a tool rather than serving it as a master.",
          ],
          tryIt: "Pick one rule of thumb in your work and ask: ‘What goal is this rule actually meant to serve?’",
        },
        competence: {
          featured: true,
          ex: [
            "Defending every critique as an attack on your worth as a craftsperson.",
            "Fragile mastery wastes energy arguing minor points instead of learning.",
            "‘Good feedback sharpens my craft—thank you for catching what I missed.’",
            "True competence welcomes correction because your worth isn’t staked on perfection.",
          ],
          tryIt: "Thank someone warmly for one correction or edit this week—without explaining why you wrote it the first way.",
        },
        relate: {
          ex: [
            "Turning friendly dinners into quiet lectures or unsolicited troubleshooting.",
            "People feel graded rather than met.",
            "‘Before I offer a solution, let me simply hear what this feels like for you.’",
            "Warmth and clarity live together when you put the red pen down.",
          ],
          tryIt: "Listen to someone’s problem for 3 minutes today without offering a single fix.",
        },
        gift: {
          featured: true,
          ex: [
            "Precision turning into nitpicking that stalls the whole team.",
            "Your gift of rigor becomes a bottleneck nobody enjoys working around.",
            "‘Here are the two details that truly matter for safety; the rest can be good enough today.’",
            "Precision ripens into wise discernment of what actually deserves perfection.",
          ],
          tryIt: "Choose one task today where ‘85% clean and shipped’ beats ‘100% next month.’",
        },
        root: {
          ex: [
            "Trying to act ‘big-picture’ by dismissing details you actually care about.",
            "Skipping craft leaves you hollow and ungrounded.",
            "‘My love of doing things well is real dignity—now aimed at outcomes, not just technique.’",
            "Deep craft becomes the launchpad for broader leadership.",
          ],
          tryIt: "Name one craft skill you’re proud of—and ask how it can empower someone else this week.",
        },
        vitality: {
          ex: [
            "Grinding through endless checklists until curiosity dries up.",
            "Perfectionism drains the original joy out of learning.",
            "‘Let me play with an unfamiliar idea where I get to be a beginner again.’",
            "Beginner’s mind restores aliveness to mastery.",
          ],
          tryIt: {
            b: "Read or study something this week with zero pressure to master or quote it—just pure wonder.",
            p: "Try a 15-minute creative or skill exercise where you allow yourself to be visibly clumsy.",
          },
        },
      },
      frame: {
        lens: {
          featured: true,
          ex: [
            "‘There’s an objectively right way to do this—they’re just missing it.’",
            "Your frame of precision looks like universal truth rather than one lens.",
            "‘My method optimizes for accuracy; theirs optimizes for speed—both are real priorities.’",
            "Your standard becomes an Object you can weigh alongside other valid lenses.",
          ],
          tryIt: "When you disagree on method today, name what *value* the other person’s method optimizes for.",
        },
        brake: {
          featured: true,
          ex: [
            "‘I want to delegate more’—while secretly keeping a brake on never risking someone else’s sloppiness.",
            "You stay exhausted doing everything yourself.",
            "‘Part of me wants to share load; another part fears losing quality control.’",
            "Seeing the hidden commitment frees you to teach rather than hoard tasks.",
          ],
          tryIt: "Run the Work or Family experiment in Grow Step 6 to test releasing one small task.",
        },
        law: {
          ex: [
            "‘If it isn’t polished to 100%, it reflects badly on me.’",
            "An unexamined rule keeps drafts locked in folders.",
            "‘Let’s test whether an early 80% share actually invites better collaboration.’",
            "Real-world feedback proves that early clarity beats late perfection.",
          ],
          tryIt: "Share one unfinished thought with a peer today before fixing every sentence.",
        },
        aim: {
          ex: [
            "‘I’m just a detail-oriented person—someone has to keep standards up.’",
            "Past pride as the indispensable expert runs the present meeting.",
            "‘What larger outcome am I actually here to help this team build?’",
            "Aiming at purpose puts technique back in service of people.",
          ],
          tryIt: "Start your next task by writing the 1-line human outcome before opening the details.",
        },
        both: {
          ex: [
            "‘Either we do it rigorously my way, or it’s amateur hour.’",
            "Either/or thinking creates unnecessary turf wars.",
            "‘We can protect the two non-negotiable standards AND let each person shape the rest.’",
            "Clear guardrails plus freedom unlocks Achiever leadership.",
          ],
          tryIt: "State the 1 non-negotiable constraint on a shared project and leave everything else open.",
        },
        experiment: {
          ex: [
            "Analyzing why delegation fails instead of delegating one small piece.",
            "Mental analysis keeps the pattern untouched.",
            "‘Today I’ll ask for input on a rough sketch instead of waiting until it’s bulletproof.’",
            "Small live experiments build trust faster than theory.",
          ],
          tryIt: "Pick one of the 4 Weekly Safe-to-Fail Experiments in Grow Step 6 today.",
        },
      },
      step: {
        tasks: {
          featured: true,
          ex: [
            "Taking over someone else’s job because watching them learn slowly feels unbearable.",
            "You steal their growth while burying yourself in work.",
            "‘Offering clear principles is my task; letting them practice and make small mistakes is theirs.’",
            "Separation of tasks turns experts into genuine mentors.",
          ],
          tryIt: "Let someone solve a minor snag themselves today without stepping in early.",
        },
        equality: {
          ex: [
            "Quietly ranking people by credentials, accuracy, or vocabulary.",
            "Horizontal respect disappears behind a subtle intellectual scoreboard.",
            "‘Craft mastery and beginner curiosity stand on completely equal human ground.’",
            "Respecting others’ wisdom widens what you can learn.",
          ],
          tryIt: "Ask someone outside your specialty how they read a shared problem—and really listen.",
        },
        imperfect: {
          featured: true,
          ex: [
            "Re-checking a message five times so nobody can poke a hole in your reasoning.",
            "Courage shrinks behind armor.",
            "‘Being visibly unfinished in public is how real collaboration starts.’",
            "Courage to be imperfect turns isolation into momentum.",
          ],
          tryIt: "Send one helpful email or message today with zero footnote caveats.",
        },
        agency: {
          ex: [
            "Over-engineering a massive system when a simple checklist would move today.",
            "Complexity stalls movement.",
            "‘One clear, tested improvement this week beats a grand redesign next quarter.’",
            "Right-sized execution delivers real progress.",
          ],
          tryIt: "Cut one task’s scope in half today so it actually ships cleanly.",
        },
        contribution: {
          ex: [
            "Measuring a meeting by whether your point was the sharpest one in the room.",
            "Ego keeps score while the room stays stuck.",
            "‘How can I clarify the path so everyone in this room moves forward?’",
            "Clarity offered in service feels completely different from showing off.",
          ],
          tryIt: {
            b: "In your next discussion or meeting, aim to make one person’s insight shine brighter than your own.",
            p: "In your next meeting, focus on synthesizing everyone else’s best point rather than winning your own.",
          },
        },
        today: {
          ex: [
            "‘Once I finish researching every edge case, then I’ll launch.’",
            "Preparation becomes permanent deferral.",
            "‘I’ll put one small working version in front of real daylight today.’",
            "Present action turns expertise into living impact.",
          ],
          tryIt: "Ship, test, or share one small real piece before tonight.",
        },
      },
    },
  },
  achiever: {
    id: "achiever",
    name: "Achiever",
    whyHere: {
      b: "The Achiever steps forward when outcomes, effectiveness, and keeping all the plates spinning take over—screening out rest, grief, or unexpected questions that don’t fit your plan.",
      p: "The Achiever (Order 4) steps forward when self-authored goals, efficiency, and ownership run the day—making rest feel like falling behind and filtering out anything that doesn’t fit your roadmap.",
    },
    runningSentences: [
      "If I don’t keep pushing the outcome forward, everything will slip",
      "Rest is something I only earn once the whole list is cleared",
      "Needing help means I didn’t design or manage this well enough",
      "If a feeling doesn’t help solve the problem, it’s just slowing me down",
      "My worth today is whatever measurable progress I made before bed",
    ],
    reframeReflection: {
      b: "Holding your drive as Object—*“I’m holding a belief that…”*—keeps your remarkable agency while reminding you that *the oneness of life and environment* includes human breath, mystery, and people you cannot optimize.",
      p: "Setting that productivity rule down in front of you keeps your genuine effectiveness while exposing the invisible filter: a human life is larger than a project plan.",
    },
    protectiveBargains: [
      "not to lose momentum or fall behind",
      "to prove my life is working",
      "never to depend helplessly on anyone",
      "to keep control of the outcome",
      "to avoid sitting in unfixable feelings",
      "to stay effective and respected",
    ],
    braverWays: [
      {
        b: "Protect 20 unscheduled minutes today with zero metrics, output, or productivity agenda.",
        p: "Take 20 unscheduled minutes today with zero productivity goal—not to ‘recharge for work,’ just to live.",
      },
      {
        b: "Ask one trusted person for real help before you hit exhaustion.",
        p: "Ask for real help on one weight you normally carry solo before reaching burnout.",
      },
      {
        b: "Listen to a slow, emotional, or wandering conversation without steering it toward action items.",
        p: "Stay in one conversation today without steering it toward conclusions or action steps.",
      },
      {
        b: "Notice one blind spot your own neat plan has been filtering out all month.",
        p: "Ask someone who sees differently: ‘What does my plan completely miss?’",
      },
    ],
    weeklyExperiments: [
      {
        id: "ach-work-blindspot",
        arena: "Work",
        title: "Ask what my plan misses",
        summary: {
          b: "Invite someone with a completely different angle to critique your clean plan—and listen without defending your system.",
          p: "Ask a colleague what your current strategy completely screens out, and listen without defending it.",
        },
        commitment: {
          b: "To lead with real wisdom rather than mistaking my own filter for the whole map.",
          p: "To make stronger decisions by seeing what my own framework naturally misses.",
        },
        instead: {
          b: "Drive execution faster and quietly dismiss voices that feel inefficient or off-roadmap.",
          p: "Optimize harder and treat unexpected concerns as noise interfering with execution.",
        },
        hidden: {
          b: "I am fiercely committed to never losing clarity, momentum, or control of the plan.",
          p: "I am fiercely committed to never letting my coherent plan fall into ambiguity.",
        },
        assumption: {
          b: "If I let competing frames question the plan, everything will stall in confusion.",
          p: "If I open the plan to non-linear questions, momentum will break down.",
        },
        test: {
          b: "Ask one trusted person this week: ‘If my map had one blind spot right now, what would it be?’—and write their words down verbatim.",
          p: "Ask one peer this week what your current plan filters out—and take notes without rebutting a single sentence.",
        },
      },
      {
        id: "ach-family-nofix",
        arena: "Family",
        title: "Listen with zero agenda",
        summary: {
          b: "Spend 15 minutes with someone close where you neither optimize, schedule, nor solve—just stay present.",
          p: "Give someone you love 15 minutes of unhurried attention with zero problem-solving or scheduling.",
        },
        commitment: {
          b: "To be genuinely close with the people I love, not just an efficient household manager.",
          p: "To stay emotionally reachable at home rather than treating relationships like logistics.",
        },
        instead: {
          b: "Check your watch mentally, jump to action items, or tidy the kitchen while half-listening.",
          p: "Jump to practical fixes or multitask while someone is sharing how they feel.",
        },
        hidden: {
          b: "I am committed to never feeling useless or sitting passively inside messy feelings.",
          p: "I am committed to never sitting helplessly in unresolved emotion.",
        },
        assumption: {
          b: "If I don’t fix it or keep things moving, I’m failing them and wasting time.",
          p: "If I just sit without solving, nothing gets better and time slips away.",
        },
        test: {
          b: "Once this week, put your phone in another room for 15 minutes with someone close and ask nothing outcome-oriented.",
          p: "Once this week, listen to someone you love for 10 full minutes without offering one suggestion.",
        },
      },
      {
        id: "ach-comm-help",
        arena: { b: "Community / SGI", p: "Community" },
        title: "Ask for support before empty",
        summary: {
          b: "Let fellow members or friends carry a real piece of a load you’d normally shoulder alone.",
          p: "Ask for real help or advice on something unresolved instead of arriving only as the capable organizer.",
        },
        commitment: {
          b: "To practice ‘many in body, one in mind’ instead of heroic solo endurance.",
          p: "To build genuine mutual support rather than isolated self-reliance.",
        },
        instead: {
          b: "Carry the whole planning, care, and follow-up yourself while smiling calmly.",
          p: "Handle everything solo until depleted, then wonder why everything rests on you.",
        },
        hidden: {
          b: "I am committed to never looking needy, unorganized, or burdensome.",
          p: "I am committed to never appearing unable to handle my own life.",
        },
        assumption: {
          b: "If I lean on others, I lose self-respect and things won’t meet my standard.",
          p: "If I ask for help, people will see me as less capable.",
        },
        test: {
          b: "Share one real, unpolished challenge with a trusted SGI friend or peer this week and let them encourage or assist you.",
          p: "Ask one trusted peer for genuine help or perspective on a sticky issue before Friday.",
        },
      },
      {
        id: "ach-inner-unmeasured",
        arena: "Inner",
        title: "One unmeasured hour",
        summary: {
          b: "Take 30–60 minutes with no tracker, no goal, and no self-improvement angle—simply inhabiting your life.",
          p: "Spend 30 minutes doing something purely for aliveness with zero metrics, optimization, or productivity story.",
        },
        commitment: {
          b: "To experience worth that exists simply because I am alive, not only because I produced.",
          p: "To know my own value apart from daily output or progress bars.",
        },
        instead: {
          b: "Turn even rest or chanting into a performance metric to optimize tomorrow.",
          p: "Turn rest into ‘strategic recovery’ or feel guilty the moment productivity pauses.",
        },
        hidden: {
          b: "I am committed to never wasting time or slipping into drift.",
          p: "I am committed to never falling behind the curve.",
        },
        assumption: {
          b: "If I stop measuring and steering, my whole momentum will collapse.",
          p: "If I don’t keep pushing forward every day, everything I’ve built will unravel.",
        },
        test: {
          b: "Take a 20-minute walk this week with no podcast, no step counter check, and no mental agenda—just notice the sky.",
          p: "Spend 20 minutes this week walking or sitting outside with no audio, phone, or mental planning.",
        },
      },
    ],
    turnOverrides: {
      ripen: {
        autonomy: {
          ex: [
            "‘I’m totally self-directed’—while obeying an internalized productivity clock 24/7.",
            "Who wrote the schedule running you? Agency turned into compulsive execution.",
            "‘I choose when to build hard AND when to sit still with nothing to prove.’",
            "True self-authorship includes choosing rest and presence, not only effort.",
          ],
          tryIt: "Cancel or defer one low-value ‘should’ on today’s list intentionally—and enjoy the empty slot.",
        },
        competence: {
          ex: [
            "Measuring your whole worth by quarterly outcomes and hit targets.",
            "A single stalled metric feels like personal failure.",
            "‘Results are useful feedback; my dignity and wisdom aren’t on the scoreboard.’",
            "Effectiveness stays sharp without holding your self-worth hostage.",
          ],
          tryIt: "Name one way you showed integrity this week that doesn’t appear on any metric or calendar.",
        },
        relate: {
          featured: true,
          ex: [
            "Scheduling 20-minute coffee check-ins and mentally checking your watch at minute 14.",
            "Relationships become pleasant pit-stops inside a solo project.",
            "‘Right now, this person in front of me is the whole point—not an interruption.’",
            "Unrushed presence opens the door past Achiever isolation.",
          ],
          tryIt: "Leave your phone out of sight during one conversation today and let the pace be someone else’s.",
        },
        gift: {
          featured: true,
          ex: [
            "Ownership turning into over-control that leaves no room for mystery or others’ gifts.",
            "Your filter edits out surprise, grief, and genuine wonder.",
            "‘I can steer clearly AND stay genuinely surprised by what doesn’t fit my plan.’",
            "Agency ripens into generous, non-controlling leadership.",
          ],
          tryIt: "Ask one question today where you genuinely don’t already have an answer in your pocket.",
        },
        root: {
          ex: [
            "Rejecting goals altogether to sound ‘postconventional’ while secretly drifting.",
            "Abandoning healthy agency isn’t maturity.",
            "‘My capacity to build and follow through is real strength—now held lightly as one tool.’",
            "Grounded Achiever roots support wider pluralist and systems leadership.",
          ],
          tryIt: "Appreciate one concrete thing your Achiever discipline built this year—without treating it as your whole identity.",
        },
        vitality: {
          ex: [
            "Checking boxes cleanly while feeling strangely hollow by Friday night.",
            "Efficiency without aliveness turns into mechanical running.",
            "‘What genuinely lights me up here, even if nobody ever grades it?’",
            "Intrinsic joy returns when you stop treating life solely as a ladder.",
          ],
          tryIt: {
            b: "Chant today purely out of wonder and gratitude—with zero checklist of outcomes attached.",
            p: "Do one playful or creative thing today purely because it feels alive.",
          },
        },
      },
      frame: {
        lens: {
          featured: true,
          ex: [
            "‘A good life is simply setting clear goals, owning them, and improving steadily.’",
            "Your self-authored project frame is invisible because you look *through* it.",
            "‘Wait—my lens sees life as a linear project. What is invisible from inside that frame?’",
            "Seeing the author holding the pen opens the Conventional → Postconventional watershed.",
          ],
          tryIt: "Finish this sentence: ‘One truth about my life that doesn’t fit on a roadmap or metric is…’",
        },
        brake: {
          featured: true,
          ex: [
            "‘I want deeper peace and presence’—while keeping a foot hard on the brake against slowing down.",
            "Calm feels dangerously close to falling behind.",
            "‘Part of me longs to breathe; another part protects me by staying perpetually ahead.’",
            "Naming the brake ends the guilt cycle over why you ‘can’t relax.’",
          ],
          tryIt: "Pick the Inner or Family experiment in Grow Step 6 to test 20 minutes without metrics.",
        },
        law: {
          ex: [
            "‘If I’m not driving things forward, they fall apart.’",
            "Heroic control becomes an untested law.",
            "‘Let’s test what happens when I leave room for someone else’s timing and method.’",
            "Others often step up precisely when you stop filling every gap.",
          ],
          tryIt: "Hold back from rescuing one minor delay this week and watch what unfolds.",
        },
        aim: {
          ex: [
            "‘Achievement is how I stay valuable and safe.’",
            "Past reward loops dictate every free hour.",
            "‘Beyond winning or completing, what quality of life and relationship am I serving?’",
            "Meaning expands beyond execution.",
          ],
          tryIt: "Write one aim for this month that is about *how* you relate rather than *what* you complete.",
        },
        both: {
          ex: [
            "‘Either I push hard and succeed, or I slow down and lose edge.’",
            "Either/or framing prevents real integration.",
            "‘I can be deeply effective AND deeply unhurried, receptive, and open to mystery.’",
            "Holding both prepares the ground for Pluralist and Strategist depth.",
          ],
          tryIt: "Pair one crisp action item today with 5 minutes of completely unscheduled quiet.",
        },
        experiment: {
          ex: [
            "Planning how to have better work-life balance on a spreadsheet.",
            "Turning non-achievement into another achievement project!",
            "‘Today I’ll take 20 unmeasured minutes with zero takeaway.’",
            "Direct experience shows your nervous system that stillness isn’t collapse.",
          ],
          tryIt: "Run one of the 4 Safe-to-Fail Experiments in Grow Step 6 this week.",
        },
      },
      step: {
        tasks: {
          featured: true,
          ex: [
            "Quietly absorbing teammates’ or family members’ responsibilities because you execute faster.",
            "Heroic over-functioning breeds burnout in you and passivity in them.",
            "‘Supporting cleanly is mine; owning their learning curve is theirs.’",
            "Clean boundaries empower everyone else at the table.",
          ],
          tryIt: "Hand back one piece of responsibility cleanly today without swooping in later.",
        },
        equality: {
          ex: [
            "Measuring people unconsciously by how ‘driven’ or ‘productive’ they seem.",
            "Non-driven voices get quietly discounted.",
            "‘Contemplative, slow, or relational wisdom sits on equal footing with high output.’",
            "Respecting diverse rhythms enriches your life.",
          ],
          tryIt: "Learn something from someone whose pace is completely slower than yours today.",
        },
        imperfect: {
          ex: [
            "Hiding exhaustion or grief so the capable persona stays spotless.",
            "Armored competence blocks real intimacy.",
            "‘Letting a trusted friend see me tired or uncertain takes real courage.’",
            "Honest vulnerability deepens trust faster than endless wins.",
          ],
          tryIt: "Tell one trusted person honestly how a hard piece of this week actually felt.",
        },
        agency: {
          ex: [
            "Stacking 12 ambitions into one week and calling 9 of them ‘barely enough.’",
            "Moving the goalposts steals all satisfaction.",
            "‘Three genuine priorities today, then closing the laptop at a human hour.’",
            "Calibrated agency honors finite human energy.",
          ],
          tryIt: "Cap today’s real priorities at 3 and stop cleanly when they’re done.",
        },
        contribution: {
          featured: true,
          ex: [
            "Asking ‘How do I maximize impact?’ while missing the quiet human face beside you.",
            "Impact turns abstract when people feel like resources.",
            "‘Before scaling anything, how can I truly see and encourage this one person here?’",
            "Human warmth brings soul back into effectiveness.",
          ],
          tryIt: {
            b: "Before checking off your next task, take 2 minutes to encourage one person genuinely—with nothing on your agenda.",
            p: "Check in warmly with one colleague or friend today without discussing tasks or logistics.",
          },
        },
        today: {
          ex: [
            "‘After this big launch / quarter, then I’ll actually enjoy my evenings.’",
            "The finish line always moves one quarter ahead.",
            "‘Life is happening in this exact Tuesday evening, unfinished list and all.’",
            "Present aliveness cannot be scheduled for next quarter.",
          ],
          tryIt: "Close your work cleanly at a set time tonight and inhabit your evening with full presence.",
        },
      },
    },
  },
};
