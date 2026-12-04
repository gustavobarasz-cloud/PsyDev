import type { ActPivotId, FeelPivotId, ProcessPivotId, SomaticPivotId } from "../exhibits/types";

export const WORLD_KEY_PIVOTS: Record<
  string,
  { somatic: SomaticPivotId[]; feel: FeelPivotId[]; act: ActPivotId[] }
> = {
  hell: {
    somatic: ["window", "doses", "breath"],
    feel: ["verdict", "need", "dignity"],
    act: ["acceptance", "defusion", "action"],
  },
  hunger: {
    somatic: ["head", "doses", "breath"],
    feel: ["need", "brace", "name"],
    act: ["presence", "acceptance", "values"],
  },
  animality: {
    somatic: ["rhythm", "window", "head"],
    feel: ["armor", "need", "dignity"],
    act: ["presence", "defusion", "action"],
  },
  anger: {
    somatic: ["breath", "head", "finish"],
    feel: ["armor", "dignity", "verdict"],
    act: ["defusion", "self", "values"],
  },
  humanity: {
    somatic: ["head", "window", "finish"],
    feel: ["name", "need", "dignity"],
    act: ["values", "action", "presence"],
  },
  heaven: {
    somatic: ["breath", "finish", "head"],
    feel: ["brace", "name", "need"],
    act: ["presence", "acceptance", "values"],
  },
  learning: {
    somatic: ["head", "doses", "finish"],
    feel: ["verdict", "need", "dignity"],
    act: ["action", "defusion", "values"],
  },
  realization: {
    somatic: ["window", "head", "doses"],
    feel: ["armor", "need", "brace"],
    act: ["self", "values", "action"],
  },
  bodhisattva: {
    somatic: ["breath", "doses", "finish"],
    feel: ["need", "dignity", "armor"],
    act: ["self", "values", "action"],
  },
  buddhahood: {
    somatic: ["window", "breath", "finish"],
    feel: ["brace", "dignity", "name"],
    act: ["values", "presence", "action"],
  },
};

export const WORLD_PIVOT_NOTES: Record<string, Record<ProcessPivotId, { b: string; p: string }>> = {
  hell: {
    head: {
      b: "In Hell, the mind replays verdicts inside an iron room. Dropping into your heels, jaw, or chest breaks the monopoly of thought.",
      p: "In Despair, rumination masquerades as problem-solving. Checking physical sensation brings attention back to concrete, present data.",
    },
    window: {
      b: "Hot Hell burns above the window; Cold Hell freezes below it. Name which shore you are on without making it a life sentence.",
      p: "Despair swings between wired panic and flat shutdown. Simply locating whether you are hyper- or hypo-aroused shows what kind of support fits.",
    },
    doses: {
      b: "You do not have to swallow the whole furnace at once. Touch the heavy spot for two breaths, then rest in your feet on real ground.",
      p: "Trying to process all of the heaviness at once triggers shutdown. Pendulating between one small edge of the ache and a neutral anchor keeps it workable.",
    },
    rhythm: {
      b: "When panic or bleak replay locks the limbs, slow left-right tapping gives the survival body a steady cadence to stand on.",
      p: "Bilateral rhythm interrupts freeze and frantic looping by giving the nervous system a predictable, self-paced beat.",
    },
    breath: {
      b: "A longer out-breath does not solve the crisis, yet it proves to the body that this exact second has room in it.",
      p: "Extending the exhale activates parasympathetic braking, lowering physiological alarm enough for clear next steps.",
    },
    finish: {
      b: "Hell demands instant escape or total collapse. Letting one wave of heaviness crest for a minute keeps poison from hardening.",
      p: "Allowing a distress wave to rise and fall for sixty seconds without fighting or fleeing teaches the body it can survive the sensation.",
    },
    name: {
      b: "Calling everything ‘ruined’ seals the room. Naming exact shades—grief, dread, exhaustion—cracks open the enclosure.",
      p: "Global words like ‘hopeless’ amplify distress; granular emotion labeling reduces amygdala reactivity and points toward real needs.",
    },
    armor: {
      b: "When Hell wears fury or icy cynicism, look gently underneath: often there is deep sorrow or fear of being powerless.",
      p: "Bitterness or harsh self-criticism in despair often shields raw grief or helplessness that needs comfort rather than attack.",
    },
    verdict: {
      b: "Hell speaks in courtroom absolutes (‘nothing will ever move’). Separate the real obstacle today from the permanent sentence.",
      p: "Learned helplessness turns a localized setback into a permanent global verdict. Draw a crisp line between the fact and the story.",
    },
    need: {
      b: "Beneath despair is not a broken life, but an urgent human need—safety, comfort, or someone steady beside you.",
      p: "Hopelessness often masks specific unmet needs for safety, relief, or support that can be answered in small doses today.",
    },
    brace: {
      b: "Even when small relief arrives in Hell, a part of the mind braces against trusting it. Let one tiny bit of warmth land.",
      p: "After prolonged strain, the nervous system distrusts relief. Allowing a brief moment of ease without waiting for the crash restores fuel.",
    },
    dignity: {
      b: "Pain can convince you that your dignity is gone. Naming which element was wounded restores your ground—even in the dark.",
      p: "Identifying whether Safety, Acceptance of Identity, or Understanding was bruised reframes shame as a dignity signal.",
    },
    defusion: {
      b: "Hell’s thoughts sound like prophecies. Putting ‘I notice I’m having the thought that…’ around them turns iron walls into passing projections.",
      p: "Defusing from catastrophic predictions (‘nothing works’) creates just enough space to take one verifiable action.",
    },
    self: {
      b: "You are not ‘a broken person’—through the Mutual Possession of the Ten Worlds, the witness of Buddhahood remains intact beneath the storm.",
      p: "Unhooking from ‘I am permanently stuck’ separates your enduring observing self from a temporary depressive state.",
    },
    acceptance: {
      b: "Fighting the pain of Hell drains the energy needed to walk out of it. Dropping the tug-of-war frees your hands for one candle.",
      p: "Dropping the secondary struggle—hating yourself for hurting—stops feeding the despair loop.",
    },
    presence: {
      b: "Hell lives in ruined pasts and doomed futures. Widening the flashlight to three ordinary objects here breaks tunnel vision.",
      p: "Orienting to neutral details in the present room interrupts threat-narrowed attention.",
    },
    values: {
      b: "Even in Hell, you can choose what you stand for in the next two minutes—truthfulness, gentleness, or refusing to abandon yourself.",
      p: "Before hope returns, values act as a compass: you can take one small step toward who you want to be today.",
    },
    action: {
      b: "Moving out of Hell is ri to ji: one two-minute concrete act—water, daylight, chanting, a text—before waiting to feel better.",
      p: "Behavioral activation works bottom-up: one small, verifiable action re-teaches agency faster than waiting for mood to lift.",
    },
  },
  hunger: {
    head: {
      b: "Hunger pulls attention forward into what is missing. Drop down into the hollow buzz in your belly or chest without feeding it.",
      p: "Craving lives in mental anticipation loops. Feeling the physical restlessness in your ribs or hands interrupts the automatic reach.",
    },
    window: {
      b: "Craving feels like an emergency even when you are safe. Notice whether your system is wired with urgency or hollowed out.",
      p: "Checking your window of tolerance shows when dopamine urgency is masquerading as physical threat.",
    },
    doses: {
      b: "You don’t need to satisfy or crush the whole urge. Touch the restless itch for two breaths, then rest in your hands in your lap.",
      p: "Pendulating between the physical tug of craving and a steady neutral anchor builds urge-surfing capacity.",
    },
    rhythm: {
      b: "When restlessness drives frantic scrolling or pacing, a slow left-right rhythm steadies the nervous system’s reach.",
      p: "Slow bilateral tapping discharges agitated motor energy without chasing a quick reward.",
    },
    breath: {
      b: "A long exhale widens the ‘pinhole throat’ of Gaki, giving your chest room to settle instead of snatching.",
      p: "Slowing the exhale downregulates anticipatory arousal so impulse doesn’t dictate the next click or decision.",
    },
    finish: {
      b: "An urge peaks and fades like any wave if you stop feeding it for sixty seconds. Let it complete without grabbing.",
      p: "Urge surfing shows that craving waves naturally subside within minutes when neither suppressed nor obeyed.",
    },
    name: {
      b: "Saying ‘I just need more’ blurs everything. Naming longing, loneliness, or envy turns frantic grabbing into clear sight.",
      p: "Distinguishing restlessness from loneliness, inadequacy, or exhaustion breaks the vague ‘more’ loop.",
    },
    armor: {
      b: "Chasing status, reassurance, or control often armors against a softer ache: the fear of not being enough or being left out.",
      p: "Compulsive striving or grasping frequently covers underlying fear of rejection or scarcity.",
    },
    verdict: {
      b: "Notice the hidden rule ‘Until I get X, I’m incomplete.’ Separate what is actually missing today from that ancient hunger story.",
      p: "Separate a real preference right now from the conditional verdict that your worth depends on the next win or reply.",
    },
    need: {
      b: "Through bonnō soku bodai, the fire inside craving points to a real human need—connection, rest, meaning, or reassurance.",
      p: "Naming the genuine core need (belonging, comfort, mastery) lets you feed it directly instead of settling for quick hits.",
    },
    brace: {
      b: "Hunger can’t taste what is already in the bowl because it’s already scanning for the next one. Pause and let one good thing land.",
      p: "Scarcity bracing prevents satiety; pausing to absorb what is actually here repairs the ‘never enough’ loop.",
    },
    dignity: {
      b: "Comparing yourself on an endless ladder often traces back to missed Inclusion or Acknowledgment. Name the dignity cleanly.",
      p: "Check whether craving for validation is really asking for Inclusion, Acknowledgment, or Acceptance of Identity.",
    },
    defusion: {
      b: "Catch the mind’s pitchman (‘One check, one purchase, one reply will settle me’). Hold it as a thought, not a command.",
      p: "Defusing from urgency thoughts weakens the illusion that you must act on an impulse immediately.",
    },
    self: {
      b: "You are not the hungry ghost reaching through a pinhole—you are the spacious life noticing the reach.",
      p: "Stepping out of ‘I am always behind / never enough’ reveals the observer who can choose what truly nourishes.",
    },
    acceptance: {
      b: "Willingness here means letting the hollow tug sit in your chest for a minute without immediately numbing or chasing.",
      p: "Accepting the uncomfortable itch of wanting without reacting breaks habitual reinforcement loops.",
    },
    presence: {
      b: "Hunger lives three minutes ahead. Returning to the room and tasting what is already in front of you restores fullness.",
      p: "Widening attention from the target of craving to the whole present room breaks narrow dopamine tunnel vision.",
    },
    values: {
      b: "Turn restless desire into a clear vow: ask what genuinely nourishes your life and others, rather than what only pacifies an itch.",
      p: "Values shift energy from short-term reward seeking (‘wanting’) toward lasting meaning and craft.",
    },
    action: {
      b: "Put the phone face-down for ten minutes, chant briefly, or encourage someone else—small generosity widens the throat.",
      p: "Take one unhurried, value-aligned step (5 minutes on real craft or reaching out warmly) to break the loop.",
    },
  },
  animality: {
    head: {
      b: "Animality reacts before thought finishes. Drop out of threat-scanning into your heels, jaw, and posture before answering.",
      p: "Survival mode hijacks prefrontal reasoning; checking physical tension brings executive choice back online.",
    },
    window: {
      b: "When you shrink before someone loud or snap at someone safe, your nervous system has left its window. Pause to re-enter.",
      p: "Fight, flight, or fawn impulses show your system jumped outside its optimal window—regain footing before deciding.",
    },
    doses: {
      b: "Instead of fleeing discomfort with an instant shortcut, touch ten seconds of awkwardness while feeling the floor hold you.",
      p: "Titrating mild social or deadline discomfort alongside a grounded physical anchor prevents reflex avoidance.",
    },
    rhythm: {
      b: "Survival energy floods the limbs. Slow bilateral tapping tells your body there is no predator in the room.",
      p: "Steady left-right rhythm settles startle adrenaline so you don’t fawn or snap out of pure reflex.",
    },
    breath: {
      b: "A slower exhale buys sixty seconds between trigger and reply—long enough for human courage to replace animal reflex.",
      p: "Lengthening the exhale signals safety to the vagus nerve, widening the gap between stimulus and reaction.",
    },
    finish: {
      b: "Adrenaline wants an immediate fight or escape. Letting the surge crest without acting on it lets the reflex pass.",
      p: "Allowing a spike of startle or urgency to peak and settle without taking a shortcut breaks conditioned avoidance.",
    },
    name: {
      b: "Saying ‘I had no choice’ hides fear. Naming startled, cornered, or intimidated exposes the reflex clearly.",
      p: "Pinpointing fear, embarrassment, or threat beneath sudden compliance or impatience restores deliberate choice.",
    },
    armor: {
      b: "Snapping downward or hiding behind busyness often masks sheer fear of being overpowered or exposed.",
      p: "Domineering or defensive reflexes frequently shield acute vulnerability to judgment or loss of safety.",
    },
    verdict: {
      b: "Notice the old animal rule: ‘Yield to power, or strike first.’ Separate today’s real room from survival jungle math.",
      p: "Check whether you are reacting to today’s actual colleague or an old rule about staying safe by appeasing or attacking.",
    },
    need: {
      b: "Animality is trying clumsily to secure safety, boundaries, or protection. Meet that need honestly without shortcuts.",
      p: "Identify the real need for Safety or clear Boundaries so you can protect it cleanly instead of cutting corners.",
    },
    brace: {
      b: "Even when pressure eases, survival mode stays coiled for the next ambush. Let your shoulders drop when the room is safe.",
      p: "Hypervigilance keeps muscles braced long after pressure passes; noticing safety lets the body reset.",
    },
    dignity: {
      b: "Fearing the strong and overlooking the gentle both break dignity. Restoring Safety and Fairness puts everyone on level earth.",
      p: "Checking Safety, Independence, and Fairness prevents fawning upward or offloading stress downward.",
    },
    defusion: {
      b: "Unhook from panic thoughts like ‘Just say yes to dodge this’ or ‘Handle the fallout later.’",
      p: "Defuse from short-term relief excuses that trade tomorrow’s integrity for ten seconds of comfort.",
    },
    self: {
      b: "You are not a cornered creature—you are the steady person noticing the impulse to shrink or lunge.",
      p: "Stepping out of ‘I always cave / I’m under threat’ returns authorship to the observing self.",
    },
    acceptance: {
      b: "Be willing to feel ten seconds of awkwardness or heartbeat speed rather than selling out a real boundary.",
      p: "Tolerating brief social discomfort removes the compulsion to appease or flee.",
    },
    presence: {
      b: "Look at three steady corners of the room. Widening vision immediately expands your time horizon beyond the next ten seconds.",
      p: "Scanning the wider physical room counters threat-induced tunnel vision and restores long-term perspective.",
    },
    values: {
      b: "Ask what courage and equal respect look like here—neither bowing out of fear nor pushing someone smaller.",
      p: "Choose integrity and clear boundaries over immediate comfort.",
    },
    action: {
      b: "Buy sixty seconds (‘Let me check and get back to you this afternoon’) and take one honest step toward tomorrow’s peace.",
      p: "Delay the knee-jerk reply and handle one uncomfortable truth cleanly today.",
    },
  },
  anger: {
    head: {
      b: "Shura pulls heat into the jaw, throat, and rehearsed arguments. Drop down into your heels and hands before sending a word.",
      p: "Rivalry drives tension upward into locked jaw and mental courtroom debate. Grounding in lower-body sensation cools escalation.",
    },
    window: {
      b: "Both blazing outrage and icy polite withdrawal leave the steady window. Check whether you are boiling or rigidly armoured.",
      p: "Notice if rivalry has pushed you into hot combativeness or tight, controlled detachment.",
    },
    doses: {
      b: "Touch the heat of indignation for two breaths without feeding the speech, then rest in your solid seat.",
      p: "Holding a small dose of anger energy alongside neutral physical support lets clarity emerge without venting.",
    },
    rhythm: {
      b: "When righteous replay keeps pacing through your head, slow alternating tapping settles the fight charge.",
      p: "Bilateral pacing discharges sympathetic fight readiness without rehearsing sharp comebacks.",
    },
    breath: {
      b: "Unclench your teeth and lengthen your exhale—dropping from an elevated pedestal back to level ground.",
      p: "Longer exhales release throat and jaw tension so your boundary lands with calm spine instead of heat.",
    },
    finish: {
      b: "Anger wants an instant victory or cold cut. Let the adrenaline wave peak and settle for sixty seconds before speaking.",
      p: "Waiting out the acute physiological surge prevents impulsive replies you’ll have to repair later.",
    },
    name: {
      b: "‘Annoyed’ or ‘just being objective’ often hides wounded pride or resentment. Name the exact edge cleanly.",
      p: "Distinguishing clean boundary anger from competitive resentment or hurt clarifies what actually happened.",
    },
    armor: {
      b: "Asura always wears a sword over something softer—fear of being small, unseen, or outranked. Check what it guards.",
      p: "Competitive anger frequently armors underlying hurt, fear of inadequacy, or longing to be respected.",
    },
    verdict: {
      b: "Notice the courtroom verdict comparing who is above and who is below. Separate the real unfairness from the scoreboard.",
      p: "Separate the specific boundary violation today from the status story (‘they’re trying to put me down’).",
    },
    need: {
      b: "Beneath Shura’s push for rank is a legitimate need for fairness, respect, or being heard on equal terms.",
      p: "Translating superiority or outrage into needs—Fairness, Respect, Clarity—turns a fight into a solvable request.",
    },
    brace: {
      b: "Notice if you are bracing for the next slight or keeping score silently behind a polite smile.",
      p: "Hyper-scanning for disrespect keeps the nervous system armoured even in ordinary conversations.",
    },
    dignity: {
      b: "Shura confuses rank with dignity. Naming Recognition, Fairness, or Accountability lets you stand tall without looking down.",
      p: "Grounding in Dignity (Fairness, Recognition) replaces zero-sum status defense with mutual self-respect.",
    },
    defusion: {
      b: "Spot the prosecutor’s lines (‘If I don’t push back, I’ll look weak’). Watch the mind argue without taking the witness stand.",
      p: "Defuse from winning-the-argument thoughts so you respond to the real issue instead of defending ego.",
    },
    self: {
      b: "Notice the proud warrior role running on stage—and step back into the open life watching it.",
      p: "Perspective-taking lets you see the ‘scorekeeper’ role without becoming its mouthpiece.",
    },
    acceptance: {
      b: "Let the brief sting of feeling overlooked or bruised sit in your chest for thirty seconds without turning into a blade.",
      p: "Allowing wounded pride to be felt directly removes the urge to retaliate or withdraw icily.",
    },
    presence: {
      b: "Widen the beam off your rival’s flaw to the whole human room—seeing both their humanity and your own footing.",
      p: "Broadening attention beyond the perceived slight restores perspective and proportionality.",
    },
    values: {
      b: "Keep the backbone of courage while dropping the pedestal: choose Bodhisattva clarity over Shura victory.",
      p: "Choose steady integrity and constructive repair over coming out on top.",
    },
    action: {
      b: "Wait twenty minutes, chant for mutual clarity, and speak one plain, respectful sentence naming what needs to change.",
      p: "Send one direct, non-sarcastic sentence stating your boundary—or genuinely credit someone else today.",
    },
  },
  humanity: {
    head: {
      b: "In Humanity, thinking feels calm and reasonable—yet check your chest and belly to see if composure is open or subtly guarded.",
      p: "Steadiness makes analysis easy; checking physical sensation ensures calm isn’t quiet emotional numbing.",
    },
    window: {
      b: "Humanity sits squarely inside the window of tolerance. Use this steady ground intentionally rather than drifting on autopilot.",
      p: "Being well inside your window is the ideal time for deliberate growth and honest reflection.",
    },
    doses: {
      b: "Notice if you keep intense feelings at arm’s length to protect your peace; touch one honest edge safely while grounded.",
      p: "With steady baseline regulation, you can approach avoided feelings in clean, manageable doses.",
    },
    rhythm: {
      b: "Steady rhythm isn’t only for storms—gentle pacing helps transition from maintenance mode into purposeful motion.",
      p: "Simple rhythmic grounding keeps clarity embodied rather than drifting into passive comfort.",
    },
    breath: {
      b: "Let an even breath widen your ribs, opening calm routine into warm readiness for what matters today.",
      p: "Soft, steady breathing helps distinguish relaxed presence from stiff, polite self-control.",
    },
    finish: {
      b: "Don’t rush to smooth over mild tension just to keep the surface tidy. Let an honest feeling complete cleanly.",
      p: "Allowing minor discomfort to exist without rushing to neutralize it keeps composure authentic.",
    },
    name: {
      b: "‘Fine’ or ‘calm’ can hide quiet caution or postponed grief. Check if a more exact word sits just below neutral.",
      p: "Fine-grained naming checks whether ‘okay’ is genuine contentment or polite avoidance of mild tension.",
    },
    armor: {
      b: "In Humanity, armor looks like reasonable politeness. Notice if composure is protecting you from caring too visibly.",
      p: "Even calm reasonableness can act as mild armor against vulnerability or difficult conversations.",
    },
    verdict: {
      b: "Catch the quiet rule: ‘Don’t rock the boat while things are peaceful.’ Separate wise timing from comfort-guarding.",
      p: "Check whether staying silent is thoughtful patience or an old rule against disturbing smooth surfaces.",
    },
    need: {
      b: "Ask what your steadiness wants to serve today—stability, fairness, or stepping up toward deeper growth.",
      p: "Once safety and stability are met, higher needs for Integrity, Clarity, and Contribution come into view.",
    },
    brace: {
      b: "Sometimes Humanity holds calm tightly so stormier worlds won’t leak in. Relax your grip and trust your footing.",
      p: "Notice if you are subtly guarding routine out of fear that strong emotion will disrupt balance.",
    },
    dignity: {
      b: "Humanity naturally honors Fairness and Benefit of the Doubt. Notice where your calm strength can uphold someone else’s dignity.",
      p: "Steadiness gives you bandwidth to practice Fairness and Independence intentionally.",
    },
    defusion: {
      b: "Unhook from ‘I’ll wait until I feel even more ready.’ Clarity is already sufficient for the next honest step.",
      p: "Defuse from polite procrastination stories that masquerade as prudence.",
    },
    self: {
      b: "Humanity is the hinge of the Ten Worlds—remember you are not fixed as ‘the mild, reasonable one’ when boldness is called for.",
      p: "Hold the ‘calm, sensible one’ identity lightly so it doesn’t box you out of courageous action.",
    },
    acceptance: {
      b: "Real peace can hold a little healthy tension without shattering. Welcome small discomfort for the sake of truth.",
      p: "Willingness here means letting smooth routine get slightly messy for something worthwhile.",
    },
    presence: {
      b: "Sense clearly whether this moment asks for quiet rest or stepping up toward Learning and Bodhisattva.",
      p: "Present awareness lets you tell restorative rest apart from comfortable coasting.",
    },
    values: {
      b: "Humanity is the soil, not the summit. Aim your steady footing toward a chosen value rather than mere maintenance.",
      p: "Use clear-headed steadiness to select a meaningful direction rather than defaulting to habit.",
    },
    action: {
      b: "While your heart is calm, schedule that postponed conversation or dedicate fifteen focused minutes to study or encouragement.",
      p: "Invest today’s steady bandwidth in one honest check-in or meaningful step you avoid when stressed.",
    },
  },
  heaven: {
    head: {
      b: "Heaven lifts energy fast into buzz and chatter. Drop into your chest and feet so you actually inhabit the good moment.",
      p: "Elation races ahead into planning or performing; grounding in physical warmth lets you savor the present.",
    },
    window: {
      b: "Even pleasant highs can tip above the window into frantic excitement or crash-anxiety. Let joy rest cleanly inside balance.",
      p: "High arousal—even positive—can feel breathless; settling into your window keeps delight grounded.",
    },
    doses: {
      b: "You don’t have to squeeze the entire peak at once. Taste one ordinary spoonful of gratitude and let it breathe.",
      p: "Savoring steadily without trying to maximize or document every second prevents emotional whiplash.",
    },
    rhythm: {
      b: "When good news sets your mind spinning at double speed, slow grounding rhythm helps the body absorb it.",
      p: "Gentle pacing prevents euphoric overdrive from burning out your nervous system.",
    },
    breath: {
      b: "A slow exhale lets bright delight settle all the way into your belly instead of floating anxiously in your head.",
      p: "Long exhales turn buzzy excitement into calm, embodied satisfaction.",
    },
    finish: {
      b: "Joy naturally crests and softens like good weather. Let a bright wave finish cleanly without clutching its tail.",
      p: "Allowing a peak feeling to rise and naturally fade prevents clinging and the post-high dip.",
    },
    name: {
      b: "Under elation there is sometimes a tiny tremor of ‘what if this ends?’ Name both the gratitude and any quiet worry.",
      p: "Naming pride, relief, and subtle fear of letdown together keeps joy honest and resilient.",
    },
    armor: {
      b: "Sometimes flashing a big win covers a subtle fear of becoming ordinary again once the applause stops.",
      p: "Check whether chasing or displaying a peak mood is guarding against feeling ordinary or unseen.",
    },
    verdict: {
      b: "Catch the whisper ‘I’m only okay while things feel this high.’ Joy is welcome weather, not the basis of your worth.",
      p: "Separate enjoying a genuine win from the fragile verdict that life only works when you’re riding a high.",
    },
    need: {
      b: "Heaven points to needs for celebration, shared joy, and trust. Share the warmth rather than hoarding it.",
      p: "Notice the need for Celebration and Connection underneath elation so joy multiplies outward.",
    },
    brace: {
      b: "This pivot was made for Heaven: stop checking when the good feeling will vanish and let it land in open palms.",
      p: "Foreboding joy makes us brace at the peak; practicing open-handed savoring lets positive states actually land.",
    },
    dignity: {
      b: "Remember that your dignity stays identical on sunny days and grey ones—and thank those who shared the road.",
      p: "Anchor Recognition and Inclusion in mutual appreciation rather than temporary status.",
    },
    defusion: {
      b: "Smile at thoughts trying to freeze the moment (‘Don’t let anything spoil this’). Circumstances move; your foundation doesn’t.",
      p: "Unhook from the urge to lock in or optimize a mood before it naturally shifts.",
    },
    self: {
      b: "You are deeper than any lucky streak. Hold ‘I’m on top’ lightly so ordinary Tuesday still belongs to you.",
      p: "Avoid fusing identity with peak performance or mood highs.",
    },
    acceptance: {
      b: "Acceptance includes letting good weather be impermanent without panic, trusting Buddhahood remains steady underneath.",
      p: "Accepting that highs naturally cool down removes hidden anxiety during good moments.",
    },
    presence: {
      b: "Put down the camera or performance and actually taste the room, the meal, or the conversation right here.",
      p: "Presence turns abstract pride into direct sensory appreciation.",
    },
    values: {
      b: "Channel Heaven’s brightness into gratitude and encouragement for someone else, rather than staying inside private delight.",
      p: "Link celebratory energy to generosity and appreciation so it deepens lasting relationships.",
    },
    action: {
      b: "Send one sincere thank-you today and stay anchored in your daily practice when the excitement naturally settles.",
      p: "Express specific gratitude to someone who helped, then return cleanly to ordinary steady habits.",
    },
  },
  learning: {
    head: {
      b: "Learning pools energy behind the eyes while hands stay still. Drop into your hands and feet so study connects to life.",
      p: "Analytical absorption pulls attention into the head and stalls action; feeling your hands brings insight into the body.",
    },
    window: {
      b: "Endless note-taking can keep you safely inside a cool intellectual bubble. Step into mild real-world uncertainty.",
      p: "Notice when studying feels safer than the slight vulnerability of practicing a new skill live.",
    },
    doses: {
      b: "You don’t need to master the whole library before testing one page. Try one small piece in real life.",
      p: "Breaking insight into small, testable doses bridges theory and lived competence.",
    },
    rhythm: {
      b: "When ideas race faster than you can apply them, slow physical pacing settles over-analysis.",
      p: "Steady physical rhythm interrupts mental looping and perfectionistic preparation.",
    },
    breath: {
      b: "Pause reading, take one slow exhale, and ask who this insight is meant to encourage or help today.",
      p: "A slow exhale marks the shift from passive consumption to deliberate application.",
    },
    finish: {
      b: "Close the tab on one idea before opening three more. Let one piece of understanding finish in action.",
      p: "Completing the learn-test-reflect loop prevents endless information hoarding.",
    },
    name: {
      b: "Curiosity and clarity are bright—yet check if mild inadequacy or quiet disdain for ‘people who don’t get it’ is riding along.",
      p: "Check whether enthusiasm for concepts sits beside subtle anxiety about looking clumsy or superior detachment.",
    },
    armor: {
      b: "In nijō (Two Vehicles), expertise can become armor (*ri* without *ji*) so you never risk looking like a beginner.",
      p: "Collecting frameworks can double as armor against the embarrassment of trial-and-error learning.",
    },
    verdict: {
      b: "Catch the rule ‘Once I understand everything, then I’ll act.’ Wisdom grows through practice, not before it.",
      p: "Separate real preparation from the perfectionist verdict that you must be airtight before starting.",
    },
    need: {
      b: "Study points to needs for clarity, meaning, and contribution. Let understanding serve real connection.",
      p: "Honor your need for Clarity while pairing it with Contribution and real-world feedback.",
    },
    brace: {
      b: "Notice if you brace against messy beginners’ mistakes. Give yourself permission to practice imperfectly.",
      p: "Relax the brace against looking unpolished so deliberate practice can actually begin.",
    },
    dignity: {
      b: "Drop silent grading of others’ sophistication. Equal Understanding and Acknowledgment honor everyone’s lived wisdom.",
      p: "Remember dignity isn’t ranked by vocabulary—listen to others with genuine respect.",
    },
    defusion: {
      b: "Spot the mind’s stall tactic: ‘Just one more chapter first.’ Thank the thought and close the book.",
      p: "Defuse from ‘I’m not ready yet’ thoughts that endlessly postpone real behavior.",
    },
    self: {
      b: "Hold ‘the knowledgeable one’ lightly so you can keep a humble seeking spirit and learn from anyone.",
      p: "Unhooking from the expert identity frees you to ask naive, high-leverage questions.",
    },
    acceptance: {
      b: "Be willing to feel clumsy for ten minutes today rather than staying an undefeated scholar in your chair.",
      p: "Accept the awkwardness of early practice instead of hiding behind polished theory.",
    },
    presence: {
      b: "Look up from notes into the actual person or task right in front of you—this is where study comes alive.",
      p: "Shift attention from abstract models to the concrete human moment in front of you.",
    },
    values: {
      b: "Remember *ri to ji*: study exists to deepen courage, compassion, and real encouragement in daily life.",
      p: "Reconnect learning to who it helps and what kind of life you are building.",
    },
    action: {
      b: "Take one insight from today and test it in a 5-minute conversation or plain act of kindness before tonight.",
      p: "Run one concrete 5-minute experiment today using plain words instead of jargon.",
    },
  },
  realization: {
    head: {
      b: "Realization feels clear and lifted above the noise. Feel your feet on ordinary earth so wisdom stays rooted in flesh and blood.",
      p: "Private insight often feels cool and disembodied; grounding in physical sensation keeps clarity warm and connected.",
    },
    window: {
      b: "Solitude feels clean, while noisy rooms can feel draining. Stay grounded in your body so you can re-enter connection cleanly.",
      p: "Notice if ordinary social friction pushes you to withdraw into cool detachment.",
    },
    doses: {
      b: "You don’t need to broadcast everything you see. Share one simple, warm drop with one ordinary person.",
      p: "Translating complex clarity into one small everyday gesture keeps insight relational.",
    },
    rhythm: {
      b: "Gentle physical movement bridges solitary stillness back into warm everyday pace.",
      p: "Simple physical pacing eases the transition from deep private reflection back into social engagement.",
    },
    breath: {
      b: "Breathe out softly toward the room around you, letting private clarity soften into approachable warmth.",
      p: "A relaxed exhale softens solitary focus into open, curious presence with others.",
    },
    finish: {
      b: "An insight isn’t finished when it clicks in solitude—it matures when carried into ordinary life.",
      p: "Letting reflection naturally open back outward prevents wisdom from stalling in private loops.",
    },
    name: {
      b: "Awe and stillness can sit quietly beside subtle loneliness or aloofness. Name both with plain honesty.",
      p: "Notice if deep personal clarity also carries quiet isolation or impatience with small talk.",
    },
    armor: {
      b: "Sometimes ‘nobody else would get this’ protects a tender wish to be truly seen without risking disappointment.",
      p: "Detached self-sufficiency can shield a hidden ache for deeper understanding and belonging.",
    },
    verdict: {
      b: "Separate genuine discernment from the quiet verdict ‘Ordinary people are asleep.’ The Lotus Sutra honors everyone’s wisdom.",
      p: "Check whether clear pattern-sight is hardening into a dismissive story about ordinary rooms.",
    },
    need: {
      b: "Alongside autonomy and meaning, honor your very human need for shared connection and integration.",
      p: "Balance your need for Integration and Autonomy with ordinary Connection.",
    },
    brace: {
      b: "Don’t treat your sensitivity or insight like fragile glass that noise will shatter. Trust its resilience in daily life.",
      p: "Soften the urge to shield private clarity from messy, uncurated conversations.",
    },
    dignity: {
      b: "Practice Inclusion and Benefit of the Doubt for people whose insights look completely different from yours.",
      p: "Hold Understanding alongside Inclusion so depth never turns into distance.",
    },
    defusion: {
      b: "Catch thoughts like ‘Explaining is pointless’ or ‘Solitude is cleaner.’ Notice them as habits of the Two Vehicles.",
      p: "Defuse from cynical withdrawal thoughts that write off ordinary connection in advance.",
    },
    self: {
      b: "Hold ‘the quiet observer apart from the crowd’ lightly—you belong right inside the dusty everyday world.",
      p: "Step out of the solitary observer identity and let yourself be an ordinary participant too.",
    },
    acceptance: {
      b: "Be willing for conversations to be clumsy or incomplete without retreating to an ivory tower.",
      p: "Accept imperfect, noisy human interaction without shutting down.",
    },
    presence: {
      b: "Notice the warmth in someone’s voice or hands—ordinary details hold just as much truth as grand patterns.",
      p: "Bring fresh attention to ordinary people right in front of you rather than retreating inward.",
    },
    values: {
      b: "Let private realization ripen into Bodhisattva care—asking how your clarity can serve shared happiness.",
      p: "Bridge personal insight toward shared humanity and practical usefulness.",
    },
    action: {
      b: "Chant to see Buddhahood in someone ordinary today, and offer one simple, jargon-free kindness.",
      p: "Translate one insight into plain language for a friend—or simply listen fully without analyzing.",
    },
  },
  bodhisattva: {
    head: {
      b: "Over-stretched care pulls your shoulders up and leans you out of your own chair. Sit back and feel your own spine.",
      p: "Caregiver strain shows up as forward-leaning tension; returning to your own body keeps empathy sustainable.",
    },
    window: {
      b: "Even noble devotion can push you outside your window into depletion. Rest before compassion curdles into resentment.",
      p: "Monitoring your window keeps helping energetic and clean rather than sliding into burnout.",
    },
    doses: {
      b: "You don’t have to carry someone else’s whole sky. Offer right-sized encouragement and rest in your own ground.",
      p: "Titrating support—giving cleanly while returning to your own center—prevents emotional exhaustion.",
    },
    rhythm: {
      b: "When caring turns frantic (‘I have to fix everything now’), slow pacing restores steady, unhurried presence.",
      p: "Slowing your rhythm restores calm co-regulation instead of anxious rescuing.",
    },
    breath: {
      b: "Breathe out and return your weight to your own seat—you can hold someone warmly without leaving yourself.",
      p: "Long exhales signal that it isn’t an emergency you must solve single-handedly.",
    },
    finish: {
      b: "Let your care complete cleanly when you’ve done your part, trusting the other person’s own strength afterward.",
      p: "Letting a helpful conversation end cleanly without compulsively over-managing protects both people.",
    },
    name: {
      b: "Bodhisattva warmth can quietly mix with exhaustion or hidden resentment when unthanked. Name both cleanly.",
      p: "Distinguishing pure care from overwhelm or resentment keeps compassion honest.",
    },
    armor: {
      b: "Over-functioning can sometimes mask a fear of not being needed, or discomfort watching someone struggle.",
      p: "Check whether rescuing others protects you from feeling helpless beside someone’s pain.",
    },
    verdict: {
      b: "Separate genuine care from the silent burden ‘It’s all on me.’ Two Bodhisattvas stand side by side, not one carrying another.",
      p: "Separate voluntary care from the false obligation that you are responsible for another adult’s mood.",
    },
    need: {
      b: "The helper has needs too—for rest, reciprocity, and encouragement. Honoring yours keeps the spring full.",
      p: "Naming your own needs for Boundaries, Rest, and Reciprocity protects long-term compassion.",
    },
    brace: {
      b: "Allow yourself to receive encouragement or help today without bracing or insisting you’re always the strong one.",
      p: "Notice discomfort when others care for you, and practice letting support land.",
    },
    dignity: {
      b: "True compassion honors both your own Independence and the other person’s capability—helping beside, never above.",
      p: "Pairing Inclusion with Independence respects both your limits and the other person’s agency.",
    },
    defusion: {
      b: "Unhook from ‘If I say no or rest, I’m selfish.’ Caring for your life is how you remain a lifeline.",
      p: "Defuse from martyr guilt thoughts so boundaries stay warm and clear.",
    },
    self: {
      b: "Step out of ‘the rescuer’ or ‘the one who always carries everything’—meet people eye to eye as fellow humans.",
      p: "Loosen the over-responsible helper identity to allow genuine mutual relationship.",
    },
    acceptance: {
      b: "Be willing to witness someone’s struggle warmly without stealing their learning curve to relieve your own discomfort.",
      p: "Tolerate watching someone work through difficulty without rushing in to take over.",
    },
    presence: {
      b: "Listen cleanly to what the person is actually asking right now, rather than projecting what they need fixed.",
      p: "Present listening reveals whether someone wants empathy or brainstorming.",
    },
    values: {
      b: "Remember *cherry, plum, peach, and damson*: honor your own unique blossom alongside everyone else’s.",
      p: "Align care with mutual dignity and sustainability, not self-erasure.",
    },
    action: {
      b: "Ask ‘How can I best walk beside you?’ and protect fifteen unapologetic minutes of rest or chanting for yourself today.",
      p: "Ask before advising, and protect one concrete recovery boundary today.",
    },
  },
  buddhahood: {
    head: {
      b: "Buddhahood isn’t floating above the body—feel the quiet warmth in your chest, open hands, and solid floor right here.",
      p: "Wholeheartedness feels remarkably grounded: relaxed jaw, steady breath, and unforced physical presence.",
    },
    window: {
      b: "This is the spacious window that can hold all nine other worlds without collapsing into them.",
      p: "Wide nervous-system flexibility lets you meet both joy and friction without bracing.",
    },
    doses: {
      b: "Even when old weather touches you, you meet it in clean presence—nothing has to be exaggerated or hidden.",
      p: "Wholehearted presence lets life’s highs and lows move through cleanly without overwhelm.",
    },
    rhythm: {
      b: "Move at an unhurried human pace today—faith equals daily life (*shinjin soku seikatsu*).",
      p: "Unhurried, natural pacing keeps clarity woven into ordinary errands and conversations.",
    },
    breath: {
      b: "Rest in an easy, unforced exhale—nothing needs to be added or perfected in this breath.",
      p: "An easy breath anchors this quiet steadiness in embodied memory.",
    },
    finish: {
      b: "Allow ordinary moments—making tea, answering a message, resting—to be complete just as they are.",
      p: "Letting moments finish without chasing extra drama deepens quiet satisfaction.",
    },
    name: {
      b: "Notice the quiet shades of wholeness—gratitude, tenderness, steadiness—without demanding fireworks.",
      p: "Recognizing subtle contentment and quiet courage trains attention to spot resilience in ordinary days.",
    },
    armor: {
      b: "Notice how effortless it feels when no shield is needed—even vulnerability sits cleanly in the open.",
      p: "With defenses down, vulnerability and strength stand side by side without conflict.",
    },
    verdict: {
      b: "Buddhahood needs no halo. Drop any thought that says ‘this quiet moment is too ordinary to count.’",
      p: "Drop any expectation that maturity must look dramatic or immune to tomorrow’s stress.",
    },
    need: {
      b: "Meaning, integrity, and contribution feel naturally aligned—let them express themselves simply.",
      p: "When core needs are settled, attention naturally turns toward meaning and shared well-being.",
    },
    brace: {
      b: "Let this quiet wholeness land fully, knowing that even if storms return tomorrow, this ground never leaves.",
      p: "Absorb steady moments cleanly without bracing for tomorrow’s ordinary friction.",
    },
    dignity: {
      b: "See the same indestructible dignity in yourself and every person you cross paths with today.",
      p: "Hold Acceptance of Identity and Inclusion effortlessly for both yourself and others.",
    },
    defusion: {
      b: "If a thought whispers ‘Don’t lose this state,’ smile lightly—trying to trap Buddhahood turns it into Heaven-clinging.",
      p: "Defuse from ‘I have to keep feeling this serene forever’; flexibility includes tomorrow’s messy weather.",
    },
    self: {
      b: "No mask to defend, no pedestal to climb—just the open life meeting what is right in front of you.",
      p: "Self-as-context feels natural here: no rigid image to protect or prove.",
    },
    acceptance: {
      b: "Through *jikkai gogu*, welcome the whole human weather—knowing wisdom shines right inside ordinary challenges.",
      p: "Openness here welcomes the full spectrum of experience without needing to edit it.",
    },
    presence: {
      b: "Wholehearted presence illuminates ordinary chores, listening, and work from the inside out.",
      p: "Wide, relaxed attention makes ordinary interactions feel surprisingly vivid and clear.",
    },
    values: {
      b: "Values aren’t rules imposed from outside—they flow naturally as courage, wisdom, and compassion in action.",
      p: "Values feel less like a checklist and more like your natural stride.",
    },
    action: {
      b: "Carry this quiet warmth into one small ordinary duty or one sincere message of encouragement today.",
      p: "Anchor this steadiness in one grounded, practical step or quiet kindness today.",
    },
  },
};
