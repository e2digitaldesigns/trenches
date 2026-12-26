# Plan: finishing the crew dossier

**Status:** all four steps are built, and [systems/rival-crews.md](../systems/rival-crews.md) says how they work. This is what's left: two rule changes, two screen fixes, and the step 4 numbers. iCon decided these on December 26, 2026, after playing steps 2 and 3 but not step 4. Nothing here is built. Lines marked *(suggested)* haven't been agreed to yet.

## Build these

### 1. Every boss has his own price

**Why:** asking a boss to work for you costs exactly five weeks of what his crew makes, and peace costs exactly two. Divide, and you have the real number for free. Fake numbers always come in under the real one, so looking at the price catches a boss who's feeding you every time.

**What changes:**

- Each boss wants somewhere from **3.5 to 6.5 weeks** of what they make to come work for you. It's still five on average.
- Peace moves with it, from **1.4 to 2.6 weeks**. A boss who's expensive to bring in is just as expensive to make peace with.
- It's rolled once for each crew and never changes, so asking twice tells you nothing new.
- You never see how many weeks it is. Their profile says every boss has his own idea of what he's worth *(suggested)*, so you know the price is only a hint.
- In a game that's already going, every crew gets its roll when the save is updated *(suggested)*.

**What it does to fake numbers:** the price alone proves one is fake about 58% of the time, instead of every time. The rest of the time, you need somebody else's word.

**What it doesn't do:** the price still goes down when you hurt them, your consigliere's discounts still come off it, and you still keep your money if the boss says no.

### 2. Paying a runner is fast, and a guard is slow

**Why:** today you hear every 4 days either way. A guard is right more often, keeps the runner safer and costs far less, so there's no reason to pay if you have one to spare.

| | Pay them | Protect them |
| --- | --- | --- |
| **You hear, today** | Every 4 days | Every 4 days |
| **You hear, after this** | **Every 2 days** | **Every 7 days** |
| **Cost** | $5,000 to $50,000 each time | The guard's pay: about $1,200 a day for a weak one, $2,600 for an average one |
| **Chance their boss has found out after two weeks** | 44% | 23% with a weak guard, 14% with an average one |

- **Paying:** the day after they talk, you can pay them again, and you hear the day after that. It's for a war, when every fight you win makes what you knew useless.
- **Protecting:** the first time is still the next day, then once a week. Taking the guard off and putting them back doesn't make it faster.

**What it doesn't do:** it doesn't change the price, how often they're right, or the chance a day that their boss finds out. Somebody your people know works the same way, with the same days.

### 3. The Buy button covers the drug prices

**When:** the drug column gets too narrow for the name, the price and two buttons in one row.

- **With a consigliere:** windows from 1241 to about 1440 wide. At 1280, only the first two characters or so of a price show.
- **Without one:** 1081 to about 1100 wide.

**The fix:** when the column is that narrow, Buy and Sell go under the price, the way they do on a phone. It goes by the width of the column, not the window, so it fixes both. At 1280 the drug list gets about 210 pixels longer. Wide windows don't change.

### 4. The top buttons cover the title on a phone

**When:** mostly in endless games, which have a third button, End game.

- **Endless:** up to about 480 wide, and again from 521 to about 560.
- **30 days:** only on the smallest phones, about 360 wide or less.

**The fix:** on small screens the title and the day go under the buttons. All three buttons stay where they are, and the top of the page stays the same height. The office and Wall Street have the same buttons, so they get the same fix.

## Staying the way it is

- **Connections and money on the street.** With five people, the best-connected one is usually around 87, so a serious offer is right about 82% of the time instead of 75%. That's fine: Rusk and a paid runner are right 80% of the time for half the price, so at 75% a serious offer would be the worst deal of the three.
- **Every number Claude picked for step 3,** except how often runners talk, which is above. iCon agreed to them, and they're in [Talking to one of their runners](../systems/rival-crews.md#talking-to-one-of-their-runners).

## Step 4 numbers to settle after playing

All of these are in the game, and all are *(suggested)*. The numbers are in [Somebody who knows somebody](../systems/rival-crews.md#somebody-who-knows-somebody), so they aren't repeated here. Keep each one unless playing says otherwise:

| What Claude picked | Watch for |
| --- | --- |
| How likely your people are to know somebody, and how often it's where they grew up *(suggested)* | Do you have one or two with a crew of ten? Too many, and nobody needs to send a guard |
| How much better their answers are *(suggested)* | Is a paid brother too good? He's as good as the best money on the street, for a quarter of what that costs before Connections. After change 2, you'd hear from him every 2 days |
| How often they start asking about you *(suggested)* | Do you ever think about telling somebody to stay away? If not, it's too rare |
| What that does in a war *(suggested)* | Do you notice that crew coming for you more often? |
| The loyalty a runner loses *(suggested)* | Does it make you think twice, or do you do it anyway? |
| How likely your consigliere is to have a source of his own *(suggested)* | Is his Connections rating ever why you pick him? |

## What to build first

1. **The boss's price and the runner timing, together** *(suggested)*. Both change the rules, so the rules version only goes up once. The price matters most, because until it's fixed, fake numbers can't fool anybody who looks at it.
2. **The two screen fixes** *(suggested)*. They're small and don't touch the rules.
3. **Play step 4,** then settle the table above.

When something here is built, describe it in [systems/rival-crews.md](../systems/rival-crews.md) and take it out. When it's all done, this file can go.
