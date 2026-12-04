import type { WorldProcessGuide } from "../exhibits/types";
import { WORLD_KEY_PIVOTS, WORLD_PIVOT_NOTES } from "./worldPivotNotes";
import { WORLD_GROW_NOTES } from "./worldGrowNotes";

const BASE_WORLD_PROCESS_GUIDES: Record<string, WorldProcessGuide> = {
  hell: {
    id: "hell",
    name: { b: "Hell", p: "Despair" },
    feel: {
      surfaceClusters: ["Fear", "Sadness", "Anger"],
      hiddenClusters: ["Sadness", "Fear"],
      starterWords: ["Helpless", "Panicked", "Despair", "Empty", "Shameful", "Enraged"],
      whatPrompt: {
        b: "What happened right before the walls felt bolted shut?",
        p: "What happened right before the situation felt impossible to change?",
      },
      whatPh: "A hard message, a setback, or carrying too much alone…",
      underneathCue: {
        b: "Hell wears two faces: Hot Hell (scorching replay or fury) and Cold Hell (numb shutdown that calls itself ‘just being realistic’). Notice which climate is here without letting it write a permanent verdict.",
        p: "Under prolonged strain, the nervous system either over-revs into panic/rage or drops into flat shutdown. Separate the real obstacle in front of you from the totalizing verdict ‘nothing will ever move.’",
      },
      likelyNeeds: ["Safety", "Comfort", "Support", "Autonomy"],
      likelyDignity: ["Safety", "Acceptance of Identity", "Understanding"],
      revealInsight: {
        b: "Through the Mutual Possession of the Ten Worlds, even the tightest iron enclosure holds the indestructible witness of Buddhahood. Changing poison into medicine does not mean pretending pain is pleasant—it means refusing to surrender your next two-minute square inch of agency.",
        p: "Revised helplessness research (Maier & Seligman, 2016) shows that passivity is the default under uncontrollable load—and agency is what gets re-learned through one concrete, verifiable act inside your control, before you feel hopeful.",
      },
      worldMoves: [
        {
          label: "One 2-min physical anchor",
          text: {
            b: "Put both feet flat on the floor, chant Nam-myoho-renge-kyo for 3 minutes without demanding a giant mood shift, and drink one full glass of water.",
            p: "Put both feet flat on the floor, take a 3-minute grounded pause without demanding a mood shift, and drink one full glass of water.",
          },
        },
        {
          label: "Reach out in 4 honest words",
          text: {
            b: "Send a brief honest text to one trusted friend or SGI member: ‘Heavy day—could use a warm word, no fixing needed.’",
            p: "Send a brief honest text to one trusted friend: ‘Heavy day—could use a steady voice, no fixing needed.’",
          },
        },
        {
          label: "Separate fact from verdict",
          text: {
            b: "Write the real constraint in one plain sentence—and strip out ‘always,’ ‘never,’ and ‘ruined’ so the Ten Factors stop sealing the room.",
            p: "Write the real constraint in one plain sentence—and strip out ‘always,’ ‘never,’ and ‘ruined’ so the problem stays specific and workable.",
          },
        },
      ],
    },
    act: {
      keyPivots: ["acceptance", "defusion", "action"],
      mapSummary: {
        b: "In Hell, fighting the walls cinches them tighter. Open with **Acceptance** (stop wrestling the mood), use **Defusion** to spot courtroom verdicts (‘nothing works’), and take one **Committed Action** small enough to finish in two minutes.",
        p: "In Despair, wrestling the feeling drains the energy needed to move. Open with **Acceptance** to stop fighting the weather, **Defusion** to unhook from permanent verdicts, and one 2-minute **Committed Action**.",
      },
      situPrompt: "What corner of today feels completely blocked right now?",
      situPh: "Waking up already behind, or replaying a blow I can’t undo…",
      fusionTraps: [
        "Nothing I do will change this",
        "This is just how my life is now",
        "I have to fix everything tonight or I’m ruined",
        "Why even try when it’s already broken",
      ],
      willingHint: {
        b: "You do not have to like the pain to stop battling it. Letting heaviness sit in the room for two minutes frees your hands to light one small candle.",
        p: "Willingness is not approval—it is dropping the second struggle of hating yourself for hurting, so your hands are free for one real step.",
      },
      selfStoryTraps: [
        "I am permanently stuck",
        "I am someone things always collapse on",
        "I am broken beyond repair",
      ],
      actionMicroSteps: [
        {
          b: "Sit upright, chant Nam-myoho-renge-kyo for 3 minutes, and write one concrete 2-minute task I actually control.",
          p: "Sit upright for 3 quiet minutes, drop tomorrow’s verdict, and write one concrete 2-minute task I actually control.",
        },
        {
          b: "Send one short honest message to a trusted friend or fellow member instead of vanishing behind thick glass.",
          p: "Send one short honest message to a trusted friend instead of vanishing into silence.",
        },
        {
          b: "Wash one dish, step outside for two breaths of daylight, or drink one glass of water—action first, mood later.",
          p: "Wash one dish, step outside for two breaths of daylight, or drink one glass of water—small motion before hope.",
        },
      ],
      walkNote: {
        b: "Walking out of Hell is **ri to ji**—not waiting for hope to arrive before moving. Keep every step small enough that your nervous system can verify it right now.",
        p: "Moving through Despair does not wait for hope to arrive first. Keep each step small enough that your body can feel one real piece of traction today.",
      },
    },
    somatic: {
      recommendedWay: "arrive",
      nervousSystemNote: {
        b: "Hell tightens the chest and jaw in Hot replay or turns limbs to wet concrete in Cold shutdown. Start by **arriving** on real ground—or use slow side-to-side tapping if thoughts are racing.",
        p: "Despair either over-activates into tight panic or drops into heavy freeze. Start by **arriving** on real physical ground, or use slow bilateral tapping if your mind is spinning.",
      },
      likelyZones: ["chest", "jaw", "belly", "everywhere"],
      likelySensations: ["heavy", "tight", "hollow", "numb"],
      pendulationCue: {
        b: "Do not stare straight into the whole furnace. Touch the tight or heavy spot for two breaths, then rest in your feet on the floor or your hands resting together.",
        p: "Touch the tight or heavy sensation lightly for two breaths, then return to a steady neutral anchor like your feet on the floor or your back against the chair.",
      },
    },
  },
  hunger: {
    id: "hunger",
    name: { b: "Hunger", p: "Craving" },
    feel: {
      surfaceClusters: ["Love", "Fear", "Anger"],
      hiddenClusters: ["Sadness", "Fear"],
      starterWords: ["Longing", "Empty", "Anxious", "Insecure", "Frustrated", "Agitated"],
      whatPrompt: {
        b: "What did your hand or mind reach for before you decided—and what did you hope it would settle?",
        p: "What were you chasing, refreshing, or clutching right before the restlessness spiked?",
      },
      whatPh: "Checking messages for validation, chasing the next milestone, or fearing there isn’t enough…",
      underneathCue: {
        b: "Hunger (Gaki) has two faces: frantic chasing and tight hoarding. Through a pinhole throat, nothing you swallow feels like enough—because the real longing underneath is for belonging, rest, or meaning.",
        p: "Dopamine ‘wanting’ outruns actual ‘liking.’ Whether you’re refreshing for approval or hoarding out of scarcity, the restless reach usually masks an unmet longing for comfort, connection, or enoughness.",
      },
      likelyNeeds: ["Reassurance", "Comfort", "Connection", "Meaning"],
      likelyDignity: ["Acknowledgment", "Inclusion", "Acceptance of Identity"],
      revealInsight: {
        b: "Nichiren Buddhism never asks you to kill desire—through *bonnō soku bodai* (earthly desires are enlightenment), the exact same vitality inside wanting becomes creative fuel once you stop letting a pinhole throat steer your day.",
        p: "Hunger isn’t a moral flaw; it is misdirected vitality. When you separate the real underlying need (connection, rest, meaning) from the quick hit, the drive becomes clean creative energy.",
      },
      worldMoves: [
        {
          label: "Close the loop for 10 min",
          text: {
            b: "Put the phone/feed face-down for 10 minutes, chant briefly to widen the throat of life, and taste what is already in front of you.",
            p: "Put the phone or inbox face-down for 10 minutes, breathe slowly, and let your attention rest on one real thing already here.",
          },
        },
        {
          label: "Ask for what you actually want",
          text: {
            b: "Instead of hinting for reassurance, reach out warmly and share one real thing—or offer encouragement to someone else.",
            p: "Instead of fishing for a quick hit of validation, ask plainly for a real conversation—or give honest attention to someone you care about.",
          },
        },
        {
          label: "Turn craving into vow",
          text: {
            b: "Name the deeper wish inside this craving (‘I want to build something lasting’) and take one unhurried step toward it.",
            p: "Name the deeper value hidden inside the restlessness (‘I want meaningful craft / real closeness’) and take one deliberate step toward it.",
          },
        },
      ],
    },
    act: {
      keyPivots: ["presence", "acceptance", "values"],
      mapSummary: {
        b: "In Hunger, urge disguises itself as emergency. Use **Presence** to pause the reach, **Acceptance** to surf the hollow tug without obeying it, and **Values** to direct that fire toward what truly nourishes.",
        p: "In Craving, dopamine urgency feels like an emergency. Use **Presence** to catch the reach mid-air, **Acceptance** to surf the restless tug, and **Values** to aim your energy at lasting nourishment.",
      },
      situPrompt: "What are you reaching for, refreshing, or refusing to set down right now?",
      situPh: "Scrolling for reassurance, chasing approval, or feeling behind on what’s next…",
      fusionTraps: [
        "Once I get this next thing, I’ll finally settle",
        "If I don’t check right now, I’ll miss out",
        "There isn’t enough to go around",
        "I need their approval before I can relax",
      ],
      willingHint: {
        b: "Let the restless tug in your chest or stomach rise and crest like a wave for 60 seconds without immediately feeding it a distraction.",
        p: "Notice the restless itch in your chest or hands as pure physical sensation for 60 seconds without rushing to scratch it.",
      },
      selfStoryTraps: [
        "I am never enough until I prove more",
        "I am always one step behind",
        "I am someone who gets overlooked",
      ],
      actionMicroSteps: [
        {
          b: "Set a 15-minute screen-free boundary, chant 3 minutes for deep fulfillment, and savor one ordinary meal or task slowly.",
          p: "Take a 15-minute screen-free break, sit with a glass of tea or water, and taste one ordinary moment without multitasking.",
        },
        {
          b: "Text one friend to ask how their day is actually going—shifting from wanting to be filled to genuine care.",
          p: "Reach out to one friend with genuine curiosity about their day instead of seeking validation.",
        },
        {
          b: "Write down one meaningful project you’ve been postponing while chasing quick hits, and work on it for 5 quiet minutes.",
          p: "Spend 5 unhurried minutes on one meaningful goal instead of chasing quick dopamine loops.",
        },
      ],
      walkNote: {
        b: "Walking out of Hunger widens the throat: you don’t crush desire, you feed the real need (*bonnō soku bodai*) with one chosen act.",
        p: "Walking through Craving doesn’t mean suppressing desire—it means letting the urgent tug pass so you can feed what actually satisfies.",
      },
    },
    somatic: {
      recommendedWay: "sense",
      nervousSystemNote: {
        b: "Hunger feels like a hollow pull behind the ribs, forward-leaning shoulders, and buzzing hands. **Tracking the sensation** in the body breaks the automatic reach.",
        p: "Craving feels like forward-leaning static, a hollow stomach tug, and restless hands. **Tracking the sensation** turns an automatic impulse into a wave you can watch.",
      },
      likelyZones: ["belly", "chest", "hands", "throat"],
      likelySensations: ["hollow", "buzzing", "tight", "moving"],
      pendulationCue: {
        b: "Notice the hollow pull in your chest or belly, then drop your hands open in your lap and feel the chair holding your weight.",
        p: "Notice the restless forward pull, then uncurl your fingers in your lap and feel the solid weight of your legs on the seat.",
      },
    },
  },
  animality: {
    id: "animality",
    name: { b: "Animality", p: "Survival mode" },
    feel: {
      surfaceClusters: ["Fear", "Anger", "Surprise"],
      hiddenClusters: ["Fear", "Sadness"],
      starterWords: ["Scared", "Panicked", "Nervous", "Startled", "Agitated", "Vulnerable"],
      whatPrompt: {
        b: "What threat, deadline, or social pecking order made you shrink or snap just now?",
        p: "What sudden pressure made your body choose quick self-protection over long-term clarity?",
      },
      whatPh: "Caving to please someone louder, snapping at someone safe, or taking a short-sighted shortcut…",
      underneathCue: {
        b: "Animality (Chikushō) runs on two reflexes: fearing the strong and overlooking the gentle—plus trading tomorrow’s peace for ten seconds of immediate relief.",
        p: "Survival mode narrows your time horizon to the next ten seconds: fawn toward perceived power, snap downward when stressed, or dodge discomfort right now at tomorrow’s expense.",
      },
      likelyNeeds: ["Safety", "Protection", "Stability", "Boundaries"],
      likelyDignity: ["Safety", "Independence", "Fairness"],
      revealInsight: {
        b: "Animality’s fast threat-sensing isn’t garbage to delete—steadied by wisdom and courage, that exact physical alertness becomes grounded presence that neither bows in fear nor bullies the vulnerable.",
        p: "Your threat-detection reflex evolved to keep you alive, not to run your meetings or relationships. Once your nervous system slows down by 20%, discernment returns immediately.",
      },
      worldMoves: [
        {
          label: "Buy 60 seconds before reacting",
          text: {
            b: "Refuse to send the defensive reply or knee-jerk ‘yes’ right now—step back for 60 seconds, chant briefly, and look at tomorrow morning.",
            p: "Delay the knee-jerk ‘yes’ or sharp snap by 60 seconds—walk to get water and check how this choice looks tomorrow morning.",
          },
        },
        {
          label: "Check the pecking order",
          text: {
            b: "Notice if I’m shrinking before someone loud or being impatient with someone gentle—restore equal dignity on both sides.",
            p: "Check whether I’m fawning toward power or offloading stress onto someone safe—and reset to level ground.",
          },
        },
        {
          label: "Drop the shortcut",
          text: {
            b: "Choose the one small honest step today instead of kicking the awkwardness down the road.",
            p: "Handle the small uncomfortable truth cleanly right now instead of buying ten seconds of relief.",
          },
        },
      ],
    },
    act: {
      keyPivots: ["presence", "defusion", "action"],
      mapSummary: {
        b: "In Animality, speed hijacks choice. Use **Presence** to drop out of tunnel vision into the room, **Defusion** to spot fear-driven shortcuts, and **Committed Action** to choose integrity over reflex.",
        p: "In Survival Mode, short-term urgency hijacks choice. Use **Presence** to widen your field of vision, **Defusion** to catch reflex excuses, and **Committed Action** to honor tomorrow’s self.",
      },
      situPrompt: "Where did reflex just take the wheel before your values got a vote?",
      situPh: "Said yes to dodge awkwardness, snapped under pressure, or hid from a hard call…",
      fusionTraps: [
        "I’ll just deal with the fallout later",
        "Don’t rock the boat—just appease them",
        "If I don’t strike first, I’ll get steamrolled",
        "I have no choice right now",
      ],
      willingHint: {
        b: "Allow ten seconds of awkwardness or adrenaline in your body without buying immediate comfort with a dishonest ‘yes’ or sharp snap.",
        p: "Tolerate ten seconds of social awkwardness or heartbeat speed without trading away your real boundary.",
      },
      selfStoryTraps: [
        "I’m powerless against stronger people",
        "I have to stay on guard or get hurt",
        "I always cave under pressure",
      ],
      actionMicroSteps: [
        {
          b: "Pause before replying to a high-pressure request: ‘Let me check and get back to you this afternoon’—then consult your values.",
          p: "Reply ‘Let me check and circle back this afternoon’ instead of giving an automatic fear-driven yes.",
        },
        {
          b: "Repair one moment of impatience toward someone close to you with a plain, warm sentence today.",
          p: "Own one snappy moment with someone safe today in one clean sentence—no excuses.",
        },
        {
          b: "Plant both feet flat, look at three neutral objects in the room, and take the one honest action you were dodging.",
          p: "Orient to three steady objects in the room, slow your exhale, and handle the small task you were avoiding.",
        },
      ],
      walkNote: {
        b: "Walking out of Animality restores human time-horizon: you slow down enough for courage to replace reflex.",
        p: "Walking through Survival Mode widens your time horizon from the next ten seconds back to the person you want to be tomorrow.",
      },
    },
    somatic: {
      recommendedWay: "tap",
      nervousSystemNote: {
        b: "Animality charges the limbs for fight, flight, or instant appeasement. **Slow bilateral tapping** or looking around the room tells the survival brain the danger isn’t a predator.",
        p: "Survival Mode floods the limbs with fight/flight/fawn energy. **Slow left-right tapping** settles the startle alarm so clear thinking can come back online.",
      },
      likelyZones: ["belly", "legs", "hands", "jaw"],
      likelySensations: ["shaky", "tight", "buzzing", "sharp"],
      pendulationCue: {
        b: "Press your heels firmly into the floor and let your eyes scan the far corners of the room slowly—you have room to choose.",
        p: "Press your heels into the floor and slowly let your gaze rest on the widest corner of the room.",
      },
    },
  },
  anger: {
    id: "anger",
    name: { b: "Anger", p: "Rivalry" },
    feel: {
      surfaceClusters: ["Anger", "Disgust"],
      hiddenClusters: ["Fear", "Sadness"],
      starterWords: ["Irritated", "Resentful", "Hostile", "Agitated", "Vulnerable", "Inadequate"],
      whatPrompt: {
        b: "What moment put you on the scoreboard—or felt quietly unfair?",
        p: "What interaction triggered comparison, defensiveness, or the urge to come out on top?",
      },
      whatPh: "A dismissal in a meeting, an unacknowledged effort, or being talked down to…",
      underneathCue: {
        b: "Asura (Anger) always holds a hidden second emotion underneath the sword: the fear of being small, unseen, or outranked. Even ‘cool detachment’ is often Shura keeping score silently.",
        p: "Competitive anger and cool superiority usually guard a softer layer underneath—fear of looking inadequate, or hurt over not being respected on equal terms.",
      },
      likelyNeeds: ["Fairness", "Respect", "To be heard", "Boundaries"],
      likelyDignity: ["Recognition", "Fairness", "Accountability"],
      revealInsight: {
        b: "Shura’s trap is mistaking rank for dignity: bowing outward while burning inside, or raising your pedestal so your rival’s shadow grows too. When turned toward Bodhisattva, the very same spine and clarity protect fairness without needing anyone beneath you.",
        p: "Comparison anger tries to protect dignity by winning a hierarchy—yet the scoreboard keeps both people trapped. Real self-respect names the boundary or standard cleanly while standing on level ground.",
      },
      worldMoves: [
        {
          label: "Step off the scoreboard",
          text: {
            b: "Before replying, pause 2 minutes and chant for both my clarity and the other person’s happiness—refusing to play ‘above or below.’",
            p: "Before replying, pause 2 minutes and drop the urge to score a point—focus strictly on what keeps both people on level ground.",
          },
        },
        {
          label: "Name the clean standard",
          text: {
            b: "Speak one calm, direct sentence about the real issue or boundary without sarcasm, passive agreement, or a victory speech.",
            p: "State the actual standard or boundary in one plain sentence—without sarcasm, passive-aggressive silence, or trying to prove superiority.",
          },
        },
        {
          label: "Check the softer underneath",
          text: {
            b: "Admit privately what actually stung (unseen effort, fear of looking small) so the hurt doesn’t disguise itself as righteousness.",
            p: "Acknowledge privately what felt vulnerable or overlooked underneath the heat so it stops driving a courtroom argument.",
          },
        },
      ],
    },
    act: {
      keyPivots: ["defusion", "self", "values"],
      mapSummary: {
        b: "In Anger (Shura), the mind whispers that losing rank means losing worth. Use **Defusion** to step back from the courtroom argument, **Self-as-Context** to see the warrior role without becoming it, and **Values** to act from courage rather than comparison.",
        p: "In Rivalry, the mind insists that coming out ahead proves your worth. Use **Defusion** to unhook from winning-the-argument thoughts, **Self-as-Context** to notice the scorekeeper, and **Values** to choose steady spine over rank.",
      },
      situPrompt: "Where did the urge to win, prove, or silently look down flare up?",
      situPh: "Someone took credit, interrupted me, or made me feel one step below…",
      fusionTraps: [
        "If I don’t push back, I’ll look weak",
        "They don’t get it—I’m clearly right",
        "Smile politely now and win later",
        "I have to put them in their place",
      ],
      willingHint: {
        b: "Let the sting of feeling overlooked or small be present for thirty seconds without turning it into a sword or cool superiority.",
        p: "Allow the brief sting of wounded pride to sit in your chest without immediately reaching for a sharp comeback or icy withdrawal.",
      },
      selfStoryTraps: [
        "I am always the one who has to carry the real standard",
        "I am someone people only respect if I dominate",
        "I am above this petty room",
      ],
      actionMicroSteps: [
        {
          b: "Send one plain, respectful sentence naming what needs to change—and chant briefly afterward so my heart doesn’t keep rehearsing the fight.",
          p: "Send one plain, respectful sentence naming what needs to change—then close the thread instead of rehearsing the debate.",
        },
        {
          b: "Genuinely credit one colleague or friend’s strength today, stepping clean off the zero-sum scale.",
          p: "Genuinely acknowledge one person’s contribution today without comparing it against your own.",
        },
        {
          b: "Wait 20 minutes before answering a hot message; ask ‘What builds trust here?’ rather than ‘How do I win?’",
          p: "Wait 20 minutes before answering a sharp message; ask ‘What outcome do I care about?’ rather than ‘How do I win?’",
        },
      ],
      walkNote: {
        b: "Walking through Anger keeps your **backbone** while dropping the **pedestal**. Notice how Bodhisattva courage feels different in your jaw and shoulders than Shura pride.",
        p: "Walking through Rivalry keeps your **clear boundary** while dropping the **scoreboard**. Notice the difference in your chest between steady spine and defensive heat.",
      },
    },
    somatic: {
      recommendedWay: "breath",
      nervousSystemNote: {
        b: "Anger pulls energy upward into a raised chin, tight throat, and hot hands—or freezes into a stiff, polite mask. **Longer exhales** bring the center of gravity back down out of your head.",
        p: "Rivalry drives tension upward into a locked jaw, throat heat, and bracing shoulders—or stiff polite detachment. **Longer exhales** signal safety so you can respond without attacking.",
      },
      likelyZones: ["jaw", "throat", "chest", "hands"],
      likelySensations: ["hot", "tight", "sharp", "buzzing"],
      pendulationCue: {
        b: "Unclench your hands and drop your shoulders an inch on the exhale; feel the weight of your heels before choosing a single word.",
        p: "Soften your jaw and drop your shoulders on a slow exhale; feel your heels on the floor before deciding what to say.",
      },
    },
  },
  humanity: {
    id: "humanity",
    name: { b: "Humanity", p: "Steadiness" },
    feel: {
      surfaceClusters: ["Joy", "Surprise", "Fear"],
      hiddenClusters: ["Fear", "Sadness"],
      starterWords: ["Content", "Peaceful", "Satisfied", "Hopeful", "Worried", "Confused"],
      whatPrompt: {
        b: "Where are you standing on calm ground—and is any quiet caution guarding that peace?",
        p: "Where do you feel steady right now—and what bold step might you be keeping at arm’s length to keep things comfortable?",
      },
      whatPh: "A calm morning before a hard conversation, or settling for safe routine…",
      underneathCue: {
        b: "Humanity (Nin) is the vital hinge of the Six Paths—where reason and fairness awaken. Its subtle shadow is guarding your hard-won calm by avoiding risk, deep grief, or wholehearted commitment.",
        p: "Steadiness gives you space between trigger and action—yet comfort can quietly turn into avoidance if every bold move feels like a threat to your composure.",
      },
      likelyNeeds: ["Stability", "Clarity", "Fairness", "Integrity"],
      likelyDignity: ["Fairness", "Benefit of the Doubt", "Independence"],
      revealInsight: {
        b: "Humanity is the soil, not the summit: from calm self-control, you can step intentionally into Learning, Realization, or Bodhisattva rather than drifting back down when weather shifts.",
        p: "Calm composure is a launchpad, not a museum. Using this steadiness to take one honest, courageous step keeps balance alive instead of stagnant.",
      },
      worldMoves: [
        {
          label: "Invest your calm in one real step",
          text: {
            b: "Use today’s steady mind to tackle one honest conversation or meaningful determination you usually postpone when stormy.",
            p: "Use today’s steady footing to have one honest conversation or take one meaningful step while your mind is clear.",
          },
        },
        {
          label: "Offer steady warmth outward",
          text: {
            b: "Notice someone around you who is in stormier weather today and offer calm, unhurried presence without rushing to fix them.",
            p: "Check in on someone having a harder week and offer calm, unhurried listening.",
          },
        },
        {
          label: "Check for comfort-guarding",
          text: {
            b: "Ask gently: ‘Am I peaceful right now—or quietly avoiding something that matters?’",
            p: "Ask gently: ‘Is this genuine steadiness—or polite avoidance of a necessary tension?’",
          },
        },
      ],
    },
    act: {
      keyPivots: ["values", "action", "presence"],
      mapSummary: {
        b: "In Humanity, clarity is already available. Use **Presence** to notice whether calm is open or guarded, **Values** to aim beyond maintenance, and **Committed Action** to step upward while the ground is firm.",
        p: "In Steadiness, your thinking is clear. Use **Presence** to check if comfort is hiding avoidance, **Values** to pick a meaningful direction, and **Committed Action** while your footing is strong.",
      },
      situPrompt: "What matters right now that this steady moment gives you room to face?",
      situPh: "A postponed conversation, a study habit, or an honest decision…",
      fusionTraps: [
        "Don’t stir things up while everything is calm",
        "I’ll wait until I feel even more ready",
        "Peace means avoiding strong emotions",
      ],
      willingHint: {
        b: "Real peace can hold a little healthy tension without shattering. Willingness here means risking small discomfort for something deeply meaningful.",
        p: "Healthy steadiness doesn’t break when touched by real feeling—be willing to disturb smooth surface routine for what matters.",
      },
      selfStoryTraps: [
        "I am just the calm, reasonable one",
        "I shouldn’t need to push further",
      ],
      actionMicroSteps: [
        {
          b: "Schedule or initiate one honest check-in today while your heart is steady, and chant briefly beforehand for courage and fairness.",
          p: "Initiate one honest, constructive conversation today while you feel calm and fair-minded.",
        },
        {
          b: "Dedicate 15 focused minutes today to learning, craft, or encouraging a friend rather than coasting on autopilot.",
          p: "Invest 15 focused minutes in a skill, relationship, or goal you usually defer when busy.",
        },
      ],
      walkNote: {
        b: "Humanity is the bridge toward the Four Noble Worlds: take one deliberate step so steadiness ripens into wisdom and compassion.",
        p: "Steadiness is your bridge from reaction to deliberate growth—use it to move toward what you care about.",
      },
    },
    somatic: {
      recommendedWay: "sense",
      nervousSystemNote: {
        b: "Humanity rests in an even breath and upright posture. Notice whether your chest feels genuinely open and warm, or slightly braced to keep feelings out.",
        p: "Steadiness sits in a balanced spine and even breath. Sense whether your body feels relaxed and open—or subtly guarded against intensity.",
      },
      likelyZones: ["chest", "hands", "belly"],
      likelySensations: ["still", "tight", "moving"],
      pendulationCue: {
        b: "Feel both feet evenly on the ground and let your breath widen your ribs gently as you consider your next deliberate step.",
        p: "Feel your weight balanced evenly through your hips and feet, keeping room for both calm and honest movement.",
      },
    },
  },
  heaven: {
    id: "heaven",
    name: { b: "Heaven", p: "Elation" },
    feel: {
      surfaceClusters: ["Joy", "Surprise", "Love"],
      hiddenClusters: ["Fear", "Sadness"],
      starterWords: ["Elated", "Enthusiastic", "Proud", "Grateful", "Anxious", "Nervous"],
      whatPrompt: {
        b: "What win, praise, or relief just lifted you—and is any tiny voice bracing for when it cools?",
        p: "What went wonderfully right just now—and are you able to taste it without gripping it tightly?",
      },
      whatPh: "Good news, warm praise, a great evening, or trying to freeze a good mood…",
      underneathCue: {
        b: "Heaven (Ten) is genuine delight—yet its hidden shadow is anxiety that the peak won’t last, or mistaking temporary conditions for unshakable Buddhahood.",
        p: "Elation refreshes a tired heart, yet clutching the high creates hidden bracing: taking ten photos instead of tasting the moment, or panicking the instant ordinary friction returns.",
      },
      likelyNeeds: ["Celebration", "Shared joy", "Trust", "Stability"],
      likelyDignity: ["Recognition", "Inclusion", "Safety"],
      revealInsight: {
        b: "SGI welcomes real joy—and reminds us that Heaven is conditional, while Buddhahood stays standing even when the trophy leaves the room. Savor this brightness cleanly without asking it to be permanent.",
        p: "Joy deepens when held with open hands rather than clenched fists. Savoring the good without demanding it stay forever protects you from crashing when ordinary life resumes.",
      },
      worldMoves: [
        {
          label: "Savor with open hands",
          text: {
            b: "Put down the urge to document or lock in the high—feel genuine gratitude for 60 seconds and share the warmth freely.",
            p: "Stop trying to freeze or optimize the win—savor it in your body for 60 seconds and let it come and go naturally.",
          },
        },
        {
          label: "Share the joy outward",
          text: {
            b: "Thank one person who helped make this good moment possible, turning private elation into shared appreciation.",
            p: "Send a sincere thank-you to someone who contributed to this good moment, sharing the warmth.",
          },
        },
        {
          label: "Anchor deeper than mood",
          text: {
            b: "Chant with appreciation today—not to bribe life to keep circumstances frozen, but to deepen unshakable joy.",
            p: "Name one value that remains true even when tomorrow’s weather turns ordinary again.",
          },
        },
      ],
    },
    act: {
      keyPivots: ["presence", "acceptance", "values"],
      mapSummary: {
        b: "In Heaven, the trap is **clutching** what moves. Use **Presence** to actually taste the moment, **Acceptance** to allow impermanence without panic, and **Values** to channel joy into generosity.",
        p: "In Elation, the trap is clutching the peak. Use **Presence** to taste joy fully right now, **Acceptance** to let moods fluctuate naturally, and **Values** to share the warmth.",
      },
      situPrompt: "What good moment is here—and where do you feel yourself gripping it?",
      situPh: "A win at work, praise I want to repeat, or fearing tomorrow’s letdown…",
      fusionTraps: [
        "I need to keep feeling this high to be okay",
        "If this cools down, something is wrong",
        "Don’t let anyone spoil this mood",
      ],
      willingHint: {
        b: "Be willing for joy to rise and naturally recede like good weather, trusting the ground underneath remains intact.",
        p: "Let yourself enjoy the brightness fully while staying willing for ordinary neutral weather to follow later.",
      },
      selfStoryTraps: [
        "I am only safe when things are going great",
        "I am on top—don’t look at ordinary struggles",
      ],
      actionMicroSteps: [
        {
          b: "Share one sincere note of appreciation today—and stay anchored in your daily practice when the excitement settles.",
          p: "Tell one person specifically what you appreciated about them today without over-promising.",
        },
        {
          b: "Set down your phone for 20 minutes during a good moment so you actually inhabit it.",
          p: "Put away cameras and feeds for 20 minutes to actually live inside the good moment.",
        },
      ],
      walkNote: {
        b: "Walking with Heaven means **gratitude without clinging**: let delight nourish your courage for ordinary days too.",
        p: "Walking through Elation means savoring cleanly with open palms so joy refreshes you without creating a crash.",
      },
    },
    somatic: {
      recommendedWay: "breath",
      nervousSystemNote: {
        b: "Heaven lifts the chest into light buzz and fast speech. **Slow, even exhales** let the delight settle all the way into your belly instead of floating anxiously in your head.",
        p: "Elation feels bright, fast, and buoyant in the chest. **Slow exhales** help your body actually absorb the joy rather than buzzing past it.",
      },
      likelyZones: ["chest", "hands", "head"],
      likelySensations: ["buzzing", "hot", "moving"],
      pendulationCue: {
        b: "Feel the warmth in your chest, then let your shoulders soften downward so joy rests on solid ground.",
        p: "Notice the bright buzz in your chest, then let your shoulders drop and taste one calm slow breath.",
      },
    },
  },
  learning: {
    id: "learning",
    name: { b: "Learning", p: "Learning from others" },
    feel: {
      surfaceClusters: ["Surprise", "Joy", "Disgust"],
      hiddenClusters: ["Fear", "Sadness"],
      starterWords: ["Amazed", "Optimistic", "Confused", "Inadequate", "Proud", "Judgmental"],
      whatPrompt: {
        b: "What teaching, book, or mentor sparked clarity—and are you using study to move or to stall?",
        p: "What idea just clicked—and are you turning understanding into action or hiding behind collecting more notes?",
      },
      whatPh: "Reading one more chapter instead of acting, or feeling quietly superior to those who don’t know…",
      underneathCue: {
        b: "Learning (Shōmon) is a Noble World of curiosity and discipline—yet the Two Vehicles (*nijō*) trap is collecting insight as armor (*ri* without *ji*) so you never risk looking like a beginner in real life.",
        p: "Curiosity and mastery are strengths, yet collecting frameworks can double as shelter against uncertainty—postponing real action until you feel 100% airtight.",
      },
      likelyNeeds: ["Clarity", "Meaning", "Contribution", "Support"],
      likelyDignity: ["Understanding", "Acknowledgment", "Accountability"],
      revealInsight: {
        b: "In Nichiren Buddhism, the purpose of study is practice (*ri to ji*): one small act of courage or encouragement teaches you more about the Mystic Law than ten untouched notebooks.",
        p: "Research on expertise shows real competence comes from deliberate practice and feedback, not passive reading alone. Turning one idea into a 5-minute experiment turns theory into lived skill.",
      },
      worldMoves: [
        {
          label: "Turn one insight into a 5-min test",
          text: {
            b: "Close the study tab and apply one idea from today in a real 5-minute conversation or action (*ri to ji*).",
            p: "Close the notes and test one idea from today in a real 5-minute action or conversation.",
          },
        },
        {
          label: "Drop intellectual superiority",
          text: {
            b: "Listen to someone who uses completely different words today without silently grading their understanding.",
            p: "Listen to someone with a different vocabulary today without privately scoring their sophistication.",
          },
        },
        {
          label: "Ask a beginner’s question",
          text: {
            b: "Admit one thing you don’t actually know yet to a mentor or friend, practicing genuine seeking spirit.",
            p: "Ask one plain, honest question about what you still don’t understand instead of sounding fluent.",
          },
        },
      ],
    },
    act: {
      keyPivots: ["action", "defusion", "values"],
      mapSummary: {
        b: "In Learning, insight can substitute for movement. Use **Defusion** to catch ‘I need one more book first,’ **Values** to remember *who* this study serves, and **Committed Action** to step from theory (*ri*) into actuality (*ji*).",
        p: "In Learning, preparation can stall real movement. Use **Defusion** to unhook from ‘I’m not ready yet,’ **Values** to reconnect to service, and **Committed Action** to run one real-world test.",
      },
      situPrompt: "Where is studying, analyzing, or perfecting notes quietly standing in for taking a step?",
      situPh: "Reading more about a problem instead of having the conversation…",
      fusionTraps: [
        "I just need to understand this completely before I act",
        "If I try now and look clumsy, I don’t really get it",
        "Most people don’t see this as clearly as I do",
      ],
      willingHint: {
        b: "Be willing to feel like an imperfect beginner in practice for ten minutes today rather than staying an undefeated scholar in your chair.",
        p: "Allow yourself to look slightly unfinished in real life instead of hiding inside airtight theory.",
      },
      selfStoryTraps: [
        "I am the one who needs the complete map first",
        "I am ahead of people who haven’t studied this",
      ],
      actionMicroSteps: [
        {
          b: "Pick one insight you studied today, chant 3 minutes to embody it, and put it into action with one person before tonight.",
          p: "Take one concept you just read and try it in one real conversation or task before tonight.",
        },
        {
          b: "Share one practical piece of encouragement with someone without lecturing or quoting theory.",
          p: "Help someone practically today using plain, everyday words rather than jargon.",
        },
      ],
      walkNote: {
        b: "Walking through Learning turns *nijō* outward: let study ignite Bodhisattva action rather than sealing you in a quiet pavilion.",
        p: "Walking through Learning bridges insight into behavior—real understanding proves itself in motion.",
      },
    },
    somatic: {
      recommendedWay: "sense",
      nervousSystemNote: {
        b: "Learning pools energy up in the eyes and forehead while leaving hands still. Drop down into your hands and feet so insight connects to real movement.",
        p: "Analytical focus pulls energy into the forehead and eyes while keeping the body frozen. Tracking physical sensation brings you back into action.",
      },
      likelyZones: ["head", "jaw", "hands"],
      likelySensations: ["buzzing", "tight", "still"],
      pendulationCue: {
        b: "Look up from the screen, feel the air on your hands, and pick one physical movement you can start right now.",
        p: "Look away from the page toward the doorway, feel your hands, and stand up for one concrete step.",
      },
    },
  },
  realization: {
    id: "realization",
    name: { b: "Realization", p: "Insight" },
    feel: {
      surfaceClusters: ["Surprise", "Joy", "Sadness"],
      hiddenClusters: ["Sadness", "Fear"],
      starterWords: ["Moved", "Awestruck", "Peaceful", "Content", "Lonely", "Disdainful"],
      whatPrompt: {
        b: "What personal pattern or truth just clicked—and are you tempted to tuck it away and pull back from ordinary people?",
        p: "What direct insight just landed—and do you notice an urge to retreat into private clarity rather than share it?",
      },
      whatPh: "A sharp moment of clarity followed by ‘nobody else would really get this’…",
      underneathCue: {
        b: "Realization (Engaku) awakens direct observation of impermanence and patterns—yet its *nijō* shadow is quiet pride or aloofness, pulling back from messy human connection because solitude feels cleaner.",
        p: "Direct pattern-recognition feels electric and self-sufficient—yet it can tempt you into subtle detachment, guarding your private clarity from the messiness of ordinary relationships.",
      },
      likelyNeeds: ["Integration", "Meaning", "Connection", "Autonomy"],
      likelyDignity: ["Understanding", "Inclusion", "Benefit of the Doubt"],
      revealInsight: {
        b: "In the Lotus Sutra, even the clearest solitary realization opens wider when joined with the Bodhisattva vow—discovering that ordinary, imperfect people hold wisdom your private lake cannot show you alone.",
        p: "Deep personal insights only mature when tested in ordinary human contact. Translating complex clarity into simple, warm dialogue prevents wisdom from hardening into isolation.",
      },
      worldMoves: [
        {
          label: "Translate insight into plain warmth",
          text: {
            b: "Take one personal realization and translate it into plain, caring words for one person today—without expecting them to mirror your depth.",
            p: "Share one practical piece of what you noticed in plain, everyday language with someone you trust.",
          },
        },
        {
          label: "Re-enter ordinary connection",
          text: {
            b: "Step out of private reflection for 15 minutes and genuinely enter someone else’s ordinary concern with zero aloofness.",
            p: "Leave solitude for 15 minutes and enter a normal, uncurated conversation with genuine curiosity.",
          },
        },
      ],
    },
    act: {
      keyPivots: ["self", "values", "action"],
      mapSummary: {
        b: "In Realization, clarity loves solitude. Use **Self-as-Context** to hold insights lightly rather than wearing them as an ivory tower, **Values** to connect insight to shared life, and **Committed Action** to bridge back to people.",
        p: "In Insight, private clarity can feel cleaner than relationship. Use **Self-as-Context** to hold insights lightly, **Values** to honor shared humanity, and **Committed Action** to engage warmly.",
      },
      situPrompt: "Where did a clean insight tempt you to step back from messy, ordinary connection?",
      situPh: "Pulling away because explaining feels tiring, or quietly feeling above a room…",
      fusionTraps: [
        "They wouldn’t understand anyway",
        "Solitude is cleaner than dealing with people",
        "I’ve already seen through this pattern",
      ],
      willingHint: {
        b: "Be willing to step into imperfect, noisy human rooms without treating your sensitivity or insight as fragile glass.",
        p: "Allow conversations to be slightly clumsy or incomplete without retreating into solitary detachment.",
      },
      selfStoryTraps: [
        "I am the quiet observer who stands apart",
        "I am too perceptive for ordinary rooms",
      ],
      actionMicroSteps: [
        {
          b: "Chant briefly to see Buddhahood in one person who irritates or bores you—and offer them one genuine, simple kindness today.",
          p: "Reach out to one ordinary friend or relative today and listen fully to their world without analyzing it.",
        },
        {
          b: "Turn one artistic or intuitive realization into something tangible someone else can actually use.",
          p: "Turn one private insight into a small, concrete gift or action for someone else.",
        },
      ],
      walkNote: {
        b: "Walking out of private Realization honors *jiyu no bosatsu*—wisdom that emerges right inside the dusty everyday world.",
        p: "Walking through Insight brings private clarity down into warm, everyday human contact.",
      },
    },
    somatic: {
      recommendedWay: "arrive",
      nervousSystemNote: {
        b: "Realization can feel cool, spacious, and slightly lifted off the ground. **Arriving** in physical touch, warmth, and ordinary surroundings keeps insight grounded in flesh and blood.",
        p: "Solitary insight often feels cool and lifted away from daily noise. **Arriving** in warm physical sensation reconnects mind to real ground.",
      },
      likelyZones: ["head", "chest", "legs"],
      likelySensations: ["still", "hollow", "moving"],
      pendulationCue: {
        b: "Feel your feet on real earth and the warmth in your palms—wisdom belongs right inside this ordinary room.",
        p: "Feel your feet against the floor and warm sensation in your hands so clarity stays connected to life.",
      },
    },
  },
  bodhisattva: {
    id: "bodhisattva",
    name: { b: "Bodhisattva", p: "Compassion in action" },
    feel: {
      surfaceClusters: ["Love", "Joy", "Sadness"],
      hiddenClusters: ["Fear", "Anger"],
      starterWords: ["Compassionate", "Caring", "Tender", "Devoted", "Overwhelmed", "Resentful"],
      whatPrompt: {
        b: "Who are you showing up for right now—and are you pouring from steady springwater or running yourself empty?",
        p: "Where is your care active right now—and is it sustainable, or quietly tipping into over-fixing and depletion?",
      },
      whatPh: "Showing up for a friend, carrying a heavy role, or feeling guilty when resting…",
      underneathCue: {
        b: "Bodhisattva (Bosatsu) is radiant courage and empathy—yet even sincere practitioners hit two traps: pouring until exhausted (martyrdom), or helping *from above* instead of standing side by side.",
        p: "Compassion in action is deeply nourishing—yet over-functioning blurs boundaries: rescuing adults from their own choices, neglecting rest, or feeling quiet resentment when unthanked.",
      },
      likelyNeeds: ["Contribution", "Reciprocity", "Boundaries", "Empathy"],
      likelyDignity: ["Inclusion", "Independence", "Acknowledgment"],
      revealInsight: {
        b: "True Bodhisattvas of the Earth (*jiyu no bosatsu*) honor both their own Buddhahood and the other person’s strength—encouraging from eye level rather than carrying another person’s life on depleted shoulders.",
        p: "Sustainable compassion pairs warmth with clear boundaries: trusting others’ agency, welcoming reciprocity, and resting without guilt so care stays clean and joyful.",
      },
      worldMoves: [
        {
          label: "Help beside, not above",
          text: {
            b: "Encourage the other person’s own strength and dignity today instead of rushing in to rescue or solve everything for them.",
            p: "Support someone by listening and trusting their capability rather than taking over their problem.",
          },
        },
        {
          label: "Refill the spring first",
          text: {
            b: "Chant and rest for 15 minutes unapologetically today—caring for your own life is how you stay a lifeline for others.",
            p: "Take a genuine 15-minute recovery pause today without guilt—sustainability protects the people you love.",
          },
        },
        {
          label: "Let reciprocity in",
          text: {
            b: "Accept help or a kind word from someone else today instead of insisting on always being the strong one.",
            p: "Let someone else carry a small piece or encourage you today instead of staying the sole helper.",
          },
        },
      ],
    },
    act: {
      keyPivots: ["self", "values", "action"],
      mapSummary: {
        b: "In Bodhisattva, care is already alive. Use **Self-as-Context** to step out of the rescuer role, **Values** to keep dignity mutual, and **Committed Action** to offer clean, right-sized support.",
        p: "In Compassion in Action, care is strong. Use **Self-as-Context** to unhook from over-functioning, **Values** to respect mutual agency, and **Committed Action** to give sustainably.",
      },
      situPrompt: "Where is genuine care meeting exhaustion, over-responsibility, or blurred boundaries?",
      situPh: "Feeling responsible for someone else’s mood, or running on fumes while helping…",
      fusionTraps: [
        "If I rest or say no, I’m selfish",
        "It’s up to me to fix their pain",
        "I shouldn’t need encouragement myself",
      ],
      willingHint: {
        b: "Be willing to witness someone’s struggle warmly without stealing their agency or emptying your own tank to prove your sincerity.",
        p: "Be willing to care deeply while letting another adult hold their own learning curve.",
      },
      selfStoryTraps: [
        "I am the one who always has to be strong",
        "My worth comes from how much I carry for others",
      ],
      actionMicroSteps: [
        {
          b: "Ask one person ‘How can I best walk beside you?’ rather than jumping straight into fixing.",
          p: "Ask ‘Do you want listening or brainstorming right now?’ before offering advice.",
        },
        {
          b: "Protect one real block of rest or personal joy today—and notice how much warmer your encouragement feels afterward.",
          p: "Say no to one extra obligation today so your existing commitments stay joyful and present.",
        },
      ],
      walkNote: {
        b: "Walking through Bodhisattva keeps your vow grounded in mutual dignity: *cherry, plum, peach, and damson* includes honoring your own blossom too.",
        p: "Walking through Compassion in Action keeps care clean, mutual, and built to last.",
      },
    },
    somatic: {
      recommendedWay: "breath",
      nervousSystemNote: {
        b: "Over-stretched compassion shows up as tight upper shoulders, leaning forward into someone else’s space, and forgetting to exhale. **Slow exhales** bring your spine back to your own chair.",
        p: "Caregiver overload shows up in tight shoulders and leaning forward out of your own center. **Longer exhales** return your weight to your own spine.",
      },
      likelyZones: ["chest", "hands", "legs"],
      likelySensations: ["tight", "heavy", "moving"],
      pendulationCue: {
        b: "Lean back an inch against the chair—you can hold someone warmly in your heart without leaving your own center.",
        p: "Let your back rest against the chair so you support from steady ground rather than leaning over.",
      },
    },
  },
  buddhahood: {
    id: "buddhahood",
    name: { b: "Buddhahood", p: "Wholeheartedness" },
    feel: {
      surfaceClusters: ["Joy", "Love", "Surprise"],
      hiddenClusters: ["Fear", "Sadness"],
      starterWords: ["Peaceful", "Grateful", "Compassionate", "Warm", "Astonished", "Vulnerable"],
      whatPrompt: {
        b: "Where did unhurried courage, deep gratitude, or quiet wisdom show up inside an ordinary moment today?",
        p: "Where did you meet an ordinary or difficult moment with grounded clarity, warmth, and zero pretense?",
      },
      whatPh: "Meeting a setback without collapsing, or feeling quiet wholeness in everyday life…",
      underneathCue: {
        b: "Buddhahood (Butsu) is not a distant marble-statue bliss where pain disappears—the nine worlds remain alive inside it, illuminated so even vulnerability and anger serve dignity and compassion.",
        p: "Wholeheartedness isn’t permanent euphoria—it is meeting the full range of human weather with open presence, resilience, and quiet care.",
      },
      likelyNeeds: ["Meaning", "Integrity", "Connection", "Contribution"],
      likelyDignity: ["Acceptance of Identity", "Inclusion", "Understanding"],
      revealInsight: {
        b: "Ikeda writes that Buddhahood pulses right inside ordinary daily conduct (*shinjin soku seikatsu*). Honor quiet moments of courage and warmth without waiting for fireworks—and stay gentle if Hell or Anger visits again later today.",
        p: "Grounded maturity looks ordinary from the outside: clean boundaries, genuine warmth, humor about your own flaws, and steady movement even on imperfect days.",
      },
      worldMoves: [
        {
          label: "Anchor it in ordinary life",
          text: {
            b: "Carry this spaciousness into one small concrete task or warm greeting today—honoring faith equals daily life.",
            p: "Carry this clear steadiness into one ordinary interaction or practical step today.",
          },
        },
        {
          label: "Encourage someone quietly",
          text: {
            b: "Let this warmth reach one person who feels stuck in Hell or Anger today through a sincere, unhurried message.",
            p: "Share quiet, steady warmth with one person going through a harder stretch today.",
          },
        },
      ],
    },
    act: {
      keyPivots: ["values", "presence", "action"],
      mapSummary: {
        b: "In Buddhahood, the six pivots work together effortlessly: **Presence** in this exact moment, **Values** alive in your bones, and **Committed Action** flowing naturally toward life’s dignity.",
        p: "In Wholeheartedness, **Presence**, **Values**, and **Committed Action** align naturally—not as strain, but as unforced response to what this moment calls for.",
      },
      situPrompt: "What ordinary moment today revealed quiet courage, clarity, or wholeness?",
      situPh: "An honest talk, forgiving a slip, or staying steady through pressure…",
      fusionTraps: [
        "This only counts if I stay this peaceful all week",
        "Real awakening shouldn’t still feel ordinary or messy",
      ],
      willingHint: {
        b: "Stay willing to welcome the whole human weather—knowing that even if storm clouds return later, this ground never leaves.",
        p: "Stay open to tomorrow’s messy weather without needing to preserve today’s clarity in amber.",
      },
      selfStoryTraps: [
        "I have to maintain being enlightened or serene",
        "This quiet moment wasn’t dramatic enough to matter",
      ],
      actionMicroSteps: [
        {
          b: "Note this moment in your notebook with gratitude—then step into your next ordinary duty with full presence.",
          p: "Write one honest line of appreciation in your notebook, then return cleanly to the next person or task in front of you.",
        },
      ],
      walkNote: {
        b: "Remember *jikkai gogu*: Buddhahood walks right beside the nine worlds, illuminating everyday life without leaving it.",
        p: "Wholeheartedness doesn’t float above daily life—it shows up right in ordinary errands, patience, and courage.",
      },
    },
    somatic: {
      recommendedWay: "arrive",
      nervousSystemNote: {
        b: "Buddhahood often feels like an unhurried exhale, warm chest, and wide peripheral vision. **Arriving** simply lets your body register that it is safe to rest here right now.",
        p: "Wholehearted presence feels like a soft jaw, wide peripheral vision, and easy breath. **Arriving** helps you anchor that steadiness in memory.",
      },
      likelyZones: ["chest", "hands", "belly", "legs"],
      likelySensations: ["still", "moving"],
      pendulationCue: {
        b: "Notice the warmth and steadiness in your breath right now—nothing needs to be forced or added.",
        p: "Rest in the quiet weight of your body and wide view of the room—nothing needs to be forced.",
      },
    },
  },
};

export const WORLD_PROCESS_GUIDES: Record<string, WorldProcessGuide> = Object.fromEntries(
  Object.entries(BASE_WORLD_PROCESS_GUIDES).map(([id, guide]) => {
    const kp = WORLD_KEY_PIVOTS[id];
    const notes = WORLD_PIVOT_NOTES[id];
    const gNotes = WORLD_GROW_NOTES[id];
    return [
      id,
      {
        ...guide,
        feel: {
          ...guide.feel,
          keyPivots: kp ? kp.feel : guide.feel.keyPivots,
        },
        act: {
          ...guide.act,
          keyPivots: kp ? kp.act : guide.act.keyPivots,
        },
        somatic: {
          ...guide.somatic,
          keyPivots: kp ? kp.somatic : guide.somatic.keyPivots,
        },
        pivotNotes: notes || guide.pivotNotes,
        growPivotNotes: gNotes || guide.growPivotNotes,
      },
    ];
  })
);
