/* ============================================================
   PASSING SUMMER — story.js
   All scenes, dialogue and chapter flow.
   ============================================================ */
(function () {
  const E = window.E;
  const SCENES = {};
  window.SCENES = SCENES;

  /* ------------------------------------------------------------
     CH1 · SCENE 1 — SUMMER BEGINS
     ------------------------------------------------------------ */
  SCENES.ch1_bedroom = {
    map: 'bedroom', spawn: [9, 9], tint: 'morning',
    setup() {
      E.spot(2, 1, 2, 2, {
        label: 'Look at the photograph',
        beats: [
          E.nar("Four kids on a front lawn, squinting into the sun. You're the shortest one."),
          E.nar("Ethan is mid-laugh. Maya is holding the camera in her own picture. Liam is looking at something off to the left."),
          E.think("We were nine. It feels like last week.")
        ]
      });
      E.spot(12, 1, 2, 2, {
        label: 'Look at the calendar',
        beats: [
          E.nar("June. Every square after today is empty."),
          E.think("Empty in the good way.")
        ]
      });
      E.spot(6, 1, 3, 2, {
        label: 'Open the window',
        beats: [
          E.nar("The window sticks, then gives. Warm air, cut grass, somebody's radio two streets over."),
          E.think("This is the sound of every summer I can remember.")
        ]
      });
      E.spot(9, 4, 2, 2, {
        label: 'Check your backpack',
        beats: [E.nar("It's still where you dropped it on the last day of school. It smells like pencil shavings and old sandwiches.")]
      });
      E.spot(5, 5, 2, 2, {
        label: 'Pick up the basketball',
        beats: [
          E.nar("Scuffed from the driveway. You spin it once and put it back."),
          E.think("Ethan is going to want to play.")
        ]
      });
      E.spot(1, 2, 3, 2, {
        label: 'Look at your bed',
        beats: [E.nar("You could stay here all day. But Ethan is already at the park, and Ethan does not wait.")]
      });
      E.spot(9, 12, 2, 1, {
        label: 'Go downstairs',
        beats: [
          E.fadeOut(340), E.wait(380),
          E.scene('ch1_house')
        ]
      });
    },
    intro: [
      E.do(() => { E.state.fade = 1; E.state.fadeTo = 1; }),
      E.card('June 12', 'the first day of summer vacation', 3000),
      E.fadeIn(900),
      E.nar("The ceiling fan clicks. Once. Twice."),
      E.nar("Sunlight is on the wall in a shape that only happens in summer."),
      E.think("No school. No alarm. Nothing to do but whatever we want."),
      E.nar("Your phone buzzes on the pillow."),
      E.phone([
        { who: 'Ethan', text: 'YO' },
        { who: 'Ethan', text: 'u awake?' },
        { who: 'Noah', text: 'yeah', me: true },
        { who: 'Ethan', text: 'park. 20 minutes.' },
        { who: 'Noah', text: 'okay', me: true }
      ]),
      E.sfx('vibrate'),
      E.obj('Get out of bed and head to the park')
    ]
  };

  /* ------------------------------------------------------------
     CH1 · Noah's house
     ------------------------------------------------------------ */
  SCENES.ch1_house = {
    map: 'house', spawn: [6, 4], tint: 'day',
    objective: 'Head outside',
    setup() {
      E.n('mom', 18, 3, {
        name: 'Mom',
        beats: [
          E.say('Mom', "Morning, honey. There's cereal on the counter."),
          E.say('Noah', "Thanks."),
          E.say('Mom', "Don't stay out too late tonight, okay? Your dad wants to talk to you after dinner."),
          E.think('"Talk to you." Nobody has ever said that and meant something good.')
        ]
      });
      E.spot(3, 9, 2, 2, {
        label: 'Look at the TV',
        beats: [E.nar("Cartoons. The same ones you watched when you were six. You still know the theme song.")]
      });
      E.spot(9, 5, 3, 2, {
        label: 'Look at the table',
        beats: [E.nar("Four chairs. One of them is yours, and it has a wobble you've learned to lean around.")]
      });
      E.spot(15, 1, 6, 2, {
        label: 'Look at the kitchen',
        beats: [E.nar("Mom's coffee is going cold next to the sink, the way it always does.")]
      });
      E.spot(11, 14, 2, 1, {
        label: 'Go outside',
        beats: [
          E.sfx('door'), E.nar("You head out past the mailbox, down the block, toward the park."),
          E.fadeOut(400), E.wait(420),
          E.scene('ch1_park')
        ]
      });
    },
    intro: [E.fadeIn(500)]
  };

  /* ------------------------------------------------------------
     CH1 · SCENE 2 — THE FOUR FRIENDS
     ------------------------------------------------------------ */
  SCENES.ch1_park = {
    map: 'park', spawn: [19, 15], tint: 'day',
    setup() {
      const talked = { ethan: false, maya: false, liam: false };
      let allDone = false;

      const sunset = E.spot(14, 13, 4, 1, {
        label: 'Sit with everyone',
        hidden: true,
        beats: [
          E.tint('golden'),
          E.nar("The four of you end up on the grass by the bench, because that's where you always end up."),
          E.say('Ethan', "This summer is actually gonna be amazing."),
          E.say('Maya', "You say that every summer."),
          E.say('Ethan', "And every summer I'm right."),
          E.say('Noah', "What are we even doing this summer?"),
          E.say('Ethan', "Everything."),
          E.nar("Nobody says anything for a while. It's the good kind of quiet."),
          E.think("Everything. Okay. I can do everything for two months."),
          E.fadeOut(900), E.wait(700),
          E.scene('ch1_dinner')
        ]
      });

      const check = () => {
        if (talked.ethan && talked.maya && talked.liam && !allDone) {
          allDone = true;
          sunset.hidden = false;
          E.setObjective('The light is going orange. Go sit with everyone');
          E.setTint('golden');
        }
      };

      E.n('ethan', 16, 13, {
        name: 'Ethan',
        beats: [
          E.say('Ethan', 'FINALLY.'),
          E.say('Noah', "I've been here for like ten seconds."),
          E.say('Ethan', 'Ten seconds too long.'),
          E.say('Maya', "You two haven't changed at all."),
          E.say('Liam', 'Unfortunately.'),
          E.nar('Everyone laughs.'),
          E.say('Ethan', "Hoops later? I need to remind you who's better."),
          E.say('Noah', "You've never been better."),
          E.say('Ethan', "That's the spirit."),
          E.do(() => { talked.ethan = true; check(); })
        ]
      });
      E.n('maya', 18, 12, {
        name: 'Maya',
        beats: [
          E.say('Maya', "You look tired. Like, in the face."),
          E.say('Noah', "Wow. Thanks."),
          E.say('Maya', "I mean it nicely. Did you sleep okay?"),
          E.say('Noah', "Yeah. Just hot."),
          E.say('Maya', "Mm."),
          E.nar("She looks at you a second longer than the question needed."),
          E.say('Maya', "Okay. But you'd tell me if something was up, right?"),
          E.say('Noah', "...Yeah. Of course."),
          E.think("I hate that I just lied to her face."),
          E.do(() => { talked.maya = true; check(); })
        ]
      });
      E.n('liam', 20, 14, {
        name: 'Liam',
        beats: [
          E.say('Liam', "Hey."),
          E.say('Noah', "Hey."),
          E.nar("You sit down in the grass next to him. Neither of you says anything for a while."),
          E.say('Liam', "Ethan's been planning this summer since March."),
          E.say('Noah', "He plans everything in March."),
          E.say('Liam', "And forgets it in April."),
          E.nar("You laugh. Liam almost does."),
          E.do(() => { talked.liam = true; check(); })
        ]
      });

      E.spot(4, 5, 3, 2, {
        label: 'Push the swings',
        beats: [
          E.nar("The swing set still squeaks in the same place. You push it and the sound makes you five years old again."),
          E.say('Ethan', "If you're gonna swing, swing properly."),
          E.nar("He shoves past you and launches himself at it. Maya yells at him. Liam quietly takes the other swing.")
        ]
      });
      E.spot(8, 5, 3, 2, {
        label: 'Look at the slide',
        beats: [E.nar("The slide is smaller than you remember. Everything from here is smaller than you remember.")]
      });
      E.spot(13, 8, 3, 2, {
        label: 'Sit at the picnic table',
        beats: [E.nar("Somebody carved a letter into the table years ago. It could be any letter, really.")]
      });
      E.spot(31, 5, 4, 3, {
        label: 'Shoot hoops',
        fn: () => {
          E.startBasketball(score => {
            E.runScript([
              E.say('Ethan', score >= 3 ? "Okay. You've actually been practicing." : "Rim's crooked. It's not you."),
              E.say('Noah', "The rim's not crooked."),
              E.say('Ethan', "It's a little crooked."),
              E.nar("He looks at the hoop thoughtfully, as though the hoop might agree with him.")
            ]);
          });
        }
      });
      E.spot(8, 14, 3, 2, {
        label: 'The snack cart',
        beats: [
          E.nar("A little cart sells warm cans of soda and things in plastic wrappers."),
          E.say('Maya', "Noah, you're getting the grape one, aren't you."),
          E.say('Noah', "Every time."),
          E.say('Ethan', "Out of a hundred flavors.")
        ]
      });
      E.spot(18, 8, 2, 1, {
        label: 'Read the sign',
        beats: [E.nar('"COMMUNITY PARK — PLEASE CURB YOUR DOG." Somebody has crossed out the last part.')]
      });
    },
    intro: [
      E.fadeIn(600),
      E.nar("Twenty minutes later you're crossing the grass toward the bench."),
      E.say('Ethan', 'FINALLY.'),
      E.say('Noah', "I've been here for like ten seconds."),
      E.say('Ethan', 'Ten seconds too long.'),
      E.say('Maya', "You two haven't changed at all."),
      E.say('Liam', 'Unfortunately.'),
      E.nar('Everyone laughs.'),
      E.nar("Ethan sprawls on the bench. Maya stands with her arms folded, half smiling. Liam is in the grass, staring at the sky."),
      E.think("This is the first day. It's supposed to feel like the first day forever."),
      E.obj('Spend the afternoon with your friends')
    ]
  };

  /* ------------------------------------------------------------
     CH1 · SCENE 3 — THE ANNOUNCEMENT
     ------------------------------------------------------------ */
  SCENES.ch1_dinner = {
    map: 'house', spawn: [6, 5], tint: 'dusk',
    setup() {
      E.n('mom', 8, 4, { name: 'Mom' });
      E.n('dad', 12, 4, { name: 'Dad' });
      E.spot(5, 2, 1, 2, {
        label: 'Go upstairs',
        beats: [
          E.fadeOut(500), E.wait(520),
          E.scene('ch1_night')
        ]
      });
      E.spot(9, 5, 3, 2, {
        label: 'Look at the table',
        beats: [E.nar("Your plate is still half full. You didn't really eat.")]
      });
    },
    intro: [
      E.fadeIn(700),
      E.nar("8:30 PM. The kitchen light is too bright for how quiet it is."),
      E.say('Mom', 'Noah. Sit down for a minute.'),
      E.say('Noah', "What's up?"),
      E.nar("You sit. Your father folds his hands on the table like he's been practicing how to fold them."),
      E.say('Dad', 'You know that position I told you about.'),
      E.say('Noah', 'The job?'),
      E.say('Dad', "Yeah. I got it."),
      E.nar("Huh. That's supposed to be good news. He's not smiling."),
      E.say('Dad', "It's in another state."),
      E.say('Noah', 'Okay?'),
      E.say('Mom', "We're going to be moving."),
      E.nar("The refrigerator hums. Somewhere upstairs, your ceiling fan clicks once, and stops."),
      E.say('Noah', 'Moving where?'),
      E.say('Dad', "Fairview. It's about six hours away. We'd be closer to your mom's family."),
      E.say('Noah', "Wait. Like actually moving."),
      E.say('Dad', 'Yes, son.'),
      E.say('Noah', 'When?'),
      E.say('Mom', "August 31st. We'd have the summer here first. We wanted you to have the summer."),
      E.nar("August 31st. You look down at the table. Your plate is still half full."),
      E.say('Noah', 'Oh.'),
      E.say('Dad', "It's a really good opportunity for us. For all of us."),
      E.say('Noah', 'Okay.'),
      E.nar("You stand up. Your chair scrapes."),
      E.say('Mom', 'Are you alright?'),
      E.say('Noah', 'Yeah. Just tired.'),
      E.nar("You get halfway up the stairs before you realize you're holding your breath."),
      E.obj('Go upstairs')
    ]
  };

  /* ------------------------------------------------------------
     CH1 · SCENE 4 — TWO MONTHS
     ------------------------------------------------------------ */
  SCENES.ch1_night = {
    map: 'bedroom', spawn: [9, 8], tint: 'night',
    setup() { },
    intro: [
      E.fadeIn(800),
      E.nar("You sit on the edge of your bed with the light off."),
      E.nar("The calendar is still on the wall where you left it. You get up and put a circle around the 31st of August."),
      E.nar("Then you take the photograph off the shelf and sit back down."),
      E.think("Ethan would say something stupid and funny and it would be okay for a second."),
      E.think("Maya would know. She'd look at me and just know."),
      E.think("Liam wouldn't say anything at all, and that would be the worst part."),
      E.nar("Your phone lights up the ceiling."),
      E.phone([
        { who: 'Ethan', text: 'tomorrow same time?' },
        { who: 'Noah', text: 'Yeah.', me: true }
      ]),
      E.nar("You put the phone face down."),
      E.fadeOut(1100), E.wait(700),
      E.card('Two months', '', 2100),
      E.card('Chapter Two', 'Ethan', 2400),
      E.scene('ch2_bedroom')
    ]
  };

  /* ------------------------------------------------------------
     CH2 · SCENE 5 — THE SUMMER PLANS
     ------------------------------------------------------------ */
  SCENES.ch2_bedroom = {
    map: 'bedroom', spawn: [9, 9], tint: 'morning',
    objective: 'Meet Ethan at the park',
    setup() {
      E.spot(9, 12, 2, 1, {
        label: 'Head out',
        beats: [
          E.nar("You pull on your shoes and let the screen door bang behind you."),
          E.fadeOut(400), E.wait(420),
          E.scene('ch2_park')
        ]
      });
    },
    intro: [
      E.fadeIn(700),
      E.nar("Mid-June. The fan again. The same wedge of sunlight on the wall."),
      E.nar("Your phone goes off twice."),
      E.phone([
        { who: 'Ethan', text: 'bro' },
        { who: 'Ethan', text: "we're going out tomorrow" },
        { who: 'Noah', text: 'where?', me: true },
        { who: 'Ethan', text: 'idk' },
        { who: 'Ethan', text: "that's the fun part" }
      ]),
      E.think("Three days since dinner. He doesn't know. Nobody knows.")
    ]
  };

  /* small helper scene for the house when passing through */
  SCENES.ch2_house_pass = { map: 'house', spawn: [11, 13], intro: [E.fadeIn(300)] };

  /* ------------------------------------------------------------
     CH2 · SCENE 5b — meeting Ethan
     ------------------------------------------------------------ */
  SCENES.ch2_park = {
    map: 'park', spawn: [19, 18], tint: 'day',
    setup() {
      const ethan = E.n('ethan', 17, 13, { name: 'Ethan' });
      E.exit(18, 22, 4, 2, [
        E.fadeOut(400), E.wait(420), E.scene('ch2_street')
      ]);
      E.spot(14, 13, 4, 1, {
        label: 'Talk to Ethan',
        beats: [
          E.say('Ethan', "There he is. Professional late guy."),
          E.say('Noah', "I'm early. You're just always already here."),
          E.say('Ethan', "Because I have initiative."),
          E.nar("He stands and stretches like he's been waiting his whole life."),
          E.say('Ethan', "Okay. Corner store, the court, then wherever we end up."),
          E.say('Noah', "That's the whole plan?"),
          E.say('Ethan', "That's the whole plan."),
          E.do(() => { E.state.follow = ethan; E.setObjective('Walk with Ethan — show him the old places'); ethan.label = 'Talk to Ethan'; })
        ]
      });
    },
    intro: [
      E.fadeIn(600),
      E.nar("Ethan is sitting on the back of the bench with his feet on the seat, which he knows you hate."),
      E.say('Ethan', 'Look who it is.'),
      E.say('Noah', 'You said park. I came to the park.'),
      E.say('Ethan', "Yeah, but you came in your sad walk."),
      E.say('Noah', "I don't have a sad walk."),
      E.say('Ethan', "You have three walks. Normal, sad, and the one when you're pretending you're not tired."),
      E.nar("You want to tell him. The words are already lined up behind your teeth."),
      E.think("Not yet. Not here. Just have today."),
      E.say('Ethan', "Come on. I want to see if the corner store still hates us."),
      E.obj('Talk to Ethan')
    ]
  };

  /* ------------------------------------------------------------
     CH2 · SCENE 6 — THE OLD PLACES
     ------------------------------------------------------------ */
  SCENES.ch2_street = {
    map: 'street', spawn: [3, 13], tint: 'day',
    setup() {
      E.n('ethan', 5, 13, { name: 'Ethan', follower: true });
      const store = E.spot(9, 7, 7, 2, {
        label: 'The corner store',
        once: true,
        beats: [
          E.sfx('door'),
          E.say('Ethan', 'Remember when we got kicked out of here?'),
          E.say('Noah', 'You stole a candy bar.'),
          E.say('Ethan', 'I was six.'),
          E.say('Noah', 'Still counts.'),
          E.nar("The woman behind the counter looks up. She has the same glasses. She has had the same glasses for ten years."),
          E.say('Ethan', "She remembers us."),
          E.say('Noah', 'Everybody remembers you.'),
          E.say('Ethan', "That's what I'm saying."),
          E.do(() => E.setObjective('Walk to the basketball court'))
        ]
      });
      E.spot(25, 7, 2, 2, {
        label: 'Read the street sign',
        beats: [E.nar('"MAPLE ST." A sticker has been stuck over the letters for so long that nobody remembers what it says now.')]
      });
      E.spot(28, 7, 7, 1, {
        label: 'Look at the school',
        beats: [E.nar("The elementary school is closed for the summer. The gate is chained. The whole parking lot smells like hot asphalt and chalk dust.")]
      });
      E.spot(40, 7, 3, 1, {
        label: 'Sit on the bench',
        beats: [
          E.say('Ethan', 'We should sit for a second.'),
          E.nar("You sit. A car goes by with the windows down, and for a couple of seconds you can hear its music."),
          E.say('Ethan', "Man, I wish summer lasted forever."),
          E.say('Noah', 'Yeah.'),
          E.say('Ethan', 'Imagine never having school again.'),
          E.say('Noah', 'That would be nice.'),
          E.nar("You look away so he can't see your face."),
          E.think("Two months. Two months is nothing.")
        ]
      });
      E.exit(26, 0, 2, 2, [
        E.fadeOut(420), E.wait(440), E.scene('ch2_court')
      ]);
    },
    intro: [
      E.fadeIn(500),
      E.nar("You walk. Ethan talks the whole way, and you let him, because it's easier than talking yourself.")
    ]
  };

  /* ------------------------------------------------------------
     CH2 · SCENE 7 & 8 — THE REVELATION / THE PROMISE
     ------------------------------------------------------------ */
  SCENES.ch2_court = {
    map: 'court', spawn: [13, 16], tint: 'day',
    setup() {
      const ethan = E.n('ethan', 15, 16, { name: 'Ethan', follower: true });
      const play = E.spot(12, 7, 5, 4, {
        label: 'Play Ethan one-on-one',
        fn: () => {
          play.hidden = true;
          E.startBasketball(score => {
            E.runScript(revelation(score));
          });
        }
      });
      function revelation(score) {
        return [
          E.tint('golden'),
          E.nar("You play until the ball stops bouncing where you want it to. Then you both sit down on the baseline."),
          E.say('Ethan', score >= 3 ? "Okay, that last one was lucky." : "You're rusty. I'm being generous."),
          E.say('Noah', 'Yeah.'),
          E.nar("The sun is going down behind the fence. Somebody far away is calling a dog."),
          E.say('Ethan', "You've been weird lately."),
          E.say('Noah', 'Have I?'),
          E.say('Ethan', "Yeah. Like, more than usual."),
          E.nar("You look at the ball. You look at the court. You look anywhere but at him."),
          E.say('Noah', "I have to tell you something."),
          E.say('Ethan', 'What?'),
          E.say('Noah', "I'm moving."),
          E.nar("Ethan laughs. It's a real laugh, the loud one, the one that gets you in trouble in class."),
          E.say('Ethan', 'What?'),
          E.nar("You don't laugh."),
          E.say('Ethan', "Wait. Seriously?"),
          E.say('Noah', 'Yeah.'),
          E.say('Ethan', 'Where?'),
          E.say('Noah', "Another state. My dad got a new job."),
          E.say('Ethan', 'When?'),
          E.say('Noah', 'End of August.'),
          E.nar("He goes quiet. Ethan has never gone quiet. It's like watching a light turn off."),
          E.say('Ethan', "That's like... two months."),
          E.say('Noah', 'Yeah.'),
          E.say('Ethan', "You're joking, right?"),
          E.say('Noah', 'I wish.'),
          E.nar("He looks away, at the fence, at anything."),
          E.say('Ethan', "That's actually messed up."),
          E.nar("A pause. The ball rolls a little and stops."),
          E.say('Ethan', "What am I supposed to do without you?"),
          E.say('Noah', "You'll survive."),
          E.say('Ethan', 'Shut up.'),
          E.nar("You both laugh. It's a bad laugh. It's still a laugh."),
          E.nar("Ethan stands up and brushes the dust off his shorts."),
          E.say('Ethan', "Well. We still have the whole summer."),
          E.say('Noah', 'Yeah.'),
          E.say('Ethan', "We're making it count."),
          E.nar("You walk out through the gate together."),
          E.say('Ethan', "Don't tell Maya and Liam yet."),
          E.say('Noah', 'I was going to tell them.'),
          E.say('Ethan', "I know. Just... let me have today."),
          E.say('Noah', 'Okay.'),
          E.say('Ethan', "And we're still doing everything we planned."),
          E.say('Noah', 'Of course.'),
          E.fadeOut(1000), E.wait(700),
          E.nar("Later that night, on your phone:"),
          E.phone([
            { who: 'Ethan', text: 'this summer better not suck' },
            { who: 'Noah', text: "it won't", me: true }
          ]),
          E.fadeOut(900), E.wait(500),
          E.card('Chapter Three', 'Maya', 2400),
          E.scene('ch3_bedroom')
        ];
      }
    },
    intro: [
      E.fadeIn(600),
      E.nar("The court is cracked in the same place it was cracked when you were ten."),
      E.say('Ethan', "Bet you can't beat me."),
      E.say('Noah', 'You literally lost yesterday.'),
      E.say('Ethan', "Yesterday doesn't count."),
      E.obj('Play Ethan one-on-one')
    ]
  };

  /* ------------------------------------------------------------
     CH3 · SCENE 9 — THE MESSAGE
     ------------------------------------------------------------ */
  SCENES.ch3_bedroom = {
    map: 'bedroom', spawn: [9, 9], tint: 'morning',
    setup() {
      E.spot(9, 12, 2, 1, {
        label: 'Head out to the lake',
        beats: [
          E.nar("You take the long way, past the last streetlight, out to the water."),
          E.fadeOut(400), E.wait(420),
          E.scene('ch3_lake')
        ]
      });
    },
    intro: [
      E.fadeIn(700),
      E.nar("Early July. The heat has settled in like it lives here now."),
      E.nar("Your phone buzzes."),
      E.phone([
        { who: 'Maya', text: 'Hey' },
        { who: 'Maya', text: 'Are you free tomorrow?' },
        { who: 'Noah', text: 'yeah', me: true },
        { who: 'Maya', text: 'Want to go somewhere?' },
        { who: 'Noah', text: 'sure', me: true }
      ]),
      E.think("Ethan hasn't said anything since that night. Not about it. Not once.")
    ]
  };

  /* ------------------------------------------------------------
     CH3 · SCENE 10-12 — THE LAKE
     ------------------------------------------------------------ */
  SCENES.ch3_lake = {
    map: 'lake', spawn: [16, 7], tint: 'day',
    setup() {
      E.spot(15, 9, 5, 3, {
        label: 'Sit on the dock with Maya',
        hidden: true,
        beats: [
          E.say('Maya', "Noah."),
          E.say('Noah', 'Yeah?'),
          E.say('Maya', "What's going on?"),
          E.say('Noah', 'Nothing.'),
          E.say('Maya', "You can tell me."),
          E.nar("You stay quiet. The water moves under the dock, small and patient."),
          E.say('Noah', "My family's moving."),
          E.nar("Maya looks at you. Not the way people look when they're surprised. The other way."),
          E.say('Maya', 'What?'),
          E.say('Noah', 'At the end of August.'),
          E.say('Maya', "You're leaving?"),
          E.say('Noah', 'Yeah.'),
          E.nar("She looks down at the water for a long time."),
          E.say('Maya', "Why didn't you tell me?"),
          E.say('Noah', "I didn't know how."),
          E.say('Maya', 'When did you find out?'),
          E.say('Noah', 'A few weeks ago.'),
          E.say('Maya', "And you've just been keeping that to yourself?"),
          E.say('Noah', "I didn't want everything to change."),
          E.nar("She's quiet for a moment. Then she turns toward you."),
          E.say('Maya', "It's already changing, Noah."),
          E.nar("You look at her."),
          E.say('Maya', "But you're still here."),
          E.nar("She smiles. It's a small one, and it's a real one."),
          E.say('Maya', "So let's enjoy that."),
          E.tint('golden'),
          E.nar("A while later she pulls out her phone."),
          E.say('Maya', 'Come on. Picture.'),
          E.say('Noah', 'Why?'),
          E.say('Maya', 'Because I want one.'),
          E.flash(),
          E.nar("The two of you, squinting into the sun, lake behind you."),
          E.say('Maya', "I'm sending this to you."),
          E.say('Noah', 'Okay.'),
          E.say('Maya', "Don't lose it."),
          E.say('Noah', "I won't."),
          E.think("I'm going to look at this picture a thousand times."),
          E.nar("You sit together until the sky goes orange, and then a little after that."),
          E.fadeOut(1000), E.wait(600),
          E.card('Chapter Four', 'Liam', 2400),
          E.scene('ch4_street')
        ]
      });
      E.n('maya', 17, 10, {
        name: 'Maya',
        beats: [
          E.say('Maya', "I haven't been here in forever."),
          E.say('Noah', 'We used to come here all the time.'),
          E.say('Maya', 'Remember when Ethan fell in?'),
          E.say('Noah', 'He blamed the dock.'),
          E.say('Maya', 'He blamed everything except himself.'),
          E.nar('You both laugh.'),
          E.say('Noah', "I wish things could stay like this."),
          E.say('Maya', 'What do you mean?'),
          E.say('Noah', 'Nothing.'),
          E.nar("Maya notices. Of course she notices."),
          E.say('Maya', "Okay. Sit with me a minute."),
          E.do(() => {
            E.setObjective('Sit on the dock with Maya');
            const s = E.state.spots.find(sp => sp.hidden);
            if (s) s.hidden = false;
          })
        ]
      });

      E.spot(11, 6, 4, 1, {
        label: 'Look at the lake',
        beats: [
          E.nar("Dragonflies. Somebody's dock on the far side is half sunk and nobody has ever fixed it."),
          E.say('Maya', "The water's warmer than it looks."),
          E.say('Noah', "It's always warmer than it looks.")
        ]
      });
      E.spot(13, 8, 2, 2, {
        label: 'Look at the reeds',
        beats: [E.nar("Reeds, and a plastic bottle somebody left. The lake has never cared either way.")]
      });
      E.spot(29, 7, 3, 2, {
        label: 'Look at the sign',
        beats: [E.nar('"NO DIVING." Somebody has dived off this dock every summer since before you were born.')]
      });
    },
    intro: [
      E.fadeIn(700),
      E.nar("The lake is a twenty-minute bike ride out of town, past the last streetlight."),
      E.nar("Maya is sitting on the edge of the dock with her shoes off, feet not quite touching the water."),
      E.say('Maya', "You came."),
      E.say('Noah', "You said you wanted to go somewhere."),
      E.say('Maya', "I did. I half thought you'd say no."),
      E.say('Noah', "I wouldn't say no."),
      E.nar("She smiles at that, sort of."),
      E.obj('Spend the afternoon at the lake with Maya')
    ]
  };

  /* ------------------------------------------------------------
     CH4 · SCENE 13 — THE WALK
     ------------------------------------------------------------ */
  SCENES.ch4_street = {
    map: 'street', spawn: [3, 13], tint: 'golden',
    setup() {
      const liam = E.n('liam', 6, 13, { name: 'Liam' });
      const school = E.spot(28, 7, 7, 1, {
        label: 'The elementary school',
        once: true,
        beats: [
          E.sfx('door'),
          E.nar("The chain on the gate is the same chain. Somebody has wrapped a plastic bag around part of it, for reasons known only to them."),
          E.say('Liam', 'Remember this place?'),
          E.say('Noah', 'Obviously.'),
          E.say('Liam', 'You cried on your first day.'),
          E.say('Noah', 'I was five.'),
          E.say('Liam', 'Still funny.'),
          E.nar("You laugh. Liam almost smiles, which for Liam is basically falling over laughing."),
          E.say('Liam', "We used to walk this way every day."),
          E.say('Noah', "And then we'd walk the other way home."),
          E.say('Liam', 'And nothing ever happened.'),
          E.say('Noah', "Everything happened."),
          E.nar("He looks at you for a second longer than usual."),
          E.say('Liam', 'Yeah. It did.'),
          E.say('Liam', 'Come on. I want to show you something.'),
          E.fadeOut(900), E.wait(600),
          E.scene('ch4_woods')
        ]
      });
    },
    intro: [
      E.fadeIn(700),
      E.nar("Late July. The light has that heavy gold in it by five o'clock."),
      E.nar("Liam is waiting by the mailbox with his hands in his pockets, like he's been waiting for an hour and doesn't mind."),
      E.say('Liam', 'Hey.'),
      E.say('Noah', 'Hey.'),
      E.say('Liam', 'Walk?'),
      E.say('Noah', 'Sure.'),
      E.nar("You walk. Neither of you says anything for a while. It's the reason you're friends."),
      E.obj('Walk through the neighborhood with Liam')
    ]
  };

  /* ------------------------------------------------------------
     CH4 · SCENE 14-15 — THE OLD TREEHOUSE
     ------------------------------------------------------------ */
  SCENES.ch4_woods = {
    map: 'woods', spawn: [15, 16], tint: 'day',
    setup() {
      E.n('liam', 17, 16, { name: 'Liam', follower: true });
      E.spot(12, 5, 5, 2, {
        label: 'Climb into the treehouse',
        beats: [
          E.nar("The ladder complains, the way it has always complained."),
          E.nar("Inside: a shelf of things. A drawing of four stick figures on a spaceship. Initials scratched into the wall. A plastic dinosaur with one leg."),
          E.say('Liam', "We actually built this thing."),
          E.say('Noah', "It barely stands."),
          E.say('Liam', 'Still standing.'),
          E.say('Noah', 'Barely.'),
          E.nar("You sit inside. The wood is warm. Through the gaps you can see a wedge of leaves and sky."),
          E.say('Liam', 'Ethan told me.'),
          E.nar("You look at him."),
          E.say('Noah', 'He did?'),
          E.say('Liam', 'Yeah. A week ago. He made me promise not to tell you he told me.'),
          E.say('Noah', 'That sounds like him.'),
          E.nar("Silence."),
          E.say('Liam', "You're really leaving?"),
          E.say('Noah', 'Yeah.'),
          E.say('Liam', 'When?'),
          E.say('Noah', 'August 31st.'),
          E.nar("He looks around the treehouse. At the drawing. At the dinosaur."),
          E.say('Liam', "That's soon."),
          E.say('Noah', 'I know.'),
          E.nar("He sits down next to you."),
          E.say('Liam', "You know what's weird?"),
          E.say('Noah', 'What?'),
          E.say('Liam', 'I always thought we\'d just keep doing this.'),
          E.say('Noah', 'Doing what?'),
          E.say('Liam', 'Hanging out. Going places. Being idiots.'),
          E.nar("You laugh. He does too, a little."),
          E.say('Liam', 'I never really thought about it ending.'),
          E.say('Noah', 'Me neither.'),
          E.nar("A long pause. Long enough that the birds start up again."),
          E.say('Liam', "I'm gonna miss you, man."),
          E.say('Noah', "I'm gonna miss you too."),
          E.nar("He looks at you."),
          E.say('Liam', "You better not forget us."),
          E.say('Noah', "I won't."),
          E.say('Liam', 'Good.'),
          E.nar("You stay up there until the light starts going soft."),
          E.fadeOut(1000), E.wait(750),
          E.scene('ch4_park')
        ]
      });
      E.spot(11, 9, 8, 1, {
        label: 'Look at the clearing',
        beats: [E.nar("Four flat stones in a circle. Somebody's old fire that never quite became a campfire.")]
      });
      E.spot(13, 15, 2, 2, {
        label: 'Read the handwritten sign',
        beats: [
          E.nar('A plank of wood with marker on it: "FORT. MEMBERS ONLY. THAT MEANS YOU, ETHAN."'),
          E.say('Liam', 'He kept trying to get in without the password.'),
          E.say('Noah', 'What was the password?'),
          E.say('Liam', 'It was "password." He still couldn\'t get it.')
        ]
      });
    },
    intro: [
      E.fadeIn(700),
      E.nar("The woods behind the school are smaller than they used to be, and mostly still there."),
      E.nar("At the top of the hill: the treehouse.")
    ]
  };

  /* ------------------------------------------------------------
     CH4 · SCENE 16 — THE FOUR FRIENDS
     ------------------------------------------------------------ */
  SCENES.ch4_park = {
    map: 'park', spawn: [19, 14], tint: 'golden',
    setup() {
      E.n('ethan', 16, 13, { name: 'Ethan' });
      E.n('maya', 21, 13, { name: 'Maya' });
      E.n('liam', 20, 15, { name: 'Liam' });
      E.spot(15, 14, 4, 1, {
        label: 'Sit with everyone',
        beats: [
          E.say('Ethan', 'So what are we doing for the rest of summer?'),
          E.say('Maya', "Something that doesn't involve you getting us kicked out of somewhere."),
          E.say('Ethan', 'That happened ONCE.'),
          E.say('Liam', 'Three times.'),
          E.say('Noah', 'Four.'),
          E.nar('Everyone laughs.'),
          E.say('Ethan', "You guys are terrible."),
          E.nar("You all sit there as the sun drops behind the trees and the streetlights come on, one by one, like somebody is walking home ahead of you."),
          E.say('Maya', 'One month.'),
          E.say('Liam', 'One month.'),
          E.fadeOut(1100), E.wait(700),
          E.card('Chapter Five', 'August', 2400),
          E.scene('ch5_bedroom')
        ]
      });
    },
    intro: [
      E.fadeIn(700),
      E.nar("Nobody says anything about the move. That's the deal, apparently. But everybody sits a little closer than they used to.")
    ]
  };

  /* ------------------------------------------------------------
     CH5 · SCENE 17 — THE LAST MONTH
     ------------------------------------------------------------ */
  SCENES.ch5_bedroom = {
    map: 'bedroom', spawn: [9, 9], tint: 'morning2',
    setup() {
      E.spot(12, 1, 2, 2, {
        label: 'Look at the calendar',
        beats: [
          E.nar("August. Three weeks and four days."),
          E.think("You can count it in weekends. There are three weekends left.")
        ]
      });
      E.spot(2, 1, 2, 2, {
        label: 'Look at the photograph',
        beats: [E.nar("Four kids on a front lawn. Still the same picture. Somehow it already feels like a photograph of a different life.")]
      });
      E.spot(9, 12, 2, 1, {
        label: 'Head to the park',
        beats: [
          E.nar("You grab your things and go, before you can think about it too much."),
          E.fadeOut(400), E.wait(420),
          E.scene('ch5_park')
        ]
      });
    },
    intro: [
      E.fadeIn(800),
      E.nar("August. The mornings are cooler now, and the light takes longer to reach the wall."),
      E.nar("The group chat has been going off since seven."),
      E.phone([
        { who: 'Ethan', text: 'one month left' },
        { who: 'Maya', text: "Don't remind us." },
        { who: 'Liam', text: 'We should do something.' },
        { who: 'Ethan', text: 'BIG SUMMER FINALE' },
        { who: 'Noah', text: "What does that even mean?", me: true },
        { who: 'Ethan', text: "You'll see." }
      ]),
      E.think("You will see. That's how it always works with him."),
      E.nar("You put the phone down and look at the photograph."),
      E.think("Three weekends. Okay. Three weekends is something.")
    ]
  };

  /* ------------------------------------------------------------
     CH5 · SCENE 18 — THE SUMMER DAY
     ------------------------------------------------------------ */
  SCENES.ch5_park = {
    map: 'park', spawn: [19, 15], tint: 'day',
    setup() {
      const done = { ethan: false, maya: false, liam: false, photo: false };
      let finished = false;

      const sit = E.spot(15, 13, 4, 1, {
        label: 'Sit with everyone',
        hidden: true,
        beats: [
          E.fadeOut(900), E.wait(500),
          E.scene('ch5_lake')
        ]
      });
      const check = () => {
        if (finished) return;
        const anyTalk = done.ethan && done.maya && done.liam;
        if (anyTalk) sit.hidden = false;
        if (anyTalk) E.setObjective('The afternoon is ending. Go sit with everyone');
      };

      E.n('ethan', 16, 13, {
        name: 'Ethan',
        beats: [
          E.say('Ethan', 'BIG SUMMER FINALE. I planned all of this.'),
          E.say('Noah', 'You planned a picnic on the grass.'),
          E.say('Ethan', 'I planned a picnic on the grass, and it is perfect, and nobody is allowed to say anything.'),
          E.nar("He flops down. Somewhere behind him, Liam is trying to explain the plot of a movie he's only seen half of."),
          E.say('Ethan', 'You better visit us.'),
          E.say('Noah', 'I will.'),
          E.say('Ethan', "And when you're back for like Thanksgiving or whatever, we're doing all of this again."),
          E.say('Noah', 'All of this?'),
          E.say('Ethan', "We'll make more."),
          E.nar("He says it like it's a threat."),
          E.do(() => { done.ethan = true; check(); })
        ]
      });
      E.n('maya', 21, 12, {
        name: 'Maya',
        beats: [
          E.say('Maya', "I printed the photo. The one from the lake."),
          E.say('Noah', "You what?"),
          E.say('Maya', "There's a place on Maple that does it while you wait. The kid behind the counter asked if it's for a card."),
          E.say('Noah', 'What did you say?'),
          E.say('Maya', 'I said yes.'),
          E.nar("She hands you something small and flat, and won't look at you when you take it."),
          E.say('Maya', "And don't disappear after you move. I'll be annoying about it."),
          E.say('Noah', "I know you will."),
          E.say('Maya', "I'm serious. Texts. Real ones. Not just a heart emoji twice a year."),
          E.say('Noah', 'Okay.'),
          E.say('Maya', 'Promise.'),
          E.say('Noah', 'Promise.'),
          E.do(() => { done.maya = true; check(); })
        ]
      });
      E.n('liam', 20, 14, {
        name: 'Liam',
        beats: [
          E.say('Liam', "We should keep the group chat alive."),
          E.say('Ethan', 'Obviously.'),
          E.say('Liam', 'I mean after.'),
          E.nar("He says it quietly. Maya doesn't look up. Ethan pretends to be very busy with a bottle cap."),
          E.say('Liam', "I'm going to be honest. I don't think it's going to feel the same."),
          E.say('Noah', "It's not like I'm dying, Liam."),
          E.say('Liam', 'I know. I know.'),
          E.nar("A pause."),
          E.say('Liam', "It's just going to be different. That's all I'm saying."),
          E.say('Noah', "Different isn't always worse."),
          E.say('Liam', 'No. Not always.'),
          E.nar("He knocks your shoulder with his, once, gently."),
          E.say('Liam', "I'm bringing you a dinosaur. The one from the treehouse."),
          E.say('Noah', 'I get the dinosaur?'),
          E.say('Liam', 'You get the dinosaur.'),
          E.do(() => { done.liam = true; check(); })
        ]
      });

      E.spot(31, 5, 4, 3, {
        label: 'Shoot hoops',
        fn: () => {
          E.startBasketball(score => {
            E.runScript([
              E.say('Ethan', score >= 3 ? 'Rusty.' : 'Not rusty. Better than yesterday. Imagine that.'),
              E.say('Noah', 'You were the one who was rusty.'),
              E.say('Ethan', "I'm letting you win. It's a goodbye gift.")
            ]);
          });
        }
      });
      E.spot(8, 14, 3, 2, {
        label: 'Buy snacks',
        beats: [
          E.say('Maya', 'Noah. Grape soda.'),
          E.say('Noah', "I'm not predictable."),
          E.say('Ethan', 'You are the most predictable man I have ever met.'),
          E.nar("You buy four of them. The grape one is for you.")
        ]
      });
      E.spot(3, 9, 6, 2, {
        label: 'Walk through the flowers',
        beats: [E.nar("The town plants these every year and they come up every year whether anyone notices or not.")]
      });
      E.spot(13, 8, 3, 2, {
        label: 'Take a photograph',
        once: true,
        beats: [
          E.flash(),
          E.say('Maya', 'Let me see that.'),
          E.say('Noah', 'It came out blurry.'),
          E.say('Maya', "It's perfect."),
          E.do(() => {
            E.state.flags.photoTaken = true;
            E.setObjective('The afternoon is ending. Go sit with everyone');
          })
        ]
      });
    },
    intro: [
      E.fadeIn(700),
      E.nar("Saturday. All of you, all day, no plans beyond the next hour."),
      E.say('Ethan', 'Okay. Rules of the finale.'),
      E.say('Noah', 'There are rules?'),
      E.say('Ethan', 'Rule one. Nobody is sad.'),
      E.nar("Liam looks at the ground. Maya looks at Liam."),
      E.say('Ethan', "Rule two. If you're sad, you're not allowed to tell anyone."),
      E.say('Maya', 'Ethan.'),
      E.say('Ethan', 'What! It\'s a joke.'),
      E.nar("It isn't, exactly. You all know it isn't."),
      E.obj('Spend the whole day with everyone')
    ]
  };

  /* ------------------------------------------------------------
     CH5 · SCENE 19 — THE LAST SUNSET
     ------------------------------------------------------------ */
  SCENES.ch5_lake = {
    map: 'lake', spawn: [16, 8], tint: 'golden',
    setup() {
      E.n('ethan', 15, 11, { name: 'Ethan' });
      E.n('maya', 17, 10, { name: 'Maya' });
      E.n('liam', 18, 11, { name: 'Liam' });
      E.spot(15, 9, 5, 3, {
        label: 'Sit together',
        beats: [
          E.nar("The four of you sit on the dock with your feet hanging over the side. The water has the sky in it."),
          E.nar("Nobody talks for a while."),
          E.say('Ethan', 'This summer went by fast.'),
          E.say('Maya', 'Too fast.'),
          E.say('Liam', 'Yeah.'),
          E.say('Noah', 'I wish we had more time.'),
          E.nar("Ethan looks at you."),
          E.say('Ethan', 'We still have some.'),
          E.say('Noah', 'I know.'),
          E.nar("Maya takes out her phone."),
          E.say('Maya', 'One last picture?'),
          E.say('Ethan', 'Obviously.'),
          E.say('Liam', 'Only if I get to stand at the back.'),
          E.say('Ethan', "You're already at the back, you're enormous."),
          E.flash(),
          E.nar("Four of you, sitting on a dock, sunset behind. Nobody is looking at the camera."),
          E.tint('dusk'),
          E.nar("The light goes down behind the trees. The water goes gray, then purple, then almost black."),
          E.say('Maya', 'Text us when you get there.'),
          E.say('Noah', "I will."),
          E.say('Liam', 'And come back at some point. For Thanksgiving. Ethan already invited you.'),
          E.say('Ethan', "I'm not doing Thanksgiving without my guy."),
          E.say('Noah', "I'll come back."),
          E.nar("And you mean it, the way you mean things at seventeen — completely, and without knowing exactly what you're promising."),
          E.fadeOut(1400), E.wait(900),
          E.card('August 31', 'moving day', 2600),
          E.scene('final_room')
        ]
      });
    },
    intro: [
      E.fadeIn(800),
      E.nar("7:45 PM. The last sunset of the summer, or the last one that counts."),
      E.nar("The drive out is quiet. Everyone already knows where you're going.")
    ]
  };

  /* ------------------------------------------------------------
     FINAL · SCENE 20 — MOVING DAY
     ------------------------------------------------------------ */
  SCENES.final_room = {
    map: 'bedroom', spawn: [9, 9], tint: 'morning',
    decor: [
      ['windowIn', 6, 1], ['calendar', 12, 1],
      ['boxTall', 2, 3], ['box', 4, 6], ['box', 15, 5], ['boxTall', 17, 8],
      ['doorIn', 9, 12]
    ],
    setup() {
      E.spot(6, 1, 3, 2, {
        label: 'Look out the window',
        beats: [
          E.nar("The same street. The same two trees. Somebody's dog doing its morning lap of the same lawn."),
          E.think("I'm really leaving."),
          E.say('Noah', "I'm really leaving."),
          E.nar("Saying it out loud in an empty room makes it true.")
        ]
      });
      E.spot(12, 1, 2, 2, {
        label: 'Look at the calendar',
        beats: [E.nar("August 31st, circled in pen that has been on this wall since June."), E.think("Two months. Exactly two months.")]
      });
      E.spot(2, 3, 2, 2, {
        label: 'Look at the boxes',
        beats: [E.nar("Everything you own is written on the side of a box in your dad's handwriting. BEDROOM 1. BEDROOM 1. BEDROOM 1.")]
      });
      E.spot(9, 12, 2, 1, {
        label: 'Go downstairs',
        beats: [
          E.sfx('door'), E.fadeOut(400), E.wait(440),
          E.scene('final_house')
        ]
      });
    },
    intro: [
      E.fadeIn(900),
      E.nar("8:00 AM. The house is full of boxes and it doesn't make a sound."),
      E.nar("Your room is a box too, now. Even the bed is gone. The carpet has a lighter square where it used to be."),
      E.nar("Your mother's voice comes up the stairs, the way it always has."),
      E.say('Mom', "Noah! We're ready!"),
      E.say('Noah', 'Coming!'),
      E.think("One last look. That's all."),
      E.obj('Take one last look at your room')
    ]
  };

  SCENES.final_house = {
    map: 'house', spawn: [11, 13], tint: 'morning',
    decor: [
      ['boxTall', 2, 2], ['box', 3, 4], ['box', 18, 2], ['boxTall', 20, 4],
      ['box', 6, 8], ['boxTall', 14, 8], ['box', 9, 10], ['doorIn', 11, 14]
    ],
    setup() {
      E.n('mom', 9, 10, { name: 'Mom' });
      E.n('dad', 13, 12, { name: 'Dad' });
      E.spot(11, 14, 2, 1, {
        label: 'Walk outside',
        beats: [
          E.sfx('door'), E.fadeOut(600), E.wait(620),
          E.scene('final_goodbye')
        ]
      });
    },
    intro: [
      E.fadeIn(700),
      E.say('Dad', 'Ready?'),
      E.say('Noah', 'Yeah.'),
      E.nar("Your dad is carrying the last box, the one with a corner crushed in. He looks tired and happy at the same time, which is not a combination you know what to do with."),
      E.say('Mom', "You can put your backpack in the back seat. We'll be fine."),
      E.obj('Go outside')
    ]
  };

  /* ------------------------------------------------------------
     FINAL · SCENE 21 — THE GOODBYE
     ------------------------------------------------------------ */
  SCENES.final_goodbye = {
    map: 'yard', spawn: [9, 8], tint: 'morning',
    setup() {
      E.n('ethan', 7, 9, { name: 'Ethan' });
      E.n('maya', 10, 9, { name: 'Maya' });
      E.n('liam', 12, 9, { name: 'Liam' });
      E.spot(7, 9, 7, 2, {
        label: 'Say goodbye',
        beats: goodbye()
      });
      function goodbye() {
        return [
          E.say('Noah', 'You guys came?'),
          E.say('Ethan', 'Obviously.'),
          E.say('Maya', "You didn't think we'd let you leave without saying goodbye, did you?"),
          E.say('Liam', 'We brought something.'),
          E.nar("Ethan hands you a photograph. It's the four of you from the beginning of summer, standing in the park with the sun in your eyes."),
          E.nar("On the back, in three different sets of handwriting: Don't forget us."),
          E.say('Noah', "I won't."),
          E.say('Ethan', 'You better.'),
          E.nar("Maya hugs you. She doesn't say anything, because she already said all of it at the lake."),
          E.say('Maya', 'Take care of yourself, okay?'),
          E.say('Noah', 'You too.'),
          E.nar("Liam approaches. He has the plastic dinosaur in his hoodie pocket and he pushes it into your hand and looks away."),
          E.say('Liam', 'See you around, man.'),
          E.say('Noah', 'Yeah. See you.'),
          E.nar("Ethan grabs you and hugs you hard enough to hurt."),
          E.say('Ethan', "This isn't the end, idiot."),
          E.nar("You laugh, and it comes out wrong, and none of them mention it."),
          E.say('Noah', 'I know.'),
          E.say('Mom', 'Noah! We have to go!'),
          E.nar("You get in the car. The window is warm."),
          E.fadeOut(1000), E.wait(600),
          E.scene('final_drive')
        ];
      }
    },
    intro: [
      E.fadeIn(800),
      E.nar("The front door opens on a morning that is too bright and too normal."),
      E.nar("They're standing on the front lawn. All three of them. Like they planned it.")
    ]
  };

  /* ------------------------------------------------------------
     FINAL · SCENE 22-23 — THE DRIVE / THE END
     ------------------------------------------------------------ */
  SCENES.final_drive = {
    map: 'yard', spawn: [9, 8], tint: 'morning',
    setup() { },
    intro: [
      E.fadeOut(1),
      E.wait(400),
      E.fadeIn(900),
      E.car(4200, 'the community park', .8),
      E.car(3600, 'the corner store', .9),
      E.car(3800, 'the basketball court', 1.0),
      E.car(3600, 'the elementary school', .9),
      E.car(4200, 'the turn before the lake', .7),
      E.car(3000, '', .5),
      E.phone([
        { who: 'Ethan', text: 'miss u already bro' },
        { who: 'Maya', text: 'Text us when you get there.' },
        { who: 'Liam', text: 'Safe travels.' },
        { who: 'Noah', text: 'Love you guys. See you soon.', me: true }
      ]),
      E.car(2600, '', .4),
      E.fadeOut(1600), E.wait(1000),
      E.card('Some summers end.', 'Some friendships stay.', 3800),
      E.card('Passing Summer', 'thank you for playing', 3000),
      E.end()
    ]
  };
})();
