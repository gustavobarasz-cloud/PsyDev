import type { StageGrowGuide } from "../exhibits/types";

export const POST_GROW_GUIDES: Record<string, StageGrowGuide> = {
  pluralist: {
    id: "pluralist",
    name: "Pluralist",
    whyHere: {
      b: "The Pluralist steps forward when you see every view as culturally shaped—honoring excluded voices while sometimes hesitating to draw a firm boundary or make a clean call.",
      p: "The Pluralist (Order 4/5) steps forward when multiple valid perspectives live in the same room—awakening deep empathy and systemic critique, yet risking endless dialogue when a firm decision is needed.",
    },
    runningSentences: [
      "If I state a firm boundary or call, I’m imposing my frame on others",
      "Every perspective has truth here, so I shouldn’t rank one above another",
      "If people feel uncomfortable after I decide, I didn’t hold enough dialogue",
      "Anyone speaking in plain certainties hasn’t unpacked their conditioning yet",
      "Let’s keep exploring nuance so nobody gets left out",
    ],
    reframeReflection: {
      b: "Holding that pluralist rule as Object—*“I’m holding a belief that…”*—protects your deep respect for every blossom (*cherry, plum, peach, and damson*) while freeing you to act decisively when a moment asks for spine.",
      p: "Setting that anti-ranking rule down where you can see it keeps your radical empathy intact—while reminding you that refusing to choose is itself a choice with real consequences.",
    },
    protectiveBargains: [
      "never to impose or dominate a room",
      "to keep every voice honored",
      "not to look rigid or conventional",
      "to avoid hurting anyone by choosing",
      "to keep all possibilities open",
      "to stay outside hierarchies",
    ],
    braverWays: [
      {
        b: "Make one clean, provisional call today—holding both humility (‘this is partial’) and clear direction.",
        p: "Make one clean decision today without hedging—honoring other views while still choosing a path.",
      },
      {
        b: "Listen to someone speaking in plain traditional terms without grading their stage or complexity.",
        p: "Receive wisdom from someone using plain, conventional language with zero quiet condescension.",
      },
      {
        b: "Hold one clear boundary kindly instead of extending endless consensus talks.",
        p: "Draw one clean boundary when needed instead of keeping everyone in perpetual dialogue.",
      },
      {
        b: "Chant briefly to unite deep empathy with decisive Bodhisattva courage.",
        p: "Pair empathetic listening with a 1-sentence clear commitment before leaving a conversation.",
      },
    ],
    weeklyExperiments: [
      {
        id: "plu-work-call",
        arena: "Work",
        title: "Make one clean provisional call",
        summary: {
          b: "In a sticky decision with competing views, state your honest call plainly without hedging it into fog.",
          p: "Voice one clear decision or recommendation without five caveats or endless further polling.",
        },
        commitment: {
          b: "To pair inclusive listening with real, timely responsibility.",
          p: "To pair nuanced perspective-taking with clean, timely decisions.",
        },
        instead: {
          b: "Schedule another alignment chat, list six caveats, and let inertia make the choice by default.",
          p: "Keep adding perspectives until urgency passes or someone else forces a blunt decision.",
        },
        hidden: {
          b: "I am fiercely committed to never acting like an authoritarian or erasing anyone’s voice.",
          p: "I am fiercely committed to never sounding dogmatic or silencing minority perspectives.",
        },
        assumption: {
          b: "If I take a clear stand without everyone’s full consensus, I’m forcing my lens onto them.",
          p: "If I make a firm call before all nuance is resolved, I’m being coercive or naive.",
        },
        test: {
          b: "In one meeting this week, summarize the two main views fairly, then say plainly: ‘Here’s what I recommend we test for two weeks’—and watch if people feel respected.",
          p: "Name the competing views cleanly once, then state a clear 2-week call without apologizing for deciding.",
        },
      },
      {
        id: "plu-family-bound",
        arena: "Family",
        title: "Kind boundary without endless processing",
        summary: {
          b: "State one household or relational limit simply without turning it into a 45-minute meta-conversation.",
          p: "Hold one kind, simple limit at home without unpacking every psychological angle first.",
        },
        commitment: {
          b: "To keep home clear, warm, and sustainable without analysis fatigue.",
          p: "To protect real warmth and clarity at home without over-processing every moment.",
        },
        instead: {
          b: "Validate everyone’s framing so long that no clear limit actually gets set.",
          p: "Hold space for every angle until boundaries dissolve and exhaustion sneaks in.",
        },
        hidden: {
          b: "I am committed to never sounding rigid, judgmental, or unempathetic.",
          p: "I am committed to never making someone feel unheard or shut down.",
        },
        assumption: {
          b: "If I state a plain boundary without unpacking all context, it feels cold or controlling.",
          p: "If I hold a simple limit without full mutual processing, connection breaks.",
        },
        test: {
          b: "Set one small, loving boundary this week in two plain sentences—and let warmth carry it instead of explanation.",
          p: "State one simple boundary kindly in two sentences this week and stop talking while it lands.",
        },
      },
      {
        id: "plu-comm-plain",
        arena: { b: "Community / SGI", p: "Community" },
        title: "Honor plain certainty without superiority",
        summary: {
          b: "Listen to a member or neighbor speaking in traditional, simple faith words—receiving their real heart.",
          p: "Meet someone speaking in plain, traditional certainties without silently ranking their worldview.",
        },
        commitment: {
          b: "To practice genuine equality across every stage and vocabulary.",
          p: "To stay humble and truly open to people whose language sounds completely conventional.",
        },
        instead: {
          b: "Notice a tiny inner eye-roll when someone sounds un-nuanced or traditional.",
          p: "Feel subtle intellectual distance toward people who haven’t deconstructed their terms.",
        },
        hidden: {
          b: "I am committed to never slipping back into naive, unexamined certainty.",
          p: "I am committed to never looking simplistic or uncritical.",
        },
        assumption: {
          b: "If I don’t keep ironic or nuanced distance, I’m endorsing oversimplified thinking.",
          p: "If I meet plain certainty warmly without qualifying it, I’m regressing.",
        },
        test: {
          b: "In one conversation this week, listen underneath someone’s plain traditional phrasing for the living care inside it—and affirm that care genuinely.",
          p: "Listen to someone with simpler, traditional views this week and find one genuine truth in what they’re protecting.",
        },
      },
      {
        id: "plu-inner-stand",
        arena: "Inner",
        title: "Commit with humble hands",
        summary: {
          b: "Choose one value or daily vow to stand behind wholeheartedly—knowing your map is partial and still real.",
          p: "Take one clear stand on something you care about without waiting for an impossible ‘view from nowhere.’",
        },
        commitment: {
          b: "To live with courageous direction instead of floating in endless relativity.",
          p: "To move from suspended observation into wholehearted commitment.",
        },
        instead: {
          b: "Deconstruct my own motives until every commitment feels slightly suspect.",
          p: "Critique every option’s blind spots until inertia wins by default.",
        },
        hidden: {
          b: "I am committed to never being caught holding a partial, biased commitment.",
          p: "I am committed to never looking naive by committing to one imperfect path.",
        },
        assumption: {
          b: "If a frame is partial and constructed, committing to it wholeheartedly is dishonest.",
          p: "If every position is relative, choosing one firmly feels arbitrary or arrogant.",
        },
        test: {
          b: "Pick one imperfect, partial action for someone’s happiness today and do it cleanly with full heart.",
          p: "Commit to one clear, imperfect priority for the next 7 days and act on it without hedging.",
        },
      },
    ],
    turnOverrides: {
      ripen: {
        autonomy: {
          ex: [
            "‘Everyone’s truth matters’—used quietly to avoid owning a hard personal choice.",
            "Endless dialogue hides a refusal to step onto solid ground.",
            "‘I honor all these perspectives deeply—and here is the choice I’m taking responsibility for.’",
            "Autonomy matures when empathy and decisive ownership walk together.",
          ],
          tryIt: "Name one decision you’ve been keeping open under ‘more dialogue’ and pick a clear direction today.",
        },
        competence: {
          ex: [
            "Becoming brilliant at spotting hidden bias while struggling to finish a concrete build.",
            "Critique outruns construction.",
            "‘Let’s turn this systemic insight into one practical change people can actually feel.’",
            "Constructive skill turns pluralist insight into real relief for people.",
          ],
          tryIt: "Pair every critique you make today with one concrete, workable next step.",
        },
        relate: {
          featured: true,
          ex: [
            "Connecting warmly with fellow ‘nuanced thinkers’ while feeling subtly superior to traditional folks.",
            "Anti-hierarchy builds a quiet new hierarchy of its own.",
            "‘Every human being at this table holds dignity and real experience—whatever words they use.’",
            "Pluralist care becomes genuinely universal when superiority drops.",
          ],
          tryIt: "Have a warm, unhurried talk today with someone whose language or politics differs sharply from yours.",
        },
        gift: {
          featured: true,
          ex: [
            "Opening space for so many voices that meetings drift without closure.",
            "Inclusion turns exhausting when nobody steers.",
            "‘We heard every corner of the room; now let’s choose a fair experiment for two weeks.’",
            "Stewardship emerges when you hold space AND hold direction.",
          ],
          tryIt: "Practice summarizing three views fairly in 30 seconds, then proposing one concrete step.",
        },
        root: {
          ex: [
            "Mocking Achiever goals or structure as ‘corporate’ when real structure is missing.",
            "Dismissing earlier gifts leaves pluralist teams chaotic.",
            "‘Clear timelines and ownership actually protect the excluded voices we care about.’",
            "Re-integrating Achiever structure prepares the bridge to Strategist.",
          ],
          tryIt: "Add one clear deadline or owner to a shared group idea you care about.",
        },
        vitality: {
          ex: [
            "Carrying every systemic injustice in the world in your chest until burnout hits.",
            "Heavy awareness without grounded action turns into cynicism.",
            "‘I can’t carry the whole system alone today, and I can bring full warmth to this one corner.’",
            "Joy returns when compassion becomes concrete and human-sized.",
          ],
          tryIt: {
            b: "Chant for one concrete person right in front of you today rather than carrying abstract global weight.",
            p: "Focus your care on one tangible local action today and rest cleanly afterward.",
          },
        },
      },
      frame: {
        lens: {
          featured: true,
          ex: [
            "‘Everything is constructed and relative—no view should be prioritized.’",
            "Relativism itself has become an invisible absolute frame.",
            "‘Wait—treating “no ranking” as a rigid law keeps me from ranking harm vs. safety.’",
            "Seeing relativism as one partial lens opens the door to Strategist discernment.",
          ],
          tryIt: "Name one context where one standard genuinely serves life better than another—without calling it absolute.",
        },
        brake: {
          featured: true,
          ex: [
            "‘I want to lead decisively’—while keeping a foot on the brake against looking domineering.",
            "Fear of misuse of power keeps you from using healthy power.",
            "‘Part of me wants clean traction; another part fears becoming what I critique.’",
            "Seeing the brake separates clean responsibility from domination.",
          ],
          tryIt: "Run the Work experiment in Grow Step 6 to test one clean provisional call.",
        },
        law: {
          ex: [
            "‘If I set a firm call without 100% consensus, people feel excluded.’",
            "An untested rule equates clarity with coercion.",
            "‘Let’s test whether clean, transparent decisions actually make people feel safer.’",
            "Real teams often feel deeply relieved by clear, humble leadership.",
          ],
          tryIt: "Make one clear call openly today and ask afterward if people felt respected.",
        },
        aim: {
          ex: [
            "‘I’m the one who sees the hidden dynamics nobody else notices.’",
            "Critique-identity replaces purposeful building.",
            "‘Beyond deconstructing the room, what living whole am I helping ripen over time?’",
            "Building purpose replaces endless critique.",
          ],
          tryIt: "Write one positive thing you want to *build* this season, not just what you want to dismantle.",
        },
        both: {
          ex: [
            "‘Either I stay open and provisional, or I’m rigid and hierarchical.’",
            "False either/or freezes action.",
            "‘I can hold my view as partial AND act cleanly with real backbone right now.’",
            "Humble decisiveness is the signature move into Strategist.",
          ],
          tryIt: "Use this exact phrase once: ‘Here is my best read right now, open to revision—let’s move forward with it.’",
        },
        experiment: {
          ex: [
            "Facilitating another dialogue circle about why decisions are hard.",
            "Meta-process replaces real-world testing.",
            "‘Today I’ll state a clear ‘no’ or clear call in two sentences and watch what happens.’",
            "Lived feedback shows clear limits can be deeply loving.",
          ],
          tryIt: "Pick one of the 4 Safe-to-Fail Experiments in Grow Step 6 this week.",
        },
      },
      step: {
        tasks: {
          featured: true,
          ex: [
            "Feeling responsible for resolving every emotional ripple before moving forward.",
            "Group movement stalls waiting for zero discomfort.",
            "‘Holding a fair process is mine; metabolizing mild disagreement is everyone’s.’",
            "Clean boundaries let healthy communities tolerate real friction.",
          ],
          tryIt: "Let a mild difference sit unresolved in the room today while still taking the next step.",
        },
        equality: {
          ex: [
            "Subtly placing ‘deconstructed’ thinkers above ‘conventional’ people.",
            "Equality preached in theory, quietly broken in tone.",
            "‘Every stage of life has real dignity and wisdom I don’t own alone.’",
            "True horizontal equality honors conventional warmth and postconventional insight alike.",
          ],
          tryIt: "Ask an older relative or traditional friend for genuine practical advice today.",
        },
        imperfect: {
          ex: [
            "Hedging every sentence with five disclaimers so nobody can critique your framing.",
            "Over-nuancing turns simple truth into fog.",
            "‘I’d rather speak plainly and revise if wrong than hide behind endless caveats.’",
            "Plain speech takes real pluralist courage.",
          ],
          tryIt: "Say one thing you believe in under 15 plain words today—no disclaimers.",
        },
        agency: {
          ex: [
            "Feeling paralyzed because every local action sits inside vast complex systems.",
            "Systemic scale crushes personal traction.",
            "‘Small, local, faithful moves are how real systems actually shift.’",
            "Grounded agency reconnects big vision to Tuesday morning.",
          ],
          tryIt: "Pick one concrete 10-minute local move toward a huge value you hold.",
        },
        contribution: {
          featured: true,
          ex: [
            "Offering endless critique of what’s broken without stepping in to hold responsibility.",
            "Safe sidelines disguised as awareness.",
            "‘How can I take real, imperfect ownership for helping this group work?’",
            "Stepping off the critic balcony into shared building changes everything.",
          ],
          tryIt: {
            b: "Volunteer to take clear ownership of one practical piece in your circle or SGI group this week.",
            p: "Step out of commentary on one issue this week and own one concrete practical step.",
          },
        },
        today: {
          ex: [
            "‘Once everyone is fully aligned, then we’ll begin.’",
            "Waiting for perfect consensus delays real care.",
            "‘Let’s run one small reversible step today and learn together from real life.’",
            "Action creates the real learning dialogue never could.",
          ],
          tryIt: "Propose and start one small reversible step today.",
        },
      },
    },
  },
  strategist: {
    id: "strategist",
    name: "Strategist",
    whyHere: {
      b: "The Strategist steps forward when you see whole developmental arcs and systemic tensions—yet risk over-steering others’ pacing or polishing your own ‘self-aware story’ into subtle ego.",
      p: "The Strategist (Order 5) steps forward when holding long-term systems, paradox, and growth arcs—bringing steady stewardship, while risking subtle superiority, over-timing, or curating ‘polished vulnerability.’",
    },
    runningSentences: [
      "I can see the wider pattern faster, so I should steer how this unfolds",
      "If I share a flaw gracefully enough, people will trust my depth",
      "A wiser, more integrated story of my life is what holds everything together",
      "They aren’t ready for the deeper layer yet—I need to calibrate it for them",
      "If I don’t hold the whole tension together, the system will fragment",
    ],
    reframeReflection: {
      b: "Holding the Strategist’s map as Object—*“I’m holding a belief that…”*—lets you drop the burden of orchestrating everyone else’s growth and trust the living rhythm of *dependent origination* (*engi*).",
      p: "Setting that mapmaker’s habit down where you can see it softens over-responsibility—reminding you that you are part of the living system, not its secret conductor.",
    },
    protectiveBargains: [
      "to keep the wider picture coherent",
      "not to slip back into narrow reactivity",
      "to stay the steady, wise steward",
      "to turn every flaw into an integrated lesson",
      "to avoid crude or premature conflict",
      "to pace others safely without losing standing",
    ],
    braverWays: [
      {
        b: "Speak one unpolished, un-packaged truth about what is hard right now—without wrapping it in a neat arc.",
        p: "Admit one messy flaw or confusion cleanly today without polishing it into a ‘growth story.’",
      },
      {
        b: "Let someone learn at their own speed today without subtly nudging or calibrating them.",
        p: "Hold back one developmental insight and let someone simply have their own honest experience.",
      },
      {
        b: "Enter a room as an ordinary participant rather than the systems observer or facilitator.",
        p: "Drop the balcony observer seat for an hour and participate simply as one person in the room.",
      },
      {
        b: "Chant with simple childlike honesty rather than analyzing your own state of life.",
        p: "Notice when you’re narrating your own experience from above, and drop straight into plain feeling.",
      },
    ],
    weeklyExperiments: [
      {
        id: "str-work-nopace",
        arena: "Work",
        title: "Step down from the balcony",
        summary: {
          b: "In one working session, contribute directly on a concrete problem without meta-framing the room’s dynamics.",
          p: "Participate in one meeting purely on the concrete task without stepping up to meta-frame or orchestrate the group.",
        },
        commitment: {
          b: "To be genuinely shoulder-to-shoulder with colleagues rather than subtly steering from above.",
          p: "To work cleanly beside peers instead of always holding the systems-architect seat.",
        },
        instead: {
          b: "Synthesize everyone’s motives from 30,000 feet and calibrate the ‘right timing’ for each person.",
          p: "Hold the meta-narrative, manage pacing subtly, and wait to speak last with the unifying frame.",
        },
        hidden: {
          b: "I am fiercely committed to never losing the high-altitude view or looking narrow-minded.",
          p: "I am fiercely committed to never getting dragged down into unreflective, narrow friction.",
        },
        assumption: {
          b: "If I stop steering the pattern from above, the room will miss the deeper synthesis.",
          p: "If I step down into ordinary friction, the system will lose coherence.",
        },
        test: {
          b: "In one meeting this week, speak first on a plain concrete detail and let someone else summarize the whole—watching what emerges without you.",
          p: "In one team session this week, hold zero meta-commentary and let others steer the synthesis.",
        },
      },
      {
        id: "str-family-unpolished",
        arena: "Family",
        title: "Share an unpolished feeling",
        summary: {
          b: "Express a plain hurt, fear, or desire at home without wrapping it in balanced ‘both/and’ insight.",
          p: "Share one raw, ordinary feeling with someone close without immediately reframing it into wisdom.",
        },
        commitment: {
          b: "To be rawly reachable to people I love, not merely wise and composed.",
          p: "To offer real vulnerability at home instead of ‘polished vulnerability.’",
        },
        instead: {
          b: "Say ‘I notice part of me is reacting because…’ with calm, graceful poise.",
          p: "Narrate my emotion neatly from third-person perspective so I never look messy.",
        },
        hidden: {
          b: "I am committed to never appearing emotionally raw, un-integrated, or reactive.",
          p: "I am committed to never losing my integrated, self-aware composure.",
        },
        assumption: {
          b: "If I just feel messy or plain angry/sad without framing it, it’s regression.",
          p: "If I don’t wrap hard feelings in insight, I’ll burden or destabilize the bond.",
        },
        test: {
          b: "With someone deeply safe this week, say one unadorned sentence (‘I’m just sad about this today’) and stop before adding a lesson.",
          p: "Share one plain, unframed feeling with someone you trust this week without turning it into an insight.",
        },
      },
      {
        id: "str-comm-speed",
        arena: { b: "Community / SGI", p: "Community" },
        title: "Trust another person’s pace",
        summary: {
          b: "Sit beside a friend or member at their exact speed without trying to accelerate or manage their breakthrough.",
          p: "Walk beside someone in your circle without subtly diagnosing their stage or timing their next leap.",
        },
        commitment: {
          b: "To honor the Mystic Law working in another person’s life on their own timeline.",
          p: "To offer real companionship without treating people as developmental projects.",
        },
        instead: {
          b: "Calculate silently which question will nudge them one step forward right now.",
          p: "Quietly evaluate what stage they’re speaking from and tailor a clever nudge.",
        },
        hidden: {
          b: "I am committed to never wasting a teaching moment or missing an opportunity to guide.",
          p: "I am committed to never watching someone stay stuck when I see the door.",
        },
        assumption: {
          b: "If I don’t calibrate the right catalyst, they’ll stay caught in their loop.",
          p: "If I stop stewarding the arc, growth slows down.",
        },
        test: {
          b: "In one encouragement call or coffee this week, drop all developmental lenses completely and just share ordinary life together.",
          p: "Spend one full conversation this week without analyzing anyone’s pattern or readiness.",
        },
      },
      {
        id: "str-inner-story",
        arena: "Inner",
        title: "Catch the integrated story",
        summary: {
          b: "Catch your mind editing today’s stumble into a neat ‘heroic transformation arc’—and let it be plain.",
          p: "Notice the narrative editor trying to turn an ordinary mistake into a wise chapter of your identity.",
        },
        commitment: {
          b: "To live cleanly in reality right now rather than curating an impressive life story.",
          p: "To touch life directly rather than living inside a well-crafted autobiography.",
        },
        instead: {
          b: "Turn every blunder into an eloquent sharing-point before I’ve even felt its sting.",
          p: "Immediately narrate a stumble as ‘part of my deeper integration.’",
        },
        hidden: {
          b: "I am committed to never having a meaningless, un-redeemed, or ordinary flaw.",
          p: "I am committed to keeping my self-story coherent and admirable.",
        },
        assumption: {
          b: "If my life isn’t an integrated arc of growth, I lose my center.",
          p: "If I drop the coherent narrative, everything feels fragmented and pointless.",
        },
        test: {
          b: "Notice one clumsy moment today and let it stay simply clumsy—no silver-lining narrative for 24 hours.",
          p: "Keep one minor mistake completely un-spun today—just own it plainly and move on.",
        },
      },
    ],
    turnOverrides: {
      ripen: {
        autonomy: {
          ex: [
            "‘I’m holding the complexity of the whole system’—while still addicted to being the wise steward.",
            "Stewardship subtly becomes a golden cage of identity.",
            "‘I can participate fully without needing to orchestrate the arc.’",
            "Freedom deepens when you don’t have to own the whole system’s evolution.",
          ],
          tryIt: "Let someone else lead a process today cleanly—even when you’d sequence it differently.",
        },
        competence: {
          ex: [
            "Turning every setback into a graceful, insightful debrief before the dust settles.",
            "Polished insight covers over unexamined sting.",
            "‘Actually, that hurt and I misread it—no clever framing needed.’",
            "Unvarnished honesty marks real strength beyond polished vulnerability.",
          ],
          tryIt: "Admit one misjudgment this week in one plain sentence without explaining the complex context.",
        },
        relate: {
          featured: true,
          ex: [
            "Meeting people through a developmental lens—always quietly gauging their readiness.",
            "People sense they are being read rather than simply met.",
            "‘Right here, I have zero map in my pocket—just two human beings talking.’",
            "Putting the map down makes genuine mutual discovery possible.",
          ],
          tryIt: "Have one conversation today where you intentionally forget every developmental concept.",
        },
        gift: {
          featured: true,
          ex: [
            "Delivering brilliant systems insight too fast for the room’s readiness.",
            "Truth delivered at the wrong speed bounces off or overwhelms.",
            "‘What is the simplest next human step that honors where this room actually stands?’",
            "Stewardship ripens into timing that serves others’ real dignity.",
          ],
          tryIt: "Hold back 80% of the systemic pattern you see today and offer only the 1 step that fits right now.",
        },
        root: {
          ex: [
            "Looking down subtly on Achiever practicality or Diplomat warmth as ‘earlier.’",
            "Late insight without earlier warmth turns cool and distant.",
            "‘Simple loyalty, crisp execution, and high systems vision belong together in one life.’",
            "Re-integrating ordinary grit keeps Strategist grounded.",
          ],
          tryIt: "Do one humble, unglamorous maintenance task today with wholehearted care.",
        },
        vitality: {
          ex: [
            "Carrying long-term institutional and personal arcs until daily play disappears.",
            "Living five years out drains today’s juice.",
            "‘Ten-year vision stays alive, and right now this cup of tea is completely enough.’",
            "Presence restores effortless vitality to long-term care.",
          ],
          tryIt: {
            b: "Enjoy 20 minutes of completely ordinary fun today with zero developmental purpose.",
            p: "Step off long-range strategy for an evening and simply play or rest.",
          },
        },
      },
      frame: {
        lens: {
          featured: true,
          ex: [
            "‘Everything makes sense when you see how the developmental arcs and systems fit together.’",
            "The mapmaker itself—your compulsion to weave a coherent meta-narrative—is still Subject.",
            "‘Look at my mind busily stitching this moment into a coherent developmental story.’",
            "Catching the narrator in the act opens the door toward Construct-Aware humility.",
          ],
          tryIt: "Catch yourself once today turning an experience into a ‘chapter of my growth’—and pause.",
        },
        brake: {
          featured: true,
          ex: [
            "‘I want real simplicity’—while keeping a hidden brake against looking ordinary or un-integrated.",
            "Simplicity feels dangerously close to losing your hard-won perspective.",
            "‘Part of me longs to drop the map; another part protects me by staying the wise steward.’",
            "Seeing that bargain lets you rest from constantly self-monitoring.",
          ],
          tryIt: "Pick the Inner or Family experiment in Grow Step 6 to practice dropping the polished story.",
        },
        law: {
          ex: [
            "‘If I don’t hold the synthesis and timing, the group will get lost.’",
            "An assumption that turns stewardship into solo burden.",
            "‘Let’s test what happens when I stay silent and let the group find its own center.’",
            "Living systems self-organize surprisingly well when you stop over-steering.",
          ],
          tryIt: "Stay quiet on process/meta-framing for one whole meeting and observe what the group generates.",
        },
        aim: {
          ex: [
            "‘My purpose is honing myself as an instrument of systemic transformation.’",
            "Even self-transcendence becomes a subtle perfection project.",
            "‘What happens if I simply show up lovingly to this plain moment without improving myself?’",
            "Care stops serving an ego-project of becoming wise.",
          ],
          tryIt: "Enter one hour today with zero self-improvement agenda.",
        },
        both: {
          ex: [
            "‘Either I hold the complex systems lens, or I collapse into simplistic thinking.’",
            "A subtle split between depth and plainness.",
            "‘I can hold vast complexity in the background AND speak with simple, unadorned warmth.’",
            "Simplicity on the far side of complexity marks true maturity.",
          ],
          tryIt: "Say something deeply true today using only everyday one-syllable or two-syllable words.",
        },
        experiment: {
          ex: [
            "Analyzing your own Strategist shadow brilliantly in a journal without testing it in a room.",
            "Polished insight keeps the ego comfortably in charge.",
            "‘Today I’ll let someone else hold the wheel and express one raw, unframed feeling.’",
            "Real tests puncture self-curated depth fast.",
          ],
          tryIt: "Run one of the 4 Safe-to-Fail Experiments in Grow Step 6 this week.",
        },
      },
      step: {
        tasks: {
          featured: true,
          ex: [
            "Subtly managing another person’s emotional or developmental readiness.",
            "Carrying their growth as your hidden KPI.",
            "‘Offering honest presence is mine; their timing and insight belong wholly to them.’",
            "Releasing others’ timelines is deeply respectful.",
          ],
          tryIt: "Notice one person you want to ‘help see the bigger picture’—and simply ask how they’re doing instead.",
        },
        equality: {
          ex: [
            "Treating people graciously while privately placing yourself on a later rung of the map.",
            "Silent vertical ranking disguised as compassion.",
            "‘In actual life, the person across from me may hold wisdom my map cannot even measure.’",
            "Genuine humility dissolves developmental ranking.",
          ],
          tryIt: "Remember one thing someone at an ‘earlier’ stage handles with far more grace than you do.",
        },
        imperfect: {
          ex: [
            "Curating ‘strategic vulnerability’—admitting only flaws you’ve already mastered.",
            "Safe, flattering honesty hides real uncertainty.",
            "‘I’m genuinely confused about this right now and don’t have a neat synthesis yet.’",
            "Real unpolished honesty creates immediate human warmth.",
          ],
          tryIt: "Admit a current, unsolved confusion aloud without wrapping it in wisdom.",
        },
        agency: {
          ex: [
            "Designing multi-year transformation roadmaps when today needs one ordinary repair.",
            "Macro-vision avoids micro-action.",
            "‘One plain apology, phone call, or boundary today matters more than a ten-year arc.’",
            "Grounded action keeps wisdom real.",
          ],
          tryIt: "Take one tiny concrete step on a relationship or task you’ve been over-analyzing.",
        },
        contribution: {
          featured: true,
          ex: [
            "Always stepping into the facilitator or mentor seat in every room.",
            "You rarely let yourself simply receive from the group.",
            "‘How can I serve simply—washing dishes, listening quietly, or letting someone else lead?’",
            "Humility brings real freshness back into service.",
          ],
          tryIt: {
            b: "At your next SGI activity or group gathering, take the simplest practical role and let others carry the vision.",
            p: "Join a group effort this week purely as a teammate supporting someone else’s lead.",
          },
        },
        today: {
          ex: [
            "‘Looking at the arc of the next five years…’ while missing who is right beside you.",
            "Long horizons turn abstract.",
            "‘Everything real happens right here in this ordinary moment.’",
            "Living right now unites strategy and presence.",
          ],
          tryIt: "Spend 15 minutes today wholly inside what your hands are touching—no arc, no timeline.",
        },
      },
    },
  },
  "construct-aware": {
    id: "construct-aware",
    name: "Construct-Aware",
    whyHere: {
      b: "Construct-Aware steps forward when you see right through every label, story, and developmental map—yet risk floating into ironic detachment or exhausting yourself watching your own mind watch itself.",
      p: "Construct-Aware (Order 5/6) steps forward when seeing the constructed nature of language, identity, and models—bringing warm humor and epistemic humility, while risking recursive over-analysis and ironic distance.",
    },
    runningSentences: [
      "As soon as I name what I’m feeling, I’m trapping it in a false construct",
      "If I speak earnestly without irony, I sound naive",
      "I must stay awake to every hidden ego-trick in my own mind",
      "People take their stories way too literally for me to just join in",
      "Even this insight is just language—so why commit cleanly to anything?",
    ],
    reframeReflection: {
      b: "Holding the hyper-vigilant watcher as Object—*“I’m holding a belief that…”*—lets you smile at the mind trying to outsmart itself, and step back onto ordinary, muddy earth (*Sahā* world) where warmth needs zero perfection.",
      p: "Setting that meta-watcher down in front of you interrupts the infinite regress—reminding you that seeing through constructs doesn’t require dissecting every plain human moment.",
    },
    protectiveBargains: [
      "never to be fooled by my own ego",
      "to stay unattached from illusions",
      "not to sound naive or earnest",
      "to catch every subtle self-deception",
      "to avoid getting trapped in fixed roles",
      "to stay above ordinary drama",
    ],
    braverWays: [
      {
        b: "Speak one earnest, heartfelt sentence to someone today with zero irony or meta-commentary.",
        p: "Say one sincere, un-ironic sentence to someone you care about today—and let it sound simple.",
      },
      {
        b: "Feel one simple emotion for 60 seconds in your chest without immediately analyzing its validity.",
        p: "Feel one plain emotion in your body for 60 seconds without dissecting its linguistic frame.",
      },
      {
        b: "Commit to an ordinary promise or errand cleanly even knowing all maps are partial.",
        p: "Engage wholeheartedly in an ordinary everyday task without ironic distance.",
      },
      {
        b: "Smile gently at the ‘vigilant watcher’ in your head and let your feet touch plain floor.",
        p: "Notice the inner monitor trying to catch illusions, thank it lightly, and return to the room.",
      },
    ],
    weeklyExperiments: [
      {
        id: "ca-work-earnest",
        arena: "Work",
        title: "Speak plainly without caveats",
        summary: {
          b: "Offer a straightforward, earnest commitment at work without meta-framing how partial all plans are.",
          p: "Speak earnestly and simply in one work conversation without ironic distance or meta-commentary.",
        },
        commitment: {
          b: "To show up cleanly and practically with teammates rather than hovering in commentary.",
          p: "To engage practically and warmly with colleagues instead of remaining slightly detached.",
        },
        instead: {
          b: "Add wry humor, footnotes, or ‘of course this framework is provisional’ to every plain point.",
          p: "Distance myself with subtle irony or over-complicate simple questions.",
        },
        hidden: {
          b: "I am fiercely committed to never looking caught inside a naive or literal illusion.",
          p: "I am fiercely committed to never sounding unsophisticated or unreflective.",
        },
        assumption: {
          b: "If I speak plainly and earnestly without qualifiers, I’ve gone back to sleep inside the construct.",
          p: "If I speak simply without irony, people will mistake me for naive.",
        },
        test: {
          b: "In one work thread this week, write one sincere, direct sentence (‘I care about getting this right for them’)—zero irony, zero caveats.",
          p: "Make one plain, earnest statement in a meeting this week without hedging or winking at the framing.",
        },
      },
      {
        id: "ca-family-noanalyze",
        arena: "Family",
        title: "Feel before deconstructing",
        summary: {
          b: "When a raw feeling hits at home, stay inside the physical warmth or ache for 60 seconds without naming concepts.",
          p: "Stay present with a simple feeling in a close conversation for one full minute before analyzing it.",
        },
        commitment: {
          b: "To be warmly alive with people I love, not a floating observer watching myself react.",
          p: "To stay embodied and reachable in close relationships instead of living inside my head.",
        },
        instead: {
          b: "Immediately notice ‘the ego constructing hurt’ and step five feet back into cool commentary.",
          p: "Dissect the feeling in real time until the person across from me feels talked-at from glass.",
        },
        hidden: {
          b: "I am committed to never getting swept blindly into an ego-story.",
          p: "I am committed to never losing meta-awareness.",
        },
        assumption: {
          b: "If I let myself simply feel a plain human ache or delight, the ego wins.",
          p: "If I inhabit a simple emotion directly without analyzing it, I’m being swept away.",
        },
        test: {
          b: "Next time a family moment moves or stings you, keep your attention on your chest and their eyes for 60 seconds with zero internal commentary.",
          p: "During one emotional moment at home this week, stay purely in physical sensation and warmth for one minute.",
        },
      },
      {
        id: "ca-comm-mud",
        arena: { b: "Community / SGI", p: "Community" },
        title: "Join the ordinary ritual",
        summary: {
          b: "Participate wholeheartedly in an ordinary community moment or meeting without critiquing the container.",
          p: "Participate fully in one ordinary group ritual or gathering without dissecting the social forms.",
        },
        commitment: {
          b: "To walk right in the mud of the Sahā world with ordinary friends.",
          p: "To belong warmly to ordinary community life without needing it to be transcendent.",
        },
        instead: {
          b: "Hold a subtle distance, noticing every predictable phrase or institutional habit.",
          p: "Sit slightly apart, analyzing the cultural tropes everyone else seems comfortable using.",
        },
        hidden: {
          b: "I am committed to never surrendering critical awareness to group norms.",
          p: "I am committed to never letting myself blend naively into collective language.",
        },
        assumption: {
          b: "If I participate wholeheartedly in ordinary forms, I lose clarity.",
          p: "If I join in simply, I’m pretending the constructs are real.",
        },
        test: {
          b: "Join one ordinary gathering or chant with your community this week purely for warmth and fellowship—zero mental critique.",
          p: "Attend one ordinary social or community event this week focused solely on enjoying the people present.",
        },
      },
      {
        id: "ca-inner-watcher",
        arena: "Inner",
        title: "Notice the watcher watching",
        summary: {
          b: "Catch the tired inner monitor trying to catch the next illusion—and let it clock out for 10 minutes.",
          p: "Notice the hyper-vigilant watcher scanning for illusions, smile at it, and rest in plain sensation.",
        },
        commitment: {
          b: "To stop policing my own mind and rest in simple, unforced presence.",
          p: "To stop turning awareness into another tense perfection project.",
        },
        instead: {
          b: "Audit every thought for ‘subtle ego’ until my head aches.",
          p: "Run recursive loops checking whether my awareness is genuinely unattached yet.",
        },
        hidden: {
          b: "I am committed to never being caught off-guard by my own ego’s tricks.",
          p: "I am committed to never slipping out of lucid awareness.",
        },
        assumption: {
          b: "If I stop policing the mind’s constructs, illusion takes over immediately.",
          p: "If I stop monitoring every thought, I lose awakening.",
        },
        test: {
          b: "Once today when you catch the mental watcher auditing your practice, smile out loud, touch a wooden table or cup, and take one slow breath.",
          p: "For 10 minutes today, let thoughts wander freely without labeling, analyzing, or catching a single one.",
        },
      },
    ],
    turnOverrides: {
      ripen: {
        autonomy: {
          ex: [
            "‘I’m free of all constructs’—while enslaved to monitoring every construct 24/7.",
            "Hyper-vigilance is exhausting, not free.",
            "‘I can hold language lightly AND choose simple participation without panic.’",
            "True freedom includes resting inside ordinary forms without fear.",
          ],
          tryIt: "Let one ordinary habit or ritual carry you gently today without dissecting it.",
        },
        competence: {
          ex: [
            "Spinning intricate philosophical distinctions while simple tasks sit unfinished.",
            "Deconstruction replaces practical usefulness.",
            "‘Maps are partial—and fixing this broken latch still helps someone live easier today.’",
            "Warm, plain action reunites insight with daily life.",
          ],
          tryIt: "Finish one completely ordinary, concrete task today with quiet care.",
        },
        relate: {
          featured: true,
          ex: [
            "Offering wry, meta-level observations when a friend just wants your warm hand.",
            "Ironic cleverness feels isolating to people who are hurting.",
            "‘That sounds really hard. I’m right here with you.’",
            "Plain human warmth crosses distances that brilliant commentary cannot.",
          ],
          tryIt: "Meet one friend today with pure, un-ironic warmth—zero clever detachment.",
        },
        gift: {
          featured: true,
          ex: [
            "Seeing through every ego illusion—and turning existential loneliness into a permanent mood.",
            "Lucidity without mirth turns bleak.",
            "‘Look at this absurd, tender human mind trying so hard—what a miracle to be alive anyway.’",
            "Insight ripens into the warm, affectionate mirth of the Wise Fool.",
          ],
          tryIt: "Laugh gently once today at your own mind’s seriousness.",
        },
        root: {
          ex: [
            "Looking down on earnest effort as ‘naive ego-striving.’",
            "Detachment masquerading as clarity.",
            "‘Honest effort, loyalty, and wonder are beautiful ways life expresses itself.’",
            "Embracing earlier stages with affection prepares the step into Unitive.",
          ],
          tryIt: "Appreciate someone’s completely earnest, un-ironic devotion today.",
        },
        vitality: {
          ex: [
            "Living in recursive thought-loops until the body feels ghostly and dry.",
            "Over-analysis drains sensory aliveness.",
            "‘Cold water on my face, wind in the trees—no theory needed to taste this.’",
            "Sensory presence restores immediate joy.",
          ],
          tryIt: {
            b: "Step outside and feel sun or cool air on your hands for 3 minutes without naming a single concept.",
            p: "Taste a meal or walk outside for 5 minutes purely through physical senses.",
          },
        },
      },
      frame: {
        lens: {
          featured: true,
          ex: [
            "‘Look at everyone else trapped inside their language games and identities.’",
            "Notice who is watching: the hyper-vigilant observer is itself a subtle identity.",
            "‘Even the watcher saying “that’s just a construct” is one more thought passing through.’",
            "Seeing the watcher softens the exhausting duty of staying ‘awake.’",
          ],
          tryIt: "Notice the inner voice critiquing constructs today—and ask: ‘Who is needing to be the un-fooled one?’",
        },
        brake: {
          featured: true,
          ex: [
            "‘I want plain ease’—while keeping a foot hard on the brake against ‘going back to sleep.’",
            "Fear of naivety keeps armor on.",
            "‘Part of me wants to rest in plain life; another part polices every thought for illusion.’",
            "Naming the watcher’s fear opens the gate to Unitive simplicity.",
          ],
          tryIt: "Run the Inner experiment in Grow Step 6 to let the watcher clock out for 10 minutes.",
        },
        law: {
          ex: [
            "‘If I speak earnestly or commit simply, I’m falling for an illusion.’",
            "An untested rule traps you on the sidelines.",
            "‘Let’s test whether earnestness held lightly actually feels more free than irony.’",
            "Simple commitment doesn’t require pretending the map is absolute.",
          ],
          tryIt: "Commit to one small earnest act today while holding the outcome lightly.",
        },
        aim: {
          ex: [
            "‘My aim is seeing through every illusion until nothing can fool me.’",
            "Defensive enlightenment keeps you armed.",
            "‘My aim is loving and serving ordinary life right here in the dust.’",
            "Compassion replaces suspicion of illusion.",
          ],
          tryIt: "Ask once today: ‘What does love—not cleverness—do next?’",
        },
        both: {
          ex: [
            "‘Either I see through the construct, or I participate wholeheartedly.’",
            "False split keeps you hovering outside the room.",
            "‘I know the play is a play AND I can still act my heart out on stage.’",
            "Lucid participation dissolves alienation.",
          ],
          tryIt: "Join one ordinary conversation today wholeheartedly, knowing it’s passing weather.",
        },
        experiment: {
          ex: [
            "Writing brilliant notes about non-duality while avoiding an awkward family phone call.",
            "Abstraction hides from ordinary friction.",
            "‘Today I’ll make the plain phone call and speak without irony.’",
            "Ordinary mud tests real freedom far better than journals.",
          ],
          tryIt: "Pick one of the 4 Safe-to-Fail Experiments in Grow Step 6 this week.",
        },
      },
      step: {
        tasks: {
          featured: true,
          ex: [
            "Feeling obliged to wake others up or burst their ‘naive’ frames.",
            "Stealing their meaningful shelter.",
            "‘Walking beside them warmly is mine; their worldview belongs to their path.’",
            "Leaving others’ constructs undisturbed shows real grace.",
          ],
          tryIt: "Let someone keep a harmless, comforting frame today without nudging them out of it.",
        },
        equality: {
          ex: [
            "Quietly feeling separated by a glass wall from people who live literally.",
            "Existential isolation dressed up as depth.",
            "‘We’re all standing on the same mysterious earth, figuring out Tuesday together.’",
            "Common humanity melts the glass wall.",
          ],
          tryIt: "Share an ordinary laugh or chore today with zero sense of distance.",
        },
        imperfect: {
          ex: [
            "Refusing to commit until every contradiction in your phrasing is resolved.",
            "Linguistic paralysis.",
            "‘Words are clumsy tools anyway—let me say “I’m sorry” or “I love you” plainly.’",
            "Accepting clumsy words frees real heart.",
          ],
          tryIt: "Send one simple, unpolished note of appreciation today.",
        },
        agency: {
          ex: [
            "Seeing agency itself as an ego-construct and drifting passively.",
            "Nihilistic paralysis.",
            "‘Even if the self is fluid, lifting this heavy box for my neighbor still helps.’",
            "Simple physical action cuts through philosophical fog.",
          ],
          tryIt: "Do one concrete physical kindness today without overthinking who is doing it.",
        },
        contribution: {
          featured: true,
          ex: [
            "Observing the human comedy from the balcony with wry amusement.",
            "Warmth stays theoretical.",
            "‘How can I bring simple, un-ironic encouragement into one person’s day?’",
            "Ordinary kindness grounds Construct-Aware insight in compassion.",
          ],
          tryIt: {
            b: "Offer one completely sincere, plain word of encouragement to a fellow member or friend today.",
            p: "Show up practically for one person today with simple warmth and zero commentary.",
          },
        },
        today: {
          ex: [
            "Hovering above Tuesday afternoon examining how time is constructed.",
            "Missing the actual tea cooling in your cup.",
            "‘Right here, this breath and this person are the whole point.’",
            "Plain presence ends the search.",
          ],
          tryIt: "Drink your next glass of water slowly with both hands, noticing nothing else.",
        },
      },
    },
  },
  unitive: {
    id: "unitive",
    name: "Unitive",
    whyHere: {
      b: "The Unitive lens invites quiet, unassuming presence right inside ordinary life—watching closely for the trap of spiritual bypassing, where peaceful detachment skips concrete care, grief, or firm boundaries.",
      p: "The Unitive horizon (Stage 6) opens into un-anxious, non-demanding presence—while guarding against two subtle traps: cultural detachment and spiritual bypassing that floats above concrete human grief or responsibility.",
    },
    runningSentences: [
      "Everything is already whole, so I don’t need to wade into messy conflict",
      "If I feel sharp anger or grief, I must have fallen out of presence",
      "This ordinary detail is too small to matter in the grand whole",
      "I need to stay serene and non-reactive so I embody equanimity",
      "Nothing is broken here—even when someone in front of me is hurting",
    ],
    reframeReflection: {
      b: "Holding even ‘serenity’ and ‘oneness’ as Object—*“I’m holding a belief that…”*—reminds us of *jikkai gogu* (Buddhahood holds all nine worlds): genuine awakening never floats above pain; it kneels right beside the small concrete detail.",
      p: "Setting even ‘non-dual serenity’ down where you can see it protects against spiritual bypassing—reminding you that real maturity inhabits ordinary tears, limits, and small dishes cleanly.",
    },
    protectiveBargains: [
      "to stay serene and above conflict",
      "not to get dragged into messy ego-fights",
      "to keep a peaceful, spacious feeling",
      "to avoid upsetting my equanimity",
      "to treat every pain as already resolved",
      "not to miss the cosmic view",
    ],
    braverWays: [
      {
        b: "Meet one messy, concrete detail or uncomfortable boundary cleanly today without floating above it.",
        p: "Handle one concrete, inconvenient conflict or boundary today directly instead of floating into serene detachment.",
      },
      {
        b: "Honor ordinary grief, irritation, or fatigue without shaming yourself for ‘losing presence.’",
        p: "Allow sharp grief or ordinary irritation to move through without measuring it against an ideal of serenity.",
      },
      {
        b: "Give 100% attention to one single person’s practical need right in front of you.",
        p: "Focus wholly on one small practical need of the person directly across from you.",
      },
      {
        b: "Chant with fierce human warmth rather than cool, distant peace.",
        p: "Let warmth be concrete, engaged, and human-sized rather than abstractly peaceful.",
      },
    ],
    weeklyExperiments: [
      {
        id: "uni-work-detail",
        arena: "Work",
        title: "Handle one small concrete friction",
        summary: {
          b: "Step directly into one unglamorous administrative snag or firm boundary at work instead of letting it slide.",
          p: "Address one concrete, annoying operational detail or boundary directly instead of serenely overlooking it.",
        },
        commitment: {
          b: "To let unassuming presence show up as clean, dependable care for small realities.",
          p: "To ground wide perspective in crisp care for everyday practicalities.",
        },
        instead: {
          b: "Smile peacefully and assume it will work itself out in the larger arc.",
          p: "Stay pleasantly above small logistical friction until someone else is left holding the mess.",
        },
        hidden: {
          b: "I am committed to never getting dragged into petty urgency or losing spaciousness.",
          p: "I am committed to never feeling ruffled by small bureaucratic or interpersonal friction.",
        },
        assumption: {
          b: "If I wrestle with small mundane friction or firm limits, I lose serene openness.",
          p: "If I get concrete and firm on a small annoyance, I drop out of spacious peace.",
        },
        test: {
          b: "Pick one small, neglected practical detail or boundary at work this week and handle it cleanly with full, unhurried care.",
          p: "Resolve one annoying small snag cleanly before Friday while keeping your jaw relaxed and tone warm.",
        },
      },
      {
        id: "uni-family-human",
        arena: "Family",
        title: "Meet human pain without bypassing",
        summary: {
          b: "When someone close is hurting or angry, stay in the mud with them without offering premature cosmic perspective.",
          p: "Meet a loved one’s sharp upset directly at eye level without offering detached serenity or silver linings.",
        },
        commitment: {
          b: "To be deeply human and reachable when people I love are in Hell or Anger.",
          p: "To stay fiercely present in human pain without spiritualizing it away.",
        },
        instead: {
          b: "Radiate calm patience from three feet away while they feel lonely inside their storm.",
          p: "Offer gentle non-dual reassurance that makes someone hurting feel unseen.",
        },
        hidden: {
          b: "I am committed to never catching someone else’s storm or losing my peaceful center.",
          p: "I am committed to never getting pulled off my peaceful center by emotional heat.",
        },
        assumption: {
          b: "If I feel someone’s sharp pain deeply without cosmic reframing, we’ll both drown.",
          p: "If I let raw grief or anger touch me directly, peace is broken.",
        },
        test: {
          b: "Next time someone close hurts, skip all perspective-giving—just say ‘That really hurts, I’m right here’ and feel it with them.",
          p: "Validate a loved one’s raw frustration cleanly this week with zero reframing or philosophical calm.",
        },
      },
      {
        id: "uni-comm-ordinary",
        arena: { b: "Community / SGI", p: "Community" },
        title: "One lantern on one ordinary table",
        summary: {
          b: "Offer quiet, completely unassuming encouragement to one person in your circle—nothing special, nothing hidden.",
          p: "Give quiet, zero-agenda presence to one ordinary person in your neighborhood or community today.",
        },
        commitment: {
          b: "To live *shinjin soku seikatsu*—where deepest awakening looks like ordinary neighborliness.",
          p: "To let wide care take the humblest everyday shape.",
        },
        instead: {
          b: "Drift into abstract reflection about unity while skipping the actual neighbor’s call.",
          p: "Feel warmly connected to ‘all humanity’ while forgetting to check on the person next door.",
        },
        hidden: {
          b: "I am committed to keeping an effortless, transcendent mood.",
          p: "I am committed to protecting a quiet, friction-free atmosphere.",
        },
        assumption: {
          b: "If life feels totally ordinary and un-special, the depth must be missing.",
          p: "If an interaction is mundane, it isn’t where real depth lives.",
        },
        test: {
          b: "Call or visit one ordinary person this week just to listen and share tea—zero advice, zero performance.",
          p: "Have one unhurried, ordinary check-in with someone this week asking nothing and fixing nothing.",
        },
      },
      {
        id: "uni-inner-ideal",
        arena: "Inner",
        title: "Drop ‘presence’ as an ideal",
        summary: {
          b: "Notice when ‘being Unitive / serene’ turns into one more ideal to maintain—and let yourself be wholly human.",
          p: "Catch the instant ‘staying present’ becomes a performance standard, and drop it immediately.",
        },
        commitment: {
          b: "To allow all Ten Worlds—including fear, fatigue, and fierce resolve—inside honest practice.",
          p: "To stay honest with real human weather without dressing it up in spiritual language.",
        },
        instead: {
          b: "Smooth over a flash of impatience or hurt with ‘I’m just observing it spaciously.’",
          p: "Tell myself I ‘shouldn’t’ feel grumpy or anxious because I know better now.",
        },
        hidden: {
          b: "I am committed to never falling short of an awakened ideal.",
          p: "I am committed to maintaining an image of mature equanimity.",
        },
        assumption: {
          b: "If I feel grumpy, scared, or small today, my maturity wasn’t real.",
          p: "If ordinary ego-reactions still arise, I’ve regressed.",
        },
        test: {
          b: "When a petty irritation hits today, admit it openly (‘Yep, I got annoyed there—hi, old friend’) with zero spiritual guilt.",
          p: "Let one petty mood arise today without analyzing it, suppressing it, or dressing it up in calm.",
        },
      },
    ],
    turnOverrides: {
      ripen: {
        autonomy: {
          ex: [
            "‘I’m completely surrendered and peaceful’—while dodging a clear decision that hurts nobody to make.",
            "Detachment disguised as surrender.",
            "‘I rest in the whole AND take crisp responsibility for this exact choice right here.’",
            "True freedom acts cleanly without needing drama or detachment.",
          ],
          tryIt: "Make one firm, clean practical decision today with relaxed shoulders.",
        },
        competence: {
          ex: [
            "Treating small, concrete craft details as beneath big-picture awareness.",
            "Lofty vision with sloppy follow-through.",
            "‘Washing this single bowl well is no smaller than the whole sky.’",
            "Care for small things proves wholeness is real.",
          ],
          tryIt: "Handle one mundane detail today with unhurried, craftsman-like care.",
        },
        relate: {
          featured: true,
          ex: [
            "Being so serene and non-demanding that people close to you wonder if you actually need or miss them.",
            "Cool equanimity can feel slightly unreachable.",
            "‘I genuinely love having you in my life—I missed you today.’",
            "Warm, ordinary human need keeps wholeness deeply relational.",
          ],
          tryIt: "Tell someone close today plainly that you appreciated or missed them—no cosmic poetry.",
        },
        gift: {
          featured: true,
          ex: [
            "Turning peacefulness into a marble statue that avoids fierce compassion or firm boundaries.",
            "Spiritual bypassing leaves cruelty or unfairness unchallenged.",
            "‘Unhurried warmth AND clean, unshakable refusal when dignity is crossed.’",
            "Wholeness includes fierce protective resolve without hatred.",
          ],
          tryIt: "Hold one kind, immovable boundary today without raising your voice or retreating.",
        },
        root: {
          ex: [
            "Thinking earlier stages (Diplomat belonging, Expert rigor, Achiever drive) were steps to leave behind.",
            "Floating above human roots.",
            "‘Every earlier stage lives warmly inside this life—belonging, craft, agency, wonder.’",
            "Late maturity re-enters ordinary life with zero defensiveness.",
          ],
          tryIt: "Enjoy one completely ordinary, conventional tradition with family or friends today.",
        },
        vitality: {
          ex: [
            "Mistaking flat low-arousal calm for deep joy.",
            "Quietness without aliveness.",
            "‘Deep peace AND fierce delight in living right here today.’",
            "Wholehearted vitality pulses through ordinary work and play.",
          ],
          tryIt: {
            b: "Put full life-force into one chant or one act of service today—not cool distance, full heart.",
            p: "Engage whole-body energy in something lively today—music, movement, or hearty laughter.",
          },
        },
      },
      frame: {
        lens: {
          featured: true,
          ex: [
            "‘Everything is one seamless whole—my small reactions are trivial.’",
            "Even ‘oneness’ becomes an invisible frame that edits out real human hurt.",
            "‘Notice how “keeping serenity” is acting as a rule hiding an ordinary sting right now.’",
            "Seeing the serenity-rule brings you straight back to honest humanity.",
          ],
          tryIt: "Check once today: ‘Am I peaceful right now, or am I subtly skipping a feeling?’",
        },
        brake: {
          featured: true,
          ex: [
            "‘I want fierce engagement’—while keeping a foot on the brake against getting ruffled.",
            "Protecting equanimity blocks messy, real involvement.",
            "‘Part of me wants to wade fully in; another part guards a peaceful mood.’",
            "Seeing that brake frees compassion from looking neat.",
          ],
          tryIt: "Run the Work or Family experiment in Grow Step 6 to meet one messy detail directly.",
        },
        law: {
          ex: [
            "‘Real awakening never gets irritated, anxious, or uncertain.’",
            "A perfectionist myth about Stage 6 or Buddhahood.",
            "‘Nine worlds live inside Buddhahood—even ordinary weather belongs here.’",
            "Dropping the perfection myth ends spiritual shame.",
          ],
          tryIt: "Welcome one ordinary grumpy or worried moment today without trying to ‘transcend’ it.",
        },
        aim: {
          ex: [
            "‘Holding a non-dual space for everyone.’",
            "Subtle role-playing of the sage.",
            "‘Simply showing up as one ordinary neighbor who listens and helps.’",
            "Unassuming service leaves zero trace of specialness.",
          ],
          tryIt: "Enter your next room with zero desire to hold space—just be one normal person there.",
        },
        both: {
          ex: [
            "‘Either I stay in boundless equanimity, or I care fiercely about this concrete unfairness.’",
            "False split between wisdom and action.",
            "‘Boundless perspective AND taking a clean, concrete stand right here today.’",
            "Wisdom and fierce compassion act as two hands of one body.",
          ],
          tryIt: "Pair quiet inner stillness with one crisp, specific act of advocacy or care today.",
        },
        experiment: {
          ex: [
            "Resting in abstract contemplation while leaving an ordinary promise or conflict unaddressed.",
            "Avoiding the mud.",
            "‘Today I’ll wash the pot, make the awkward call, and stay wholly present inside it.’",
            "Everyday conduct proves wholeness is real.",
          ],
          tryIt: "Pick one of the 4 Safe-to-Fail Experiments in Grow Step 6 this week.",
        },
      },
      step: {
        tasks: {
          featured: true,
          ex: [
            "Using calm detachment to stay untouched by someone’s messy request.",
            "Leaving others alone behind gentle smiles.",
            "‘Listening cleanly and saying yes or no plainly is mine; their disappointment is theirs.’",
            "Clean ordinary presence beats polite non-involvement.",
          ],
          tryIt: "Answer one tricky request today with a clear, warm yes or no—no vague drift.",
        },
        equality: {
          ex: [
            "Quietly acting as the serene elder in rooms of equals.",
            "Subtle pedestal of equanimity.",
            "‘Nothing special here—just equals learning together in ordinary clothes.’",
            "True equality feels completely unremarkable and warm.",
          ],
          tryIt: "Let someone teach you something basic today with genuine delight.",
        },
        imperfect: {
          ex: [
            "Smoothing over a small slip with poised silence instead of plain apology.",
            "Dignity mistaken for flawlessness.",
            "‘I got that wrong—thank you for telling me.’",
            "Plain, un-anxious accountability is pure grace.",
          ],
          tryIt: "Own one small oversight cleanly today without justifying or philosophizing.",
        },
        agency: {
          ex: [
            "Waiting passively for ‘the universe to unfold’ when a clear 5-minute task needs doing.",
            "Passivity dressed as trust.",
            "‘Trusting the whole AND picking up the broom right now.’",
            "Clean action honors both grace and effort.",
          ],
          tryIt: "Pick up one concrete, neglected task in front of you right now.",
        },
        contribution: {
          featured: true,
          ex: [
            "Offering elevated philosophical reflections when a room needs practical hands.",
            "High altitude missing ground-level care.",
            "‘What concrete, humble help makes the person in front of me breathe easier tonight?’",
            "Embodied compassion serves right where people actually hurt.",
          ],
          tryIt: {
            b: "Do one completely ordinary, uncelebrated act of support for someone today—faith equals daily life.",
            p: "Notice one small practical burden someone close is carrying and lift it quietly.",
          },
        },
        today: {
          ex: [
            "Looking at the timeless horizon while missing the tea, the face, the dish.",
            "Missing the here and now inside ‘eternity.’",
            "‘Right here, right now, this single ordinary moment is complete.’",
            "Returning cleanly to today is the whole path.",
          ],
          tryIt: "Give your full, unhurried attention to the very next ordinary task you touch.",
        },
      },
    },
  },
};
