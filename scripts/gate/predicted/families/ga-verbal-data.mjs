/*
  The written items of the verbal aptitude families (ga-verbal.mjs).
  One block per item, separated by a blank line:
    first lines   the sentence, analogy or passage
    ? …           what decides the answer (the first solution step)
    + option = reason it is right
    - option = reason it is wrong        (three of these)
  Sentence ordering has its own shape: the sentences in the right order, with
  "> …" between two of them saying why {b} must come after {a}.
*/

/* ── One word, chosen by meaning ── */
export const WORDS = String.raw`
The bridge looked fragile, but engineers who tested it found it surprisingly ______.
? "But" and "surprisingly" signal a contrast with "fragile" (easily broken).
+ sturdy = "Sturdy" means strong and not easily damaged, the opposite of "fragile".
- brittle = "Brittle" means likely to snap, so it repeats "fragile" instead of contrasting with it.
- ornate = "Ornate" means richly decorated. It says nothing about strength.
- narrow = "Narrow" describes width, not strength, so there is no contrast with "fragile".

The witness gave such a ______ account of the accident that the investigators could reconstruct every second of it.
? The result clause says every second could be reconstructed, so the account must have been full of exact detail.
+ meticulous = A meticulous account is careful about every detail, which makes the reconstruction possible.
- cursory = "Cursory" means hasty and superficial. It would leave gaps.
- ambiguous = An ambiguous account allows several readings, so it could not fix every second.
- emotional = Emotion does not explain why every second could be reconstructed.

The new filter does not remove the noise completely; it merely ______ it to a tolerable level.
? "Does not remove completely" and "to a tolerable level" ask for a verb that means making less.
+ attenuates = "Attenuates" means reduces in strength, which fits "to a tolerable level".
- amplifies = "Amplifies" means makes stronger, the opposite of what a filter does here.
- eliminates = "Eliminates" contradicts "does not remove the noise completely".
- detects = Detecting noise does not bring it to any level.

The committee could not reach a decision because its members held ______ views on the matter.
? "Could not reach a decision because" asks for a word that describes disagreement.
+ divergent = "Divergent" means moving apart or different, which explains why no decision was reached.
- unanimous = Unanimous means fully agreed, which would have made a decision easy.
- identical = Identical views would lead to a quick decision.
- concurring = "Concurring" means agreeing, so it cannot explain the failure to decide.

Although the lecture was meant for beginners, its heavy use of technical terms made it ______ to most of them.
? "Although" sets up a contrast: a beginners' lecture that beginners could not follow.
+ incomprehensible = It means impossible to understand, the expected effect of heavy technical language on beginners.
- accessible = "Accessible" means easy to follow. That would not contrast with "meant for beginners".
- lucid = "Lucid" means clear, the opposite of the effect of too many technical terms.
- indispensable = "Indispensable" means absolutely necessary. Technical terms do not make a lecture necessary.

Rainfall in this region is so ______ that farmers cannot plan their sowing dates from one year to the next.
? If dates cannot be planned from year to year, the rainfall must be irregular.
+ erratic = "Erratic" means irregular and hard to predict, which is why planning fails.
- abundant = Plentiful rain could still arrive on time every year, so it does not explain the difficulty.
- consistent = Consistent rain would make planning easy.
- seasonal = Seasonal rain returns at a known time of year, which helps planning.

The scientist was praised for her ______: she reported even the results that went against her own theory.
? The part after the colon explains the word: she reported unfavourable results honestly.
+ integrity = Integrity is honesty and firm principle, shown by reporting unwelcome results.
- ingenuity = Ingenuity is cleverness in inventing things. The colon explains honesty, not cleverness.
- persistence = Persistence means not giving up. Reporting contrary results does not show that.
- eloquence = Eloquence is skill in speaking, which is not what the explanation describes.

The museum has decided to ______ entry fees for students, so they can now visit without paying.
? "Without paying" shows that the fee is not charged at all.
+ waive = To waive a fee is to choose not to collect it.
- wave = "Wave" sounds the same but means to move the hand to and fro.
- raise = A higher fee would not let students visit without paying.
- levy = To levy a fee is to impose it, the opposite of what is needed.

The heavy rain did not ______ the rescue team, who carried on through the night.
? The team "carried on", so the rain failed to discourage them.
+ deter = To deter is to discourage from acting. The rain did not do so.
- defer = To defer is to postpone something. One defers an event, not a team.
- infer = To infer is to conclude from evidence. Rain cannot infer.
- refer = To refer is to direct someone to a source or to mention something. Rain does not refer a team.

His apology seemed ______; he smiled while reading it from a sheet that someone else had written.
? Smiling and reading another person's words show that he did not mean the apology.
+ insincere = "Insincere" means not genuinely felt, exactly what the two details show.
- heartfelt = "Heartfelt" means deeply sincere, the opposite of what the details show.
- spontaneous = A spontaneous apology is unplanned, but this one was written in advance.
- belated = "Belated" means late. Nothing in the sentence mentions time.

The two reports are not merely similar; they are practically ______.
? "Not merely similar" asks for a word that is stronger than "similar" in the same direction.
+ identical = "Identical" means exactly the same, a step beyond "similar".
- comparable = "Comparable" is no stronger than "similar", so "not merely" loses its point.
- distinct = "Distinct" means different, the opposite direction.
- lengthy = Length has nothing to do with the degree of similarity.

The old map was so ______ that the names of the smaller villages could no longer be read.
? Names that can "no longer" be read must have lost their colour or clarity with time.
+ faded = Faded ink is pale and unclear, so small names cannot be read.
- detailed = A detailed map would show the small names clearly.
- accurate = Accuracy does not make the names unreadable.
- valuable = The price or worth of a map does not affect whether it can be read.

A good summary is ______: it says everything that matters in very few words.
? The words after the colon define the blank: complete, yet in few words.
+ concise = "Concise" means brief but complete.
- verbose = "Verbose" means using too many words.
- vague = A vague summary leaves out exactly what matters.
- exhaustive = "Exhaustive" means covering every detail, which would need many words.

The medicine gives only ______ relief; the pain returns within an hour.
? "The pain returns within an hour" shows that the relief is short-lived.
+ temporary = Temporary relief lasts for a limited time, as the second clause says.
- permanent = Permanent relief would mean that the pain does not return.
- complete = "Complete" describes how much relief there is, not how long it lasts, and "only complete" is illogical.
- gradual = "Gradual" describes how slowly relief comes, not that the pain returns.

Critics who had earlier dismissed the film as dull were forced to ______ their opinion after it won five awards.
? The awards went against their earlier opinion, so the critics had to change it.
+ revise = To revise an opinion is to change it in the light of new facts.
- reinforce = To reinforce is to strengthen. The awards weakened their view.
- devise = To devise is to invent a plan or method. They already had an opinion.
- reiterate = To reiterate is to repeat. No one is "forced" by contrary evidence to repeat an opinion.

The company's profits rose in spite of the ______ economic conditions that ruined many of its rivals.
? "In spite of" and "ruined many of its rivals" show that the conditions were bad.
+ adverse = "Adverse" means unfavourable or harmful.
- averse = "Averse" describes a person who dislikes something, as in "averse to risk". Conditions cannot be averse.
- favourable = Favourable conditions would not ruin rivals, and "in spite of" would make no sense.
- stable = Stable conditions would not ruin many companies.

Drinking water that contains lead can have a serious ______ on a child's growth.
? The blank follows "a serious" and must be a noun that means result.
+ effect = "Effect" is the noun that means result, as in "have an effect on".
- affect = "Affect" is normally the verb meaning to influence. A noun is needed here.
- effort = An effort is an attempt. Water does not make an attempt.
- defect = One says "a defect in" something. "Have a defect on" is not idiomatic.

The speaker's argument was so ______ that even her strongest opponents changed their minds.
? If the strongest opponents changed their minds, the argument must have been very convincing.
+ compelling = A compelling argument is powerful and hard to resist.
- compulsory = "Compulsory" means required by a rule. An argument is not required.
- tenuous = A tenuous argument is weak and would convince nobody.
- impartial = "Impartial" means not taking sides, which does not explain why opponents were won over.

The museum's oldest manuscript is kept in a sealed case because its pages are extremely ______.
? A sealed case protects something that is easily damaged.
+ delicate = Delicate pages are easily damaged, so they need protection.
- durable = Durable pages would not need a sealed case.
- legible = "Legible" means readable. That is no reason to seal the pages away.
- illustrated = Pictures on a page do not by themselves explain the need for a sealed case.

The data collected last year had become ______, so the team carried out a fresh survey.
? "So the team carried out a fresh survey" shows that the old data was no longer useful.
+ obsolete = "Obsolete" means out of date and no longer useful.
- reliable = Reliable data would not need to be replaced.
- absolute = "Absolute" means total or not relative. It gives no reason for a new survey.
- abundant = Having plenty of data is not a reason to collect it again.

The guide spoke in a low voice so as not to ______ the nesting birds.
? "So as not to" introduces something unwanted that a loud voice would cause.
+ disturb = A loud voice would disturb birds on their nests.
- attract = A loud voice does not attract nesting birds.
- observe = The visitors came to observe the birds. The guide would not try to avoid that.
- imitate = Speaking softly has nothing to do with avoiding imitation.

The city's water supply is limited, so residents have been asked to use it ______.
? A limited supply calls for careful use in small amounts.
+ sparingly = "Sparingly" means in small, careful amounts.
- lavishly = "Lavishly" means in large, generous amounts.
- seemingly = "Seemingly" means apparently. It does not describe an amount of use.
- rarely = People need water every day, so asking them to use it seldom is not sensible.

The inventor's first machine was ______, but it proved that the idea worked and later versions were far more refined.
? "Later versions were far more refined" tells us that the first one was rough.
+ crude = "Crude" means rough and simply made, the opposite of "refined".
- elegant = An elegant machine would already be refined.
- crucial = "Crucial" means very important, which does not contrast with "refined".
- sophisticated = "Sophisticated" means advanced and complex, close to "refined".

The accountant noticed a ______ between the amount in the ledger and the cash in the box.
? The ledger and the cash are compared, and "noticed" suggests that they did not match.
+ discrepancy = A discrepancy is a difference between two things that should agree.
- discretion = Discretion is good judgement or the freedom to decide. It cannot lie between two amounts.
- resemblance = A resemblance is a likeness in looks. Amounts match or do not match.
- transaction = A transaction is a deal between people, not between an amount and a box of cash.

The teacher asked us to ______ the main idea of each paragraph from the examples that support it.
? "From the examples" shows that the idea has to be separated from other material.
+ distinguish = To distinguish one thing from another is to recognise it as different.
- extinguish = To extinguish is to put out a fire or a light.
- distribute = To distribute is to hand out to several people. An idea is not handed out here.
- combine = One combines something "with" another thing, not "from" it.

Since the instructions were ______, every participant interpreted them in a different way.
? Many different interpretations are possible only if the instructions had more than one meaning.
+ ambiguous = "Ambiguous" means having more than one possible meaning.
- explicit = Explicit instructions are clear and leave no room for interpretation.
- ambitious = "Ambitious" means aiming high. It does not explain the different readings.
- identical = That everyone got the same instructions does not explain why they read them differently.

The desert plant has long roots that enable it to ______ months without rain.
? The plant lives through a hard period because of its long roots.
+ survive = To survive months without rain is to stay alive through them.
- revive = To revive is to bring back to life. A plant does not revive months.
- hasten = To hasten is to speed up. Roots cannot make months pass faster.
- prevent = Roots cannot stop dry months from occurring.

The minister's remarks were taken out of ______, which gave readers a false impression.
? The set phrase "taken out of ______" describes words quoted without what surrounds them.
+ context = Words taken out of context are quoted without the surrounding text that explains them.
- contest = A contest is a competition. The phrase does not exist with this meaning.
- content = Content is what something contains. "Taken out of content" is not an idiom.
- contact = "Out of contact" means unable to communicate, which does not apply to remarks.

Far from being ______ by the failure of her first experiment, she began planning the next one that very evening.
? "Far from being" introduces the opposite of what happened. She acted with energy at once.
+ discouraged = She was the opposite of discouraged, because she started again the same evening.
- encouraged = "Far from being encouraged" would mean that she lost heart, but she began again at once.
- inspired = "Far from being inspired" also points to loss of interest, which the second part denies.
- motivated = "Far from being motivated" contradicts her immediate planning.

Antibiotics are effective against bacteria but are ______ against viruses.
? "But" requires the opposite of "effective".
+ useless = "Useless" is the opposite of "effective", and antibiotics do not act on viruses.
- potent = "Potent" means powerful, so there would be no contrast.
- harmful = "Harmful against viruses" would mean that they damage viruses, which removes the contrast.
- immune = One is immune "to" something, and the word describes the attacked body, not the medicine.

The river, usually a gentle stream, turned into a ______ after three days of heavy rain.
? "Usually a gentle stream" is contrasted with what the river became.
+ torrent = A torrent is a strong, fast rush of water, the opposite of a gentle stream.
- trickle = A trickle is even weaker than a stream. Heavy rain would not produce it.
- current = Every flowing stream has a current already, so nothing would have changed.
- torment = "Torment" means severe suffering. It looks like "torrent" but does not fit a river.

The lawyer pointed out that the evidence was purely ______, since nobody had actually seen the accused near the building.
? With no direct witness, the evidence only suggests guilt through surrounding facts.
+ circumstantial = Circumstantial evidence points to a conclusion indirectly, without a direct witness.
- conclusive = Conclusive evidence settles the matter. The missing witness shows that it does not.
- ceremonial = "Ceremonial" relates to formal events, not to evidence.
- visual = Visual evidence would come from someone who saw the event, but nobody did.

The library offers a wide ______ of journals, from physics to poetry.
? "A wide ______ of" with "from physics to poetry" calls for a word meaning variety.
+ range = "A wide range of" is the fixed expression for a large variety.
- rage = "Rage" means anger. It only looks like "range".
- degree = "Degree" measures extent, as in "a high degree of skill". It does not count journals.
- length = A length describes a measured distance, not variety.

The professor's explanation was so clear that it ______ all our doubts.
? A clear explanation removes doubts.
+ dispelled = To dispel doubts is to make them disappear.
- raised = To raise doubts is to create them, which a clear explanation would not do.
- displayed = To display doubts is to show them. An explanation does not display the listeners' doubts.
- confirmed = To confirm doubts is to prove them right, which does not follow from clarity.

The new policy was introduced in a ______ manner, one department at a time over two years.
? "One department at a time over two years" describes a step-by-step process.
+ phased = "Phased" means carried out in planned stages.
- abrupt = An abrupt change happens suddenly, not over two years.
- fazed = "Fazed" sounds the same but means disturbed or worried.
- simultaneous = "Simultaneous" means all at the same time, the opposite of one at a time.

Because the two species compete for the same food, an increase in one usually leads to a ______ in the other.
? The two compete, so when one gains the other must lose.
+ decline = A decline is a fall in number, the natural result of competition for food.
- surge = A surge is a sudden rise. A competitor would not benefit in this way.
- recline = "Recline" is a verb meaning to lean back. It does not name a fall in number.
- balance = "Lead to a balance in the other" is not meaningful, since a balance needs both species.

The judge's remarks were ______ to the case and were therefore removed from the final record.
? The remarks were removed, so they had no connection with the case.
+ irrelevant = "Irrelevant to" means not connected with, a good reason for removal.
- pertinent = "Pertinent to" means relevant to, so the remarks would have been kept.
- irreverent = "Irreverent" means disrespectful. It is not normally followed by "to the case" and does not match the reason.
- essential = Essential remarks would not be removed.

Her calm voice on the phone ______ the panic she was actually feeling.
? "Actually" shows that the outside and the inside were different, so the voice hid the truth.
+ belied = To belie is to give a false impression of something. Her calm voice hid her panic.
- betrayed = To betray a feeling is to reveal it. A calm voice does not reveal panic.
- reflected = A calm voice cannot reflect panic.
- aggravated = To aggravate is to make worse. Nothing suggests that her calm voice made the panic worse.

The village has no doctor, and the nearest hospital is forty kilometres away, so even a minor injury can have ______ consequences.
? "Even a minor injury" is contrasted with the size of the consequences.
+ grave = "Grave" means very serious, which contrasts with "minor".
- trivial = "Trivial" means unimportant. "Even a minor injury" would then show no contrast.
- gradual = The point is how serious the results are, not how slowly they appear.
- imaginary = Distance from a hospital leads to real consequences, not imagined ones.

The author's style is ______: he never uses a long word where a short one will do, and he leaves out every ornament.
? The colon explains the word: short words and no decoration.
+ austere = An austere style is plain and without decoration.
- florid = A florid style is full of ornament.
- pompous = A pompous style uses grand words to impress.
- obscure = An obscure style is hard to understand. Short words make a text easier.
`

/* ── Prepositions and phrasal verbs ── */
export const PREPS = String.raw`
The train had been standing ______ the platform ______ half an hour when the signal finally changed.
? The first blank gives a position, the second a length of time.
+ at / for = "At the platform" gives the position, and "for" goes with a length of time.
- at / since = "Since" needs a starting point such as "noon". "Half an hour" is a length of time.
- in / for = A train stands at a platform, not in it.
- on / since = A train stands beside a platform, not on it, and "since" does not go with a length of time.

The results of the experiment were consistent ______ the theory, but they differed ______ those of earlier studies.
? Each adjective or verb has its own fixed preposition: "consistent" and "differ".
+ with / from = The fixed forms are "consistent with" and "differ from".
- to / with = "Consistent to" is not standard, and "differ with" means to disagree with a person.
- with / than = "Consistent with" is right, but the verb "differ" is not followed by "than".
- for / from = "Consistent for the theory" does not express agreement with it.

She congratulated him ______ his promotion and thanked him ______ his advice.
? "Congratulate" and "thank" each take a fixed preposition before the reason.
+ on / for = One congratulates a person on something and thanks a person for something.
- for / on = The two prepositions are exchanged. "Thanked him on" is wrong.
- at / for = "Congratulated him at his promotion" is not standard English.
- on / with = "Thanked him with his advice" would mean that the advice was the means of thanking.

The proposal was turned ______ because it did not go ______ the needs of small farmers.
? "Turn ____" must mean reject, and "go ____" must mean examine.
+ down / into = "Turn down" means reject, and "go into" means examine in detail.
- up / into = "Turned up" means appeared or was found, which gives no sense with "because".
- down / off = "Go off" means explode, spoil or leave. It does not mean examine.
- over / out = "Turned over" means handed to someone else, and "go out the needs" is not grammatical.

The ladder was leaning ______ the wall, and a cat was sitting ______ it, sheltered from the rain.
? "Leaning" needs the surface that supports, and "sheltered" shows that the cat was covered.
+ against / under = A ladder leans against a wall, and a place under it gives shelter.
- against / above = A cat above the ladder would not be sheltered by it.
- upon / over = "Over it" places the cat higher than the ladder, with no shelter.
- into / under = A ladder leans against a wall, not into it.

Please hand ______ your answer sheets before you go ______ of the hall.
? "Hand ____" must mean submit, and "go ____ of" must mean leave.
+ in / out = "Hand in" means submit, and "go out of" means leave.
- out / in = "Hand out" means distribute, and "go in of" is not English.
- over / off = "Go off of the hall" is not standard English for leaving a room.
- on / out = "Hand on" means pass to the next person. Answer sheets are submitted.

The prize money was divided equally ______ the four winners, and nothing was left ______ for the runner-up.
? Four people share the money, and "left ____" must mean remaining.
+ among / over = "Among" is used for a group of more than two sharing something, and "left over" means remaining.
- among / off = "Left off" means stopped or omitted from a list, not remaining.
- into / over = "Divided into the four winners" would mean that the money turned into the winners.
- across / out = "Left out" means omitted. Money is not omitted for a runner-up.

He insisted ______ paying the bill, although I had offered to share it ______ him.
? "Insist" and "share" each take a fixed preposition.
+ on / with = The fixed forms are "insist on doing" and "share with a person".
- for / with = "Insist for" is not standard English.
- on / to = One shares something with a person, not to a person.
- in / between = "Insist in" is wrong, and "between him" needs two people.

The meeting has been put ______ to Friday because the chairperson has come ______ with a fever.
? A later day shows postponement, and "come ____ with" must mean fall ill.
+ off / down = "Put off" means postpone, and "come down with" means fall ill with.
- off / up = "Come up with" means think of an idea. Nobody thinks of a fever.
- up / down = "Put up" means provide a bed for or build. It does not mean postpone.
- out / through = "Put out" means extinguish, and "come through with" does not mean fall ill.

The old factory was pulled ______ last year, and a school is coming ______ in its place.
? A school in its place means the factory was demolished and the school is being built.
+ down / up = "Pull down" means demolish, and "come up" means be built.
- up / down = "Pull up" means stop, and "coming down" means falling. A new school is not falling.
- down / off = "Coming off" means getting detached or succeeding. It does not mean being built.
- through / up = "Pull through" means recover from an illness. A factory is not ill.

The hikers set ______ at dawn and reached the summit ______ noon, well before the storm.
? "Set ____" must mean begin a journey, and noon is a point of time.
+ off / by = "Set off" means start a journey, and "by noon" means not later than noon.
- off / until = "Reached until noon" is wrong. Reaching happens at one moment and cannot continue until noon.
- up / by = "Set up" means establish or arrange, not start a journey.
- out / since = "Set out" is possible, but "since noon" needs a perfect tense, not "reached".

The children were so absorbed ______ the game that they were unaware ______ the time.
? "Absorbed" and "unaware" each take a fixed preposition.
+ in / of = The fixed forms are "absorbed in" and "unaware of".
- with / about = "Absorbed with the game" is not the standard form for full attention, and "unaware" takes "of".
- into / for = "Absorbed into" means made part of something, and "unaware for" is wrong.
- on / of = "Absorbed on" is not English.

The invention of the printing press led ______ a sharp fall ______ the price of books.
? "Lead" (cause) takes one preposition and "a fall" takes another before the thing that falls.
+ to / in = "Lead to" means cause, and one says "a fall in the price".
- to / on = The noun "fall" is followed by "in" before the quantity that decreases.
- for / in = "Led for" does not mean caused.
- into / of = "Led into" means guided to the inside of something, and "a fall of" is followed by an amount.

He ran ______ an old friend at the station and they made ______ for lost time by talking for hours.
? The friend was met by chance, and "made ____ for" must mean compensate.
+ into / up = "Run into" means meet by chance, and "make up for" means compensate.
- over / up = "Ran over an old friend" would mean that he hit the friend with a vehicle.
- into / out = "Make out" means see or understand with difficulty.
- after / off = "Make off" means escape, so "made off for lost time" has no sense.

The guide warned us ______ straying from the path, since the forest abounds ______ steep drops.
? "Warn" before an action to be avoided, and "abound", each take a fixed preposition.
+ against / in = One warns someone against doing something, and "abound in" means have plenty of.
- for / in = "Warned us for straying" would mean that we had already strayed. The reason given is about a future danger.
- against / of = The verb "abound" takes "in" or "with", never "of".
- from / by = "Warned us from straying" is not the standard form, and "abound by" is wrong.

The museum is closed ______ Mondays, but it opens ______ 9 a.m. on all other days.
? One blank needs the preposition for days, the other the preposition for clock times.
+ on / at = "On" goes with days, and "at" goes with clock times.
- in / at = "In" goes with months and years, not with days.
- at / on = The two are exchanged. Days take "on" and clock times take "at".
- on / in = "In 9 a.m." is wrong, because clock times take "at".

The committee is composed ______ seven members, all of whom are answerable ______ the director.
? "Composed" and "answerable" each take a fixed preposition.
+ of / to = "Composed of" gives the parts, and one is answerable to a person.
- by / to = "Composed by" names a writer of music or text, not the parts of a group.
- of / for = One is answerable for an action, but to a person.
- from / with = Neither "composed from seven members" nor "answerable with the director" is standard.

The price of copper has gone ______ sharply, so many firms are switching ______ aluminium.
? A move away from copper suggests a higher price, and "switch" needs the new choice.
+ up / to = "Gone up" means risen, and one switches to the new choice.
- up / from = "Switching from aluminium" means leaving it, but a copper price rise pushes firms towards it.
- down / to = A sharp fall in the copper price would be a reason to stay with copper.
- off / for = "Gone off" means spoiled or exploded. It does not describe a price.

This medicine should be kept ______ the reach of children and taken only ______ meals.
? The first phrase must mean "where children cannot get it"; the second gives a time related to eating.
+ out of / after = "Out of the reach of" means where they cannot get it, and "after meals" gives the time.
- within / after = "Within the reach of children" is the danger to be avoided.
- out of / among = "Among" does not give a time in relation to meals.
- beyond / into = "Beyond the reach of" is fine, but "taken into meals" is not English for a time of day.

I am looking forward ______ meeting the team that brought ______ this remarkable change.
? "Look forward" has a fixed preposition, and "brought ____" must mean caused.
+ to / about = "Look forward to meeting" is the fixed form, and "bring about" means cause.
- for / about = "Look forward for" is a common error. The preposition is "to".
- to / up = "Bring up" means raise a child or mention a topic, not cause.
- at / on = "Look forward at" is wrong in this expression.

He was accused ______ copying the design, but the court acquitted him ______ all charges.
? "Accuse" and "acquit" both take the same fixed preposition.
+ of / of = Both verbs take "of": accused of an act, acquitted of a charge.
- for / from = "Accused for" is wrong (one is blamed for something), and "acquitted from" is not standard.
- with / of = One is charged with an offence but accused of it.
- of / for = "Acquitted for all charges" is not standard English.

The engine broke ______ on the highway, and it took three hours to sort the problem ______.
? An engine that stops working, and a problem that is solved.
+ down / out = "Break down" means stop working, and "sort out" means solve.
- up / out = "Break up" means separate into parts or end a relationship.
- down / off = "Sort off" is not an English phrasal verb.
- out / in = "Break out" is used for fires, wars and diseases that start suddenly.

There is no substitute ______ regular practice when one is preparing ______ a performance.
? The noun "substitute" and the verb "prepare" each take a preposition.
+ for / for = One needs "a substitute for" something and "prepares for" an event.
- of / for = "Substitute of" is a common error. The preposition is "for".
- for / to = "Preparing to" must be followed by a verb, but "a performance" is a noun.
- to / at = Neither "substitute to" nor "preparing at" has the required meaning.

The road runs ______ the river for two kilometres and then goes ______ a tunnel to reach the port.
? The first blank shows a parallel course, the second a passage from one end to the other.
+ along / through = "Along the river" means following its line, and one goes through a tunnel.
- along / across = "Across" is used for surfaces. One passes through an enclosed tunnel.
- across / through = Crossing a river does not continue "for two kilometres".
- among / into = "Among" needs several separate things, and one river is not several.

The rumour turned ______ to be false, and the paper had to take ______ its report.
? "Turned ____ to be" must mean proved, and "take ____" must mean withdraw.
+ out / back = "Turn out to be" means prove to be, and "take back" means withdraw a statement.
- out / over = "Take over" means gain control, which does not fit a false report.
- up / back = "Turned up to be false" is not English.
- down / off = "Turned down" means rejected, and "take off" means remove clothing or leave the ground.
`

/* ── Verb forms, agreement, articles, comparison ── */
export const VERBS = String.raw`
Neither the engineers nor the manager ______ aware of the fault until it was reported yesterday.
? With "neither … nor", the verb agrees with the nearer subject, here "the manager". The time is past.
+ was = "The manager" is singular and the event is past, so "was" is right.
- were = "Were" would agree with "the engineers", but the nearer subject is "the manager".
- are = This is plural and present. The sentence is about yesterday.
- have been = This is plural and does not go with "until it was reported yesterday".

By the time the ambulance arrived, the passers-by ______ the injured cyclist to a nearby clinic.
? "By the time" with a past action asks for an action completed before it.
+ had taken = The past perfect shows the action that was finished before the ambulance arrived.
- have taken = The present perfect cannot be tied to the past moment "arrived".
- will have taken = The future perfect needs a future point such as "arrives".
- were taken = This is passive. The passers-by would then be the ones carried.

If I ______ you were waiting, I would have come down at once.
? "Would have come" shows an unreal condition about the past.
+ had known = An unreal past condition takes the past perfect in the "if" clause.
- would have known = "Would have" belongs in the result clause, not in the "if" clause.
- knew = "Knew" goes with "would come" for the present, not with "would have come".
- have known = The present perfect is not used in an unreal past condition.

The director insisted that every member ______ present at the final rehearsal.
? "Insisted that" expresses a demand, so the base form of the verb is used.
+ be = After a verb of demand, the subjunctive "be" is used with every subject.
- is = The ordinary present form does not express a demand made in the past.
- being = A participle cannot be the main verb of the "that" clause.
- has been = This reports a fact already true, not something demanded for a coming rehearsal.

______ all night, the hikers were too tired to climb the last ridge.
? The opening phrase must give the earlier action of "the hikers" that caused the tiredness.
+ Having walked = The perfect participle shows that the walking came first and was done by the hikers.
- Walked = A bare past participle is passive here. The hikers were not "walked".
- To walk = "To walk" gives a purpose, not an earlier cause.
- Have walked = A finite verb without a subject cannot open this phrase.

The number of students who cycle to school ______ risen steadily in the past ten years.
? The subject is "the number", which is singular. "In the past ten years" asks for the present perfect.
+ has = "The number of …" takes a singular verb, so "has risen" is right.
- have = "Have" would agree with "students", but the subject is "the number".
- is = "Is risen" is not the present perfect of "rise" in modern English.
- are = This is plural and does not form a perfect tense with "risen".

He would rather ______ the bus than drive in this weather.
? "Would rather … than" joins two bare verbs.
+ take = After "would rather" the base form is used, matching "drive".
- to take = "Would rather" is not followed by "to".
- taking = The "-ing" form does not follow "would rather".
- took = "Would rather" with the same subject takes the base form, not the past.

The quality of the mangoes sold at these stalls ______ poor this year.
? The subject is "the quality", not "mangoes" or "stalls".
+ is = "The quality" is singular, so the verb is "is".
- are = "Are" agrees with "mangoes" or "stalls", which only describe the subject.
- being = A participle alone cannot be the main verb.
- have been = This is plural, but "the quality" is singular.

The more carefully you plan the experiment, ______ errors you will have to correct later.
? "The more …, the …" needs a comparative with "the", and "errors" can be counted.
+ the fewer = "Fewer" is the comparative used with countable nouns, and "the" completes the pattern.
- the less = "Less" is used with things that cannot be counted, such as "work".
- fewer = The pattern needs "the" in both halves.
- the fewest = "The fewest" is a superlative. The pattern compares two changing quantities.

This is ______ unusual request, and only ______ university with a large archive can meet it.
? The choice of "a" or "an" depends on the first sound, not on the first letter.
+ an / a = "Unusual" begins with a vowel sound, and "university" begins with the sound of "y".
- a / a = "Unusual" begins with a vowel sound, so it needs "an".
- an / an = "University" begins with a "y" sound, so it needs "a".
- a / an = Both articles are exchanged.

It is high time we ______ this old pump; it breaks down every week.
? "It is high time" followed by a subject takes a past form with a present meaning.
+ replaced = "It is high time we replaced" is the correct form for something overdue.
- replacing = An "-ing" form cannot be the only verb after the subject "we".
- will replace = A future form is not used in this expression.
- have replaced = The pump is still in use, so a completed action does not fit.

Not only ______ the oldest building in the town, but it is also the tallest.
? When "not only" opens a sentence, the verb comes before the subject.
+ is it = The verb "is" is placed before the subject "it" after "not only".
- it is = The normal order is not used after an opening "not only".
- does it = "Does it the oldest building" has no main verb.
- it being = There is no finite verb in this form.

The committee recommended that the old rule ______ from the handbook.
? "Recommended that" takes the base form, and a rule does not act, so a passive is needed.
+ be removed = This is the passive subjunctive: "that the rule be removed".
- removes = This is active. A rule cannot remove something.
- removed = Without "be", the clause says that the rule removed something.
- is removing = This is active and progressive, and does not express a recommendation.

Each of the five laboratories ______ its own safety officer.
? The subject is "each", which is singular.
+ has = "Each" takes a singular verb, and "its" confirms this.
- have = "Have" agrees with "laboratories", but the subject is "each".
- having = A participle alone cannot be the main verb.
- are having = This is plural, and "have" for possession is not used in the progressive.

We ______ in this house for ten years next March.
? "For ten years" up to a future point, "next March", asks for the future perfect.
+ will have lived = The future perfect measures a period that will be completed at a future time.
- have lived = The present perfect measures up to now, not up to next March.
- had lived = The past perfect needs a past reference point.
- are living = The present progressive does not go with "for ten years next March".

The scientist, along with her two assistants, ______ travelling to the site tomorrow.
? "Along with …" is an addition. The subject is still "the scientist".
+ is = The subject "the scientist" is singular, so the verb is "is".
- are = The phrase "along with her two assistants" does not make the subject plural.
- were = This is plural and past. The journey is tomorrow.
- have been = This is plural and does not refer to tomorrow.

Hardly ______ the stage when the lights went out.
? "Hardly" at the start of a sentence brings the auxiliary verb before the subject.
+ had she reached = "Hardly had she reached … when …" is the correct inverted past perfect.
- she had reached = The auxiliary must come before the subject after an opening "hardly".
- did she reached = "Did" must be followed by the base form "reach".
- she reached = This has neither the inversion nor the past perfect.

I wish I ______ the answer, but I have no idea.
? "I wish" about the present takes a past form.
+ knew = A present wish that is not true uses the past form: "I wish I knew".
- know = The present form does not express an unreal wish.
- will know = A future form is not used for a present wish.
- have known = The present perfect does not follow "I wish" in this sense.

The more expensive of the two cameras is not necessarily the ______.
? "Of the two" means that only two things are compared.
+ better = With two things, the comparative "better" is used.
- best = "Best" is for three or more things.
- good = A comparison needs the comparative form.
- more better = "Better" is already comparative. "More better" is a double comparative.

The thief was seen ______ the building through a side door.
? In the passive, "see" is followed by "to" with the verb or by the "-ing" form.
+ entering = "Was seen entering" is correct and describes an action in progress.
- enter = The bare form is used only in the active: "they saw him enter".
- entered = "Was seen entered" is not grammatical.
- to entering = "To" must be followed by the base form "enter".

Mathematics, unlike many other subjects, ______ constant practice.
? "Mathematics" names one subject and is singular, though it ends in "s".
+ requires = A singular subject in the simple present takes "requires".
- require = "Require" is plural. "Many other subjects" is not the subject of the sentence.
- requiring = A participle alone cannot be the main verb.
- are requiring = This is plural, and "require" is not used in the progressive for a general truth.

Had the warning been issued earlier, many lives ______.
? "Had the warning been issued" means "If the warning had been issued", an unreal past condition.
+ could have been saved = The result of an unreal past condition takes "could have", and lives are saved by others, so the passive is right.
- could have saved = This is active. The lives would then be the ones saving something.
- can be saved = "Can" refers to the present or future, not to an unreal past.
- had been saved = The result clause needs a modal such as "would" or "could".

My brother, ______ lives in Pune, is visiting us this week.
? The clause adds information about a person and needs a subject.
+ who = "Who" refers to a person and is the subject of "lives".
- which = "Which" refers to things, not to a person.
- whom = "Whom" is an object form. Here a subject is needed.
- that = "That" is not used in a clause set off by commas.

She objected to ______ without being consulted.
? In "object to", the word "to" is a preposition, so an "-ing" form follows.
+ being transferred = The "-ing" form follows the preposition, and the passive shows that others transferred her.
- be transferred = "To" here is a preposition and is not followed by a base form.
- have transferred = This is a base form after a preposition, and it is active.
- transferred = A past participle alone cannot follow the preposition "to" here.

There is ______ milk in the jug, so we need not go to the shop before breakfast.
? "Milk" cannot be counted, and there is enough of it.
+ a little = "A little" means some, a small but sufficient amount, with a noun that cannot be counted.
- little = "Little" without "a" means almost none, so a trip to the shop would be needed.
- a few = "A few" goes with things that can be counted.
- few = "Few" goes with countable nouns and means almost none.
`

/* ── Word pairs. First line: a = complete it, d = "is to … as", q = find P and Q, r = a pair with the same relation ── */
export const ANALOGY = String.raw`
a| Thermometer : Temperature :: Barometer : ______
? A thermometer is the instrument that measures temperature.
+ Pressure = A barometer measures the pressure of the air.
- Humidity = Humidity is measured with a hygrometer.
- Wind = Wind speed is measured with an anemometer.
- Weather = Weather is the general state of the air, not the one quantity that a barometer measures.

a| Author : Novel :: Composer : ______
? An author creates a novel.
+ Symphony = A composer creates a symphony.
- Orchestra = An orchestra plays the music. A composer does not create the orchestra.
- Violin = A violin is an instrument, made by an instrument maker.
- Concert = A concert is an event where music is performed, not the work that is written.

a| Drought : Water :: Famine : ______
? A drought is a severe shortage of water.
+ Food = A famine is a severe shortage of food.
- Hunger = Hunger is the result of a famine, not the thing that is missing.
- Crop = A crop failure may cause a famine, but a famine is a shortage of food in general.
- Poverty = Poverty is a shortage of money and may accompany a famine. It is not what is lacking by definition.

a| Generous : Miserly :: Humble : ______
? "Generous" and "miserly" are opposites.
+ Arrogant = "Arrogant" is the opposite of "humble".
- Modest = "Modest" means nearly the same as "humble".
- Poor = "Humble" is used here for a quality of character. "Poor" is not its opposite.
- Polite = A humble person is often polite. The words are not opposites.

a| Cub : Lion :: Fawn : ______
? A cub is the young one of a lion.
+ Deer = A fawn is the young one of a deer.
- Goat = The young one of a goat is a kid.
- Horse = The young one of a horse is a foal.
- Sheep = The young one of a sheep is a lamb.

a| Chapter : Book :: Scene : ______
? A chapter is one of the parts into which a book is divided.
+ Play = A play is divided into scenes.
- Actor = An actor performs in a scene. A scene is not a part of an actor.
- Stage = A stage is the place where scenes are performed.
- Audience = The audience watches the scenes.

a| Carpenter : Wood :: Potter : ______
? A carpenter works with wood as the raw material.
+ Clay = A potter shapes clay.
- Pot = A pot is the finished product. Wood is the material, not the product.
- Wheel = The wheel is a tool of the potter, not the material.
- Kiln = A kiln is the oven in which the pots are baked.

a| Candid : Frank :: Frugal : ______
? "Candid" and "frank" have nearly the same meaning.
+ Thrifty = "Thrifty" means careful with money, the same as "frugal".
- Wasteful = "Wasteful" is the opposite of "frugal".
- Wealthy = A frugal person may be rich or poor.
- Fragile = "Fragile" means easily broken. It only looks similar.

a| Oar : Boat :: Pedal : ______
? A person pushes an oar to make a boat move.
+ Bicycle = A person pushes a pedal to make a bicycle move.
- Foot = The foot pushes the pedal. It is not the vehicle.
- Wheel = A wheel is another part of the bicycle.
- Cyclist = The cyclist is the person, like the rower of the boat.

a| Botany : Plants :: Entomology : ______
? Botany is the scientific study of plants.
+ Insects = Entomology is the scientific study of insects.
- Birds = The study of birds is ornithology.
- Words = The study of word origins is etymology, which looks similar.
- Fossils = The study of fossils is palaeontology.

a| Island : Water :: Oasis : ______
? An island is an area of land surrounded by water.
+ Desert = An oasis is a fertile area surrounded by desert.
- Palm = Palms may grow in an oasis. They do not surround it.
- Camel = Camels may visit an oasis. They do not surround it.
- Well = A well may supply the oasis with water. It lies inside the oasis.

a| Seed : Plant :: Egg : ______
? A plant grows out of a seed.
+ Bird = A bird grows out of an egg.
- Shell = The shell is the covering of the egg.
- Nest = A nest holds the egg. It does not grow out of it.
- Yolk = The yolk is a part inside the egg.

a| Judge : Verdict :: Umpire : ______
? A judge gives a verdict, a decision that settles the case.
+ Decision = An umpire gives a decision that settles a point of play.
- Match = The match is the event in which the umpire works.
- Whistle = A whistle is a tool that some officials use.
- Player = Players receive the decision. They are not what the umpire gives.

a| Evaporation : Liquid :: Melting : ______
? Evaporation is a change of state that starts with a liquid.
+ Solid = Melting is a change of state that starts with a solid.
- Liquid = Melting ends with a liquid. The pair needs the starting state.
- Gas = A gas is the result of evaporation and is not involved in melting.
- Heat = Heat causes melting. It is not the state that changes.

a| Penicillin : Fungus :: Silk : ______
? Penicillin is a substance produced by a fungus.
+ Silkworm = Silk is a substance produced by the silkworm.
- Sari = A sari is made from silk. The order of the pair is reversed.
- Loom = A loom weaves silk threads. It does not produce the substance.
- Cotton = Cotton is another fibre, not the source of silk.

a| Alphabet : Letters :: Orchestra : ______
? An alphabet is a complete set made up of letters.
+ Musicians = An orchestra is a group made up of musicians.
- Music = Music is what the orchestra produces.
- Conductor = The conductor leads the group. The orchestra is not made up of conductors.
- Hall = The hall is the place of performance.

a| Vaccine : Prevent :: Medicine : ______
? The purpose of a vaccine is to prevent a disease.
+ Cure = The purpose of a medicine is to cure a disease.
- Prescribe = Prescribing is what the doctor does with a medicine.
- Swallow = Swallowing is one way to take a medicine, not its purpose.
- Doctor = The pair needs a purpose in the form of a verb, not a person.

a| Whisper : Shout :: Drizzle : ______
? A whisper is a very soft form and a shout a very loud form of the same thing, speech.
+ Downpour = A drizzle is very light rain, and a downpour is very heavy rain.
- Umbrella = An umbrella protects from rain. It is not a stronger form of it.
- Cloud = Clouds bring rain but are not a form of rain.
- Mist = Mist is even lighter than a drizzle. The second word must be the stronger form.

a| Sculptor : Chisel :: Surgeon : ______
? A chisel is the cutting tool of a sculptor.
+ Scalpel = A scalpel is the cutting tool of a surgeon.
- Patient = The patient is the person treated, not a tool.
- Hospital = The hospital is the place of work.
- Operation = The operation is the activity, not a tool.

a| Question : Answer :: Problem : ______
? An answer is what a question asks for.
+ Solution = A solution is what a problem asks for.
- Difficulty = Difficulty describes how hard a problem is.
- Puzzle = A puzzle is a kind of problem, not its reply.
- Doubt = A doubt is a feeling of being unsure. It does not settle a problem.

a| Optimist : Hope :: Sceptic : ______
? An optimist is a person marked by hope.
+ Doubt = A sceptic is a person marked by doubt.
- Belief = A sceptic is slow to believe. Belief is the opposite mark.
- Despair = Despair marks a person without hope, not a sceptic.
- Science = Many scientists are sceptical, but the word names a questioning attitude, not a field.

a| Ruler : Length :: Clock : ______
? A ruler is used to measure length.
+ Time = A clock is used to measure time.
- Hands = Hands are parts of a clock.
- Alarm = An alarm is an extra function of some clocks.
- Watch = A watch is another instrument for the same purpose.

a| Transparent : Glass :: Elastic : ______
? "Transparent" names a typical property of glass.
+ Rubber = "Elastic" names a typical property of rubber.
- Stretch = Stretching is the action that the property allows, not a material.
- Brick = Brick is rigid, not elastic.
- Clay = Wet clay keeps its new shape, so it is plastic, not elastic.

a| Prologue : Epilogue :: Sunrise : ______
? A prologue comes at the beginning of a work and an epilogue at its end.
+ Sunset = Sunrise marks the beginning of the day and sunset its end.
- Dawn = Dawn comes just before sunrise, at the same end of the day.
- Noon = Noon is the middle of the day.
- Moon = The moon is an object in the sky, not the end of the day.

a| Archipelago : Islands :: Constellation : ______
? An archipelago is a group of islands.
+ Stars = A constellation is a pattern or group of stars.
- Planets = Planets move against the constellations and are not their members.
- Sky = The sky is where constellations are seen.
- Astronomer = An astronomer studies stars.

a| Migration : Birds :: Hibernation : ______
? Migration is the way many birds cope with winter.
+ Hedgehogs = Hibernation, a long winter sleep, is the way hedgehogs cope with winter.
- Winter = Winter is the season, not the animal.
- Sleep = Sleep describes what hibernation is like. An animal is needed.
- Camels = Camels are adapted to heat and do not hibernate.

a| Numerator : Fraction :: Exponent : ______
? A numerator is one of the parts of a fraction.
+ Power = An exponent is one of the parts of a power such as "two cubed". The other part is the base.
- Sum = The parts of a sum are the addends.
- Quotient = A quotient is the result of a division and has no exponent as a named part.
- Denominator = A denominator is the other part of a fraction.

a| Reservoir : Water :: Granary : ______
? A reservoir is a place where water is stored.
+ Grain = A granary is a place where grain is stored.
- Granite = Granite is a rock. It only looks similar to the word.
- Farmer = A farmer owns the grain. People are not stored there.
- Mill = A mill grinds grain. It is another building.

d| ______ is to eye as muffler is to ______.
? Each blank needs the partner that fits: a thing used to cover a part of the body, written in the order cover, part.
+ Goggles, neck = Goggles cover the eyes, and a muffler covers the neck.
- Sight, cold = Sight is the function of the eye, but cold is not a function of a muffler.
- Tears, wool = Tears come from the eye, while wool is the material of a muffler.
- Lens, scarf = A lens is a part of the eye, while a scarf is another word for a muffler.

d| ______ is to library as painting is to ______.
? Each pair names an object and the place where such objects are kept for the public.
+ Book, gallery = Books are kept in a library, and paintings are kept in a gallery.
- Reader, artist = A reader visits a library, but an artist does not relate to a painting as a place to a visitor.
- Shelf, frame = A shelf is furniture in a library, while a frame is the border of a painting.
- Silence, colour = Silence is a rule of a library, while colour is a feature of a painting.

d| Pilot is to ______ as captain is to ______.
? Each pair names the person in charge and the vehicle that the person commands.
+ aircraft, ship = A pilot flies an aircraft, and a captain commands a ship.
- airport, sailor = An airport is a place, while a sailor is a person. The two relations differ.
- sky, crew = The sky is where the pilot works, while the crew are the people a captain leads.
- uniform, harbour = A uniform is worn, while a harbour is a place.

d| ______ is to bark as cat is to ______.
? Each pair names an animal and the sound that it makes.
+ Dog, mew = A dog barks, and a cat mews.
- Thief, milk = A dog may bark at a thief, and a cat drinks milk. Neither is a sound made by the animal.
- Dog, kitten = A dog barks, but a kitten is the young one of a cat, not a sound.
- Kennel, purr = A kennel is a home and does not bark.

d| ______ is to thirst as ______ is to fatigue.
? Each pair names the thing that removes an unpleasant feeling.
+ Water, rest = Water removes thirst, and rest removes fatigue.
- Water, work = Water removes thirst, but work causes fatigue.
- Heat, sleep = Heat causes thirst, but sleep removes fatigue.
- Hunger, energy = Hunger is a different feeling and does not remove thirst.

d| Error is to ______ as wound is to ______.
? Each pair names something wrong and the action that puts it right.
+ correct, heal = One corrects an error, and one heals a wound.
- regret, bleed = A person regrets an error, but a wound bleeds by itself. The relations differ.
- commit, dress = One commits an error (makes it), but dresses a wound (treats it).
- detect, inflict = To detect is to find an error, but to inflict is to cause a wound.

q| Leaf : P :: Page : Q
? P and Q must stand in the same relation to "leaf" and "page". A leaf is one of many like parts of a larger thing.
+ P = Tree; Q = Book = A leaf is a part of a tree, and a page is a part of a book.
- P = Green; Q = Book = Green is the colour of a leaf, while a book is the whole that contains a page.
- P = Tree; Q = Paper = A tree is the whole, but paper is the material of a page.
- P = Branch; Q = Print = A leaf grows on a branch, while print is what appears on a page.

q| Shoe : P :: Glove : Q
? P and Q must stand in the same relation to "shoe" and "glove".
+ P = Foot; Q = Hand = A shoe is worn on the foot, and a glove is worn on the hand.
- P = Leather; Q = Hand = Leather is a material of a shoe, while the hand is where a glove is worn.
- P = Foot; Q = Winter = The foot is where a shoe is worn, while winter is a season when gloves are used.
- P = Lace; Q = Wool = A lace is a part of a shoe, while wool is a material of a glove.

q| Teacher : P :: Physician : Q
? P and Q must stand in the same relation to the two professions.
+ P = Student; Q = Patient = A teacher serves a student, and a physician serves a patient.
- P = School; Q = Patient = A school is a place of work, while a patient is a person served.
- P = Student; Q = Stethoscope = A student is a person served, while a stethoscope is a tool.
- P = Chalk; Q = Hospital = Chalk is a tool, while a hospital is a place.

q| Eraser : P :: Broom : Q
? P and Q must stand in the same relation to the two objects. Both objects remove something.
+ P = Pencil marks; Q = Dust = An eraser removes pencil marks, and a broom removes dust.
- P = Pencil marks; Q = Floor = An eraser removes the marks, but a broom does not remove the floor.
- P = Rubber; Q = Dust = Rubber is the material of the eraser, while dust is what a broom removes.
- P = Paper; Q = Handle = Paper is the surface that is cleaned, while a handle is a part of the broom.

r| Fish : Shoal
? A shoal is the name of a group of fish.
+ Wolf : Pack = A group of wolves is called a pack.
- Horse : Stable = A stable is a place where horses are kept, not a group.
- Cow : Calf = A calf is the young one of a cow.
- Lion : Roar = A roar is the sound of a lion.

r| Tailor : Needle
? A needle is a tool that a tailor works with.
+ Gardener : Spade = A spade is a tool that a gardener works with.
- Baker : Bread = Bread is the product of a baker, not a tool.
- Teacher : School = A school is the place where a teacher works.
- Weaver : Cloth = Cloth is the product of a weaver.

r| Ice : Cold
? Being cold is a constant property of ice.
+ Lemon : Sour = Being sour is a natural property of a lemon.
- Water : Wet clothes = Wet clothes are something that water affects, not its property.
- Sugar : Tea = Sugar is added to tea. Tea is not a property.
- Salt : Sea = The sea contains salt. It is a place, not a property.

r| Virus : Disease
? A virus is the cause and disease is the effect.
+ Earthquake : Destruction = An earthquake is the cause and destruction is the effect.
- Smoke : Fire = Here the first is the effect and the second the cause. The order is reversed.
- Doctor : Treatment = A doctor gives treatment. It is a person and an action.
- Rain : Umbrella = An umbrella protects from rain. Rain does not cause it.

r| Expand : Contract
? The two verbs are opposites.
+ Ascend : Descend = To ascend is to go up and to descend is to go down. They are opposites.
- Begin : Commence = Both mean start.
- Bend : Break = Bending may lead to breaking, but the two are not opposites.
- Repair : Mend = Both mean put in working order.

r| Astronomer : Telescope
? An astronomer uses a telescope to observe the objects of study.
+ Microbiologist : Microscope = A microbiologist uses a microscope to observe the objects of study.
- Geologist : Rock = A rock is the object of study, not the instrument.
- Chemist : Laboratory = A laboratory is the place of work.
- Historian : Past = The past is the subject of study, not an instrument.

r| Wheat : Flour
? Flour is made by grinding wheat: raw material and product.
+ Milk : Curd = Curd is made from milk: raw material and product.
- Rice : Field = A field is the place where rice grows.
- Bread : Butter = The two are eaten together. Neither is made from the other.
- Mango : Fruit = A mango is a kind of fruit: member and class.

r| Sparrow : Bird
? A sparrow is a kind of bird: member and class.
+ Copper : Metal = Copper is a kind of metal: member and class.
- Petal : Flower = A petal is a part of a flower, not a kind of flower.
- Bird : Eagle = Here the class comes first. The order is reversed.
- Honey : Bee = Honey is a product of the bee.

r| Curious : Question
? A curious person is likely to question: a quality and the action it leads to.
+ Tired : Yawn = A tired person is likely to yawn: a state and the action it leads to.
- Angry : Furious = "Furious" is a stronger degree of "angry", not an action.
- Lazy : Active = The two are opposites.
- Honest : Truth = Truth is a noun that names an idea, not an action.

a| Playwright : Drama :: Architect : ______
? A playwright writes the drama that others perform.
+ Design = An architect draws the design that others build.
- Bricks = Bricks are the material of the builders.
- Mason = A mason is a worker who builds, like the actor who performs.
- Office = An office is a place of work.

a| Triangle : Three :: Hexagon : ______
? A triangle has three sides.
+ Six = A hexagon has six sides.
- Five = A pentagon has five sides.
- Eight = An octagon has eight sides.
- Seven = A heptagon has seven sides.

a| Weary : Tired :: Swift : ______
? "Weary" and "tired" have nearly the same meaning.
+ Fast = "Swift" means fast.
- Slow = "Slow" is the opposite of "swift".
- Runner = A runner may be swift. It is a person, not a word of the same meaning.
- Sweep = "Sweep" is a verb meaning to clean with a broom.
`

/* ── Increasing order of intensity: complete example | sequence with a blank ── */
export const INTENSITY = String.raw`
warm → hot → scorching | cool → ______ → freezing
? The first three words describe rising degrees of heat. The blank needs a degree of cold between "cool" and "freezing".
+ cold = "Cold" is stronger than "cool" and weaker than "freezing".
- tepid = "Tepid" means slightly warm, so it is not on the scale of cold.
- boiling = "Boiling" is at the opposite end of the scale.
- mild = "Mild" means moderate, which is weaker than "cool", not stronger.

damp → wet → drenched | bright → ______ → blinding
? The words show rising degrees of wetness. The blank needs a degree of light between "bright" and "blinding".
+ dazzling = Dazzling light is stronger than bright light but does not yet take away all sight.
- dim = "Dim" is weaker than "bright", so the order would break.
- visible = "Visible" only means that it can be seen. It is weaker than "bright".
- colourful = "Colourful" describes variety of colour, not strength of light.

like → love → adore | dislike → ______ → abhor
? The words show rising degrees of affection. The blank needs a degree of dislike between "dislike" and "abhor".
+ hate = "Hate" is stronger than "dislike", and "abhor" means to hate with disgust.
- ignore = "Ignore" means to pay no attention. It is not a degree of dislike.
- admire = "Admire" belongs to the scale of liking.
- tolerate = "Tolerate" means to put up with something. It is milder than "dislike".

breeze → wind → gale | drizzle → ______ → deluge
? The words show rising strength of moving air. The blank needs rain between a drizzle and a deluge.
+ shower = A shower is heavier than a drizzle and much lighter than a deluge.
- mist = Mist is lighter than a drizzle.
- flood = A flood is water covering the land. A deluge is already the strongest word here.
- cloud = A cloud is not a degree of rainfall.

murmur → speak → yell | sip → ______ → guzzle
? The words show rising loudness of speech. The blank needs a manner of drinking between "sip" and "guzzle".
+ drink = To drink is the ordinary amount, between tiny sips and greedy gulps.
- taste = To taste is to take even less than a sip.
- pour = To pour is to move a liquid into a vessel, not to drink it.
- chew = One chews solid food.

uneasy → afraid → terrified | annoyed → ______ → enraged
? The words show rising degrees of fear. The blank needs a degree of anger between "annoyed" and "enraged".
+ angry = "Angry" is stronger than "annoyed" and weaker than "enraged".
- amused = "Amused" means entertained. It is not anger.
- calm = "Calm" is the absence of anger.
- irked = "Irked" means the same as "annoyed", so it adds no degree.

pond → lake → ocean | hamlet → ______ → city
? The words name bodies of water of rising size. The blank needs a settlement between a hamlet and a city.
+ town = A town is larger than a hamlet and smaller than a city.
- street = A street is a part of a settlement, not a settlement.
- metropolis = A metropolis is a very large city, larger than the last word.
- farmhouse = A farmhouse is a single building, smaller than a hamlet.

good → excellent → perfect | bad → ______ → abominable
? The words show rising degrees of quality. The blank needs a degree between "bad" and "abominable".
+ awful = "Awful" is worse than "bad" and not as extreme as "abominable".
- average = "Average" is better than "bad".
- decent = "Decent" is on the good side of the scale.
- faulty = "Faulty" means having a defect. It is not a stronger form of "bad".

glance → look → stare | nibble → ______ → devour
? The words show a rising length and force of looking. The blank needs a manner of eating between "nibble" and "devour".
+ eat = Ordinary eating lies between tiny bites and greedy swallowing.
- starve = To starve is to go without food.
- cook = Cooking is preparing food, not a degree of eating.
- peck = To peck at food is to eat as little as in nibbling.

plump → fat → obese | slim → ______ → emaciated
? The words show rising degrees of body weight. The blank needs a degree of thinness between "slim" and "emaciated".
+ skinny = "Skinny" means very thin, more than "slim" but less than "emaciated".
- stout = "Stout" means rather fat, the other direction.
- short = "Short" describes height.
- shapely = "Shapely" means having an attractive form. It is not a degree of thinness.

pleased → happy → ecstatic | sad → ______ → heartbroken
? The words show rising degrees of joy. The blank needs a degree of sorrow between "sad" and "heartbroken".
+ miserable = "Miserable" is a stronger feeling than "sad" and close to, but below, "heartbroken".
- content = "Content" means satisfied, on the side of joy.
- indifferent = An indifferent person feels nothing either way.
- wistful = "Wistful" means gently and slightly sad, weaker than "sad".

request → demand → compel | hint → ______ → proclaim
? The words show rising force in getting something done. The blank needs a way of saying something, more open than a hint and less public than a proclamation.
+ state = To state is to say plainly. It is more open than a hint and less forceful than proclaiming.
- conceal = To conceal is to hide, which is less open than a hint.
- insinuate = To insinuate is itself a kind of hint, so it adds no degree.
- listen = Listening is not a way of saying something.

big → huge → colossal | small → ______ → microscopic
? The words show rising size. The blank needs a degree of smallness between "small" and "microscopic".
+ tiny = "Tiny" is smaller than "small" but can still be seen, unlike something microscopic.
- medium = "Medium" is larger than "small".
- narrow = "Narrow" describes width only.
- invisible = Something microscopic is already invisible to the eye, so this would not come before it.

smile → laugh → guffaw | sniffle → ______ → wail
? The words show amusement expressed with rising force. The blank needs an expression of sorrow between "sniffle" and "wail".
+ cry = To cry is more than to sniffle and less than to wail, which is loud crying.
- grin = A grin expresses amusement, not sorrow.
- sigh = A sigh is a breath and is weaker than crying. It is not beyond a sniffle.
- sneeze = A sneeze is a reflex, not a sign of sorrow.

interested → keen → obsessed | tired → ______ → collapsing
? The words show rising strength of interest. The blank needs a degree of tiredness just short of collapse.
+ exhausted = "Exhausted" means extremely tired, beyond "tired" and short of collapsing.
- refreshed = "Refreshed" is the opposite of tired.
- bored = "Bored" means lacking interest. It is not a degree of tiredness.
- drowsy = "Drowsy" means ready to sleep. It is a mild state, not one stronger than "tired".

old → ancient → primeval | new → ______ → unprecedented
? The words move further and further along a scale of age. The blank needs a word stronger than "new" that leads to "never done before".
+ novel = "Novel" means new in an original way, a step from "new" towards "never seen before".
- renewed = "Renewed" describes something old that is started again.
- recent = "Recent" means not long ago. It is no stronger than "new".
- common = "Common" is the opposite of novel.

tap → hit → smash | pull → ______ → wrench
? The words show rising force of a blow. The blank needs a pull that is stronger than ordinary and weaker than a violent twist.
+ yank = To yank is to pull suddenly and hard, between "pull" and "wrench".
- push = To push is to move something in the opposite direction.
- touch = To touch uses hardly any force and is not a pull.
- release = To release is to stop holding.

spark → flame → inferno | trickle → ______ → torrent
? The words show a fire growing in size. The blank needs a flow of water between a trickle and a torrent.
+ stream = A stream flows more strongly than a trickle and less violently than a torrent.
- drop = A single drop is less than a trickle.
- puddle = A puddle is standing water. It does not flow.
- cataclysm = A cataclysm is a great disaster, not a middle degree of flow.

suspect → believe → know | doubtful → ______ → certain
? The words show rising degrees of sureness. The blank needs a degree of likelihood between "doubtful" and "certain".
+ probable = Something probable is more likely than something doubtful but is not yet certain.
- impossible = "Impossible" is below "doubtful" on this scale.
- questionable = "Questionable" means the same as "doubtful".
- inevitable = "Inevitable" means sure to happen, which is no less than "certain".

pinch → ache → agony | cough → ______ → pneumonia
? The words show suffering that grows more severe. The blank needs an illness of the chest between a simple cough and pneumonia.
+ bronchitis = Bronchitis is an inflammation of the airways, more serious than a cough and usually less so than pneumonia.
- sneeze = A sneeze is a minor reflex, no more serious than a cough.
- fracture = A fracture is a broken bone, not an illness of the chest.
- medicine = A medicine is a treatment, not an illness.

hungry → famished → starving | thirsty → ______ → dehydrated
? The words show rising degrees of the need for food. The blank needs a strong degree of thirst, short of harm to the body.
+ parched = "Parched" means extremely thirsty, between "thirsty" and "dehydrated".
- quenched = "Quenched" describes thirst that has been satisfied.
- soaked = "Soaked" means thoroughly wet.
- peckish = "Peckish" means slightly hungry.

error → blunder → catastrophe | disagreement → ______ → war
? The words show mistakes with rising consequences. The blank needs a conflict between a disagreement and a war.
+ fight = A fight is more than a difference of opinion and much less than a war.
- treaty = A treaty ends a conflict.
- discussion = A discussion may have no conflict at all.
- misgiving = A misgiving is a private feeling of doubt, milder than a disagreement.

request → plead → beg | advise → ______ → threaten
? The words show rising pressure in asking. The blank needs a stronger form of telling someone about a danger, short of a threat.
+ warn = To warn is stronger than to advise and does not yet promise harm, as a threat does.
- praise = To praise is to express approval.
- consult = To consult is to ask for advice, not to give it more strongly.
- reward = To reward is to give something for good work.

careful → cautious → paranoid | confident → ______ → arrogant
? The words show a sensible quality growing into a harmful excess. The blank needs too much confidence, short of open arrogance.
+ cocky = "Cocky" means too sure of oneself, between "confident" and "arrogant".
- timid = "Timid" means lacking confidence.
- humble = "Humble" is the opposite of "arrogant".
- confidential = "Confidential" means secret. It only looks like "confident".

dim → dark → pitch-black | sleepy → ______ → comatose
? The words move towards complete darkness. The blank needs a state between feeling sleepy and being in a coma.
+ asleep = Being asleep is a deeper state than feeling sleepy, and a coma is far deeper than sleep.
- alert = "Alert" is wide awake, the opposite direction.
- lazy = "Lazy" describes unwillingness to work, not a depth of sleep.
- dreamy = "Dreamy" describes a mood of a person who is awake.

loud → blaring → deafening | soft → ______ → inaudible
? The words show rising loudness. The blank needs a sound quieter than "soft" that can still just be heard.
+ faint = A faint sound can barely be heard, one step before "inaudible".
- shrill = "Shrill" means high and piercing, which is on the loud side.
- harsh = "Harsh" means rough and unpleasant. It is not a lower degree of loudness.
- audible = "Audible" only means that it can be heard. It is no quieter than "soft".

lane → road → highway | rivulet → ______ → river
? The words show routes of growing size. The blank needs flowing water larger than a rivulet and smaller than a river.
+ stream = A stream is larger than a rivulet and smaller than a river.
- ocean = An ocean is far larger than a river, so it cannot come before it.
- well = A well is a shaft for water. It does not flow.
- valley = A valley is a landform, not a body of water.

curious → inquisitive → prying | thrifty → ______ → miserly
? The words show a good quality growing into an unpleasant excess. The blank needs a word between "thrifty" and "miserly".
+ stingy = "Stingy" means unwilling to spend, worse than "thrifty" and a step before "miserly".
- lavish = "Lavish" means spending freely.
- wealthy = Wealth is how much one has, not how one spends it.
- economical = "Economical" means the same as "thrifty", so it adds no degree.

scratch → cut → gash | crack → ______ → pulverise
? The words show rising damage to the skin. The blank needs damage to a solid between a crack and being ground to powder.
+ shatter = To shatter is to break into many pieces, between cracking and turning to powder.
- mend = To mend is to repair.
- dent = To dent is to make a hollow without breaking, milder than a crack.
- polish = Polishing makes a surface smooth.

discourage → forbid → outlaw | suggest → ______ → order
? The words show rising force in stopping an action. The blank needs a way of telling someone to act, between "suggest" and "order".
+ urge = To urge is to press someone strongly, more than suggesting and less than ordering.
- prohibit = To prohibit is to stop an action, the other direction.
- permit = To permit is only to allow. It does not press anyone to act.
- wonder = To wonder is to think about something, not to tell someone to act.
`

/* ── Meaning. s = nearest meaning in the sentence, n = opposite, g = fits a list of similar words ── */
export const SYNONYMS = String.raw`
s| tentative | The dates printed in the brochure are tentative and may change after the monsoon.
? "May change" shows that the dates are not final.
+ provisional = "Provisional" means arranged for now and open to change.
- definite = Definite dates would not change.
- convenient = Convenient dates suit people. The sentence is about change.
- attractive = "Attractive" has a similar ending but means pleasing.

s| candid | In a candid interview, the captain admitted that the defeat was the result of his own poor planning.
? He openly admitted a fault, so the interview was honest.
+ frank = "Frank" means honest and open, even about unpleasant facts.
- brief = Nothing is said about the length of the interview.
- guarded = A guarded speaker is careful not to reveal much, the opposite of what happened.
- casual = "Casual" means relaxed or informal. The admission shows honesty, not informality.

s| mitigate | Planting trees along the coast can mitigate the damage caused by cyclones.
? Trees along the coast weaken the wind and waves, so the damage becomes smaller.
+ lessen = To lessen is to make smaller or less severe.
- measure = To measure damage is to find its size, not to change it.
- worsen = To worsen is the opposite of "mitigate".
- eliminate = To eliminate is to remove completely. "Mitigate" only means to make less severe.

s| ubiquitous | Mobile phones have become so ubiquitous that public telephones have almost disappeared.
? Public telephones are no longer needed, so mobile phones must be found everywhere.
+ widespread = "Widespread" means found in very many places.
- expensive = High prices would not make public telephones disappear.
- powerful = Power is not what the word describes. The result depends on their number.
- unique = "Unique" looks similar but means the only one of its kind.

s| arduous | After an arduous climb of nine hours, the team rested for a full day.
? Nine hours of climbing followed by a full day of rest shows great effort.
+ strenuous = "Strenuous" means needing great effort.
- scenic = "Scenic" means having beautiful views. It does not explain the long rest.
- ardent = "Ardent" looks similar but means passionate and is used of feelings.
- leisurely = "Leisurely" means without hurry or effort, the opposite.

s| redundant | The editor removed the second paragraph because it was redundant.
? A paragraph is removed as "redundant" when the text loses nothing without it.
+ superfluous = "Superfluous" means more than is needed.
- inaccurate = A wrong paragraph might also be removed, but that is not the meaning of "redundant".
- offensive = Offensive text may be cut, but "redundant" does not mean insulting.
- essential = An essential paragraph would be kept.

s| lucid | Her lucid description of the process helped even the newcomers to understand it.
? Newcomers understood the process, so the description was clear.
+ clear = "Lucid" means expressed clearly and easy to understand.
- lengthy = Length does not by itself help newcomers.
- lively = "Lively" means full of energy. A lively talk may still be confusing.
- technical = Technical language would make it harder for newcomers.

s| scrutinise | The auditors will scrutinise every bill before they sign the report.
? Auditors look at each bill with great care before signing.
+ examine closely = "Scrutinise" means to look at something very carefully.
- approve quickly = Approving quickly means that the bills are hardly examined.
- file neatly = Filing is arranging papers, not checking them.
- pay promptly = Auditors check bills. They do not pay them.

s| resilient | The town proved resilient: its markets reopened within a week of the flood.
? The markets reopened quickly after a disaster, so the town recovered fast.
+ quick to recover = "Resilient" means able to recover quickly from difficulty.
- easy to flood = Being flooded is the difficulty, not the quality that the colon explains.
- slow to change = The quick reopening shows speed, not slowness.
- rich in resources = A rich town may recover, but the word names the ability to recover, not wealth.

s| concur | Two independent reviewers concur with the author's main finding.
? The reviewers share the author's view of the finding.
+ agree = To concur is to hold the same opinion.
- compete = "Compete with" means try to do better than someone.
- quarrel = "Quarrel with" means the opposite: to disagree.
- meet = "Meet with the finding" is not what reviewers do to a result.

s| imminent | The dark clouds and the sudden wind told the farmers that a storm was imminent.
? The signs are already visible, so the storm will come very soon.
+ about to happen = "Imminent" means going to happen very soon.
- very famous = That is the meaning of "eminent", which sounds similar.
- quite harmless = A storm announced by dark clouds is not called harmless.
- already over = The clouds and wind come before the storm.

s| pragmatic | Instead of waiting for a perfect solution, the mayor took a pragmatic step and repaired the old pipes.
? The mayor chose what worked in real conditions over an ideal.
+ practical = "Pragmatic" means guided by what works in practice.
- idealistic = An idealistic person would wait for the perfect solution.
- costly = The sentence does not discuss the price of the step.
- temporary = The repair might or might not last. The word is about approach, not duration.

s| amiable | The new librarian is so amiable that even shy children ask her for help.
? Shy children approach her, so she must be pleasant.
+ friendly = "Amiable" means pleasant and friendly.
- learned = Knowledge alone does not make shy children feel at ease.
- strict = A strict manner would keep shy children away.
- punctual = "Punctual" means on time, which has no link to shy children.

s| augment | She gives music lessons in the evening to augment her income.
? Extra work in the evening makes the income larger.
+ increase = To augment is to make larger by adding something.
- argue = "Argue" looks similar but means to give reasons or to quarrel.
- spend = Lessons bring in money. They do not spend it.
- replace = She adds to her income. She does not exchange it for another.

s| dormant | The volcano has been dormant for two centuries, but scientists still watch it closely.
? "But scientists still watch it" shows that it is quiet now and might become active again.
+ inactive = "Dormant" means temporarily not active.
- extinct = An extinct volcano is not expected to erupt again, so close watching would not be needed.
- violent = A violent volcano would be erupting.
- dominant = "Dominant" looks similar but means most powerful or important.

s| futile | All attempts to restart the damaged engine proved futile, so the boat had to be towed.
? The boat had to be towed, so the attempts did not succeed.
+ useless = "Futile" means having no useful result.
- fertile = "Fertile" looks similar but means able to produce crops or young.
- costly = The need for towing shows failure, not expense.
- hasty = The attempts may have been slow or quick. What matters is that they failed.

s| novel | The students proposed a novel method of cooling the building without electricity.
? In this sentence the word is an adjective that describes the method.
+ original = As an adjective, "novel" means new and different from what is known.
- fictional = This relates to the noun "novel", a long story. Here the word is an adjective.
- lengthy = A novel may be a long book, but the adjective does not mean long.
- familiar = A familiar method is already known, the opposite.

s| terse | The minister's terse reply of two words ended the interview.
? The reply had only two words.
+ curt = "Curt" means very short, often to the point of being rude, as "terse" does.
- tense = "Tense" looks similar but means nervous or tight.
- polite = Nothing suggests politeness. A two-word reply is rather abrupt.
- detailed = A two-word reply has no detail.

s| meagre | The workers struggled to feed their families on a meagre wage.
? They struggled, so the wage was too small.
+ scanty = "Scanty" means small in amount and not enough.
- generous = A generous wage would not make them struggle.
- regular = A regular wage comes on time. That does not explain the struggle.
- monthly = This gives how often the wage is paid, not how much.

s| exacerbate | Burning crop waste will only exacerbate the city's poor air quality.
? "Will only" introduces a bad result, and smoke makes poor air worse.
+ worsen = To exacerbate is to make a bad situation worse.
- explain = Burning waste does not explain anything.
- improve = To improve is the opposite.
- exaggerate = "Exaggerate" looks similar but means to describe something as greater than it is.

s| astute | An astute investor, she sold her shares a month before the prices fell.
? She acted at the right time, which shows good judgement.
+ shrewd = "Shrewd" means having sharp practical judgement.
- lucky = Luck may explain one sale, but "astute" describes judgement, not chance.
- wealthy = An investor may be rich without being astute.
- reckless = A reckless investor takes risks without thought.

s| reluctant | He was reluctant to lend the book because the last borrower had never returned it.
? A bad experience in the past makes him hold back.
+ unwilling = "Reluctant" means not willing and slow to act.
- eager = "Eager" is the opposite.
- unable = He has the book and could lend it. He does not want to.
- relaxed = A relaxed person would not worry about the loan.

g| Obstruct, Hinder, Impede
? All three words mean to make progress difficult.
+ Hamper = "Hamper" also means to make progress difficult.
- Assist = "Assist" means help, the opposite.
- Observe = "Observe" means watch.
- Accelerate = "Accelerate" means make faster, the opposite effect.

g| Fake, Counterfeit, Forged
? All three words mean made to look real in order to deceive.
+ Spurious = "Spurious" means false, though it looks real.
- Authentic = "Authentic" means real, the opposite.
- Ancient = "Ancient" means very old.
- Curious = "Curious" means eager to know or unusual.

g| Talkative, Chatty, Garrulous
? All three words describe a person who talks a lot.
+ Loquacious = "Loquacious" also means talking a great deal.
- Reticent = "Reticent" means unwilling to speak, the opposite.
- Attentive = "Attentive" means listening or watching with care.
- Vivacious = "Vivacious" means lively, which need not mean talkative.

g| Weaken, Undermine, Erode
? All three words mean to make something less strong little by little.
+ Sap = To sap is to weaken gradually.
- Fortify = "Fortify" means make stronger, the opposite.
- Mine = "Mine" means dig for minerals. It only resembles "undermine".
- Decorate = "Decorate" means make more attractive.

g| Assertion, Claim, Contention
? All three words name something that a person states to be true.
+ Allegation = An allegation is a statement made without proof, also a kind of claim.
- Silence = Silence is saying nothing.
- Question = A question asks. It does not state.
- Contentment = "Contentment" means satisfaction. It only resembles "contention".

g| Bold, Daring, Audacious
? All three words mean willing to take risks.
+ Intrepid = "Intrepid" means without fear.
- Timid = "Timid" means easily frightened, the opposite.
- Audible = "Audible" means able to be heard. It only resembles "audacious".
- Prudent = "Prudent" means careful to avoid risk.
`

export const ANTONYMS = String.raw`
n| scarce | Clean water is scarce in the hills during the summer months.
? "Scarce" means available only in small amounts.
+ plentiful = "Plentiful" means available in large amounts.
- costly = Scarce things may be costly, but this is not an opposite.
- limited = "Limited" is close to "scarce" in meaning.
- impure = "Impure" is the opposite of "clean", not of "scarce".

n| transient | The pain is transient and will not need any treatment.
? "Transient" means lasting only a short time.
+ lasting = "Lasting" means continuing for a long time.
- fleeting = "Fleeting" means the same as "transient".
- severe = "Severe" describes strength, not duration.
- mild = "Mild" describes strength, not duration.

n| conceal | The company tried to conceal the results of its own safety tests.
? "Conceal" means keep hidden.
+ disclose = To disclose is to make known.
- suppress = To suppress is to prevent from being known, close to "conceal".
- improve = To improve results is to make them better. It does not oppose hiding.
- distort = To distort results is to misrepresent them, another way of misleading.

n| lethargic | The heat made the animals lethargic for most of the afternoon.
? "Lethargic" means without energy.
+ energetic = "Energetic" means full of energy.
- sluggish = "Sluggish" means slow and without energy, the same idea.
- hungry = Hunger is not on the scale of energy that the word describes.
- healthy = A healthy animal may still be lethargic in the heat.

n| expand | Most metals expand when they are heated.
? "Expand" means become larger.
+ contract = To contract is to become smaller, as metals do on cooling.
- extend = "Extend" means make longer, close to "expand".
- melt = Melting is a change of state, not a decrease in size.
- explode = To explode is to burst with violence. It is not a decrease in size.

n| novice | Even a novice can operate the new machine after an hour of training.
? A novice is a person who is new to a task.
+ expert = An expert has great skill and experience.
- beginner = "Beginner" means the same as "novice".
- trainer = A trainer teaches others. The opposite of being new to something is being skilled.
- labourer = A labourer does physical work and may be new or experienced.

n| adjacent | The two offices are in adjacent buildings.
? "Adjacent" means next to each other.
+ distant = "Distant" means far apart.
- adjoining = "Adjoining" means next to and touching, nearly the same.
- identical = Identical buildings look alike. The word is not about position.
- unequal = "Unequal" compares size or value, not position.

n| verbose | The report was so verbose that nobody read it to the end.
? "Verbose" means using more words than needed.
+ succinct = "Succinct" means expressed in few words.
- wordy = "Wordy" means the same as "verbose".
- boring = A verbose report is often boring. The words are not opposites.
- verbal = "Verbal" means expressed in words. It only looks similar.

n| voluntary | Attendance at the weekend workshop is voluntary.
? "Voluntary" means done by choice.
+ compulsory = "Compulsory" means required, with no choice.
- optional = "Optional" means left to choice, the same idea.
- free = "Free" describes cost here, not duty.
- occasional = "Occasional" describes how often something happens.

n| hostile | The visitors were surprised by the hostile tone of the letter.
? "Hostile" means unfriendly and aggressive.
+ cordial = "Cordial" means warm and friendly.
- bitter = A bitter tone is also unfriendly.
- formal = A formal letter may be friendly or unfriendly.
- hesitant = "Hesitant" means unsure, which does not oppose unfriendliness.

n| ascent | The ascent of the northern slope took the climbers two days.
? "Ascent" means the act of going up.
+ descent = "Descent" means the act of going down.
- assent = "Assent" sounds the same as "ascent" but means agreement.
- dissent = "Dissent" means disagreement. It is the opposite of "assent".
- summit = The summit is the highest point, where an ascent ends.

n| rigid | The school has rigid rules about the use of the laboratory.
? "Rigid" means fixed and not allowing change.
+ flexible = "Flexible" means able to change to suit conditions.
- strict = "Strict" is close to "rigid" when used of rules.
- unfair = A rule may be rigid and still fair.
- fragile = "Fragile" means easily broken and is not used of rules.

n| diligent | The prize goes to the most diligent worker in the group.
? "Diligent" means working with steady care and effort.
+ lazy = "Lazy" means unwilling to work.
- industrious = "Industrious" means hard-working, the same idea.
- clever = Cleverness is ability, not effort.
- junior = "Junior" is about rank.

n| obscure | The meaning of the last stanza remains obscure.
? "Obscure" means unclear or hard to understand here.
+ evident = "Evident" means clear and easily seen.
- vague = "Vague" means unclear, the same idea.
- profound = A profound meaning is deep, and it may be clear or unclear.
- poetic = A poetic meaning may be clear or unclear.

n| frugal | He led a frugal life even after he became the head of the firm.
? "Frugal" means simple and careful about spending.
+ extravagant = "Extravagant" means spending far more than needed.
- economical = "Economical" means careful about spending, the same idea.
- lonely = "Lonely" is about company, not spending.
- busy = "Busy" is about work, not spending.

n| reveal | The tests reveal a small crack in the wing.
? "Reveal" means make known or visible.
+ hide = To hide is to keep out of sight.
- expose = "Expose" means make visible, the same idea.
- repair = To repair a crack is to mend it. It does not oppose showing it.
- widen = To widen a crack is to make it larger.

n| superficial | The first inspection was only superficial.
? "Superficial" means on the surface, not deep.
+ thorough = "Thorough" means complete and in depth.
- hasty = "Hasty" is close to "superficial" when used of an inspection.
- official = An official inspection may be superficial or deep.
- superfluous = "Superfluous" means unnecessary. It only looks similar.

n| rebuke | The coach did not rebuke the players for losing the match.
? "Rebuke" means scold or criticise sharply.
+ praise = To praise is to express approval.
- reprimand = "Reprimand" means scold, the same idea.
- replace = To replace players is to use others in their place.
- train = To train is to teach a skill.

n| abundance | The valley is known for its abundance of wild flowers.
? "Abundance" means a very large quantity.
+ dearth = A dearth is a lack or shortage.
- profusion = "Profusion" means a great amount, the same idea.
- fragrance = A fragrance is a pleasant smell.
- variety = Variety is about different kinds, not about quantity.

n| commence | The repairs will commence on Monday.
? "Commence" means begin.
+ conclude = To conclude is to end.
- initiate = "Initiate" means start, the same idea.
- continue = To continue is to go on, neither starting nor ending.
- postpone = To postpone is to move to a later date. The work would still begin.

The antonym of the word benevolent is
? "Benevolent" means kind and wishing to do good. The prefix "bene-" means well.
+ malevolent = "Malevolent" means wishing to do harm. The prefix "male-" means badly.
- beneficial = "Beneficial" means helpful and shares the prefix "bene-".
- violent = "Violent" means using force. It rhymes but does not name ill will.
- charitable = "Charitable" means generous to those in need, close in meaning.

The antonym of the word optimum is
? "Optimum" means the most favourable.
+ worst = The least favourable is the opposite of the most favourable.
- best = "Best" means the same as "optimum".
- maximum = The maximum is the largest value, which may or may not be the best.
- average = An average value lies between the extremes. It is not the opposite end.
`

/* ── What an unreal condition tells us ── */
export const COUNTERFACTUAL = String.raw`
‘If the bridge had been inspected last year, the crack would have been found in time.’
? "If … had been …, … would have …" speaks about a past that did not happen.
+ The bridge was not inspected last year. = The form "had been inspected" with "would have" says that the condition was not met.
- The bridge was inspected last year, but the crack was missed. = The sentence says that an inspection would have found the crack, and that there was none.
- The bridge will be inspected this year. = The sentence says nothing about future plans.
- The crack appeared because the bridge was not inspected. = Inspection would have found the crack, not prevented it. The cause of the crack is not given.

‘Even if I had known that the shop was closed, I would have walked to the market’, Meera told Arif.
? "Even if I had known" describes knowledge that the speaker did not have.
+ Meera did not know that the shop was closed. = "Had known" in an unreal condition says that she did not know.
- Meera knew that the shop was closed. = This is the opposite of what "even if I had known" implies.
- Meera would have stayed at home if she had known. = She says that she would have walked to the market in any case.
- The shop is always closed on that day. = The sentence is about one occasion only.

‘Had the seeds been stored in a dry room, most of them would have sprouted.’
? "Had the seeds been stored" is another way of saying "If the seeds had been stored".
+ The seeds were not stored in a dry room. = The inverted form states a past condition that was not met.
- The seeds were stored in a dry room but did not sprout. = The form says that dry storage did not take place.
- All seeds sprout when they are stored in a dry room. = The sentence is about these seeds only, and says "most", not "all".
- Seeds sprout only in dry rooms. = Storage in a dry room is discussed, not the place of sprouting, and "only" is not supported.

‘If Kavya were taller, she could reach the top shelf without a stool.’
? "If … were …, … could …" describes a present that is not real.
+ Kavya cannot reach the top shelf without a stool. = The unreal form says that she is not tall enough, so at present she cannot reach it without a stool.
- Kavya will be able to reach the top shelf next year. = The sentence says nothing about the future.
- Kavya can reach the top shelf without a stool. = This is the opposite of what the unreal form says.
- Kavya cannot reach the top shelf even with a stool. = The phrase "without a stool" does not say that a stool would fail.

‘I wish I had taken the earlier train’, said Nikhil as he entered the hall.
? "I wish I had …" expresses regret about something that did not happen.
+ Nikhil did not take the earlier train. = A wish with "had taken" is about a past event that did not occur.
- Nikhil took the earlier train and reached too soon. = "I wish I had taken" says that he did not take it.
- The earlier train was cancelled. = The reason he did not take it is not given.
- Nikhil will take the earlier train next time. = The sentence expresses regret, not a plan.

‘But for the lifeguard, the boy would have drowned.’
? "But for" means "if it had not been for".
+ The boy did not drown. = "Would have drowned" describes a result that the lifeguard prevented.
- The boy drowned in spite of the lifeguard. = "But for the lifeguard" says that the lifeguard made the difference.
- The lifeguard was not present. = The sentence gives credit to the lifeguard, who must have been there.
- The boy could not swim at all. = He was in danger, but his skill in swimming is not mentioned.

‘If it had rained, the match would have been cancelled’, the organiser said after the final.
? "If it had rained" speaks about rain that did not come.
+ It did not rain. = The past perfect with "would have been" states an unreal past condition.
- The match was cancelled because of rain. = The unreal form says that neither the rain nor the cancellation took place.
- The match would be cancelled only in case of rain. = Other reasons for cancelling are not excluded.
- Rain was forecast for that day. = The sentence does not mention any forecast.

‘The new lamp uses less power than the old one; otherwise, we would not have bought it.’
? "Otherwise" means "if that were not so". The buying did happen.
+ The lamp's lower use of power was a necessary reason for buying it. = Without that quality "we would not have bought it", so the quality was necessary.
- They have not bought the new lamp. = "We would not have bought it" applies only to the unreal case. In fact it was bought.
- The new lamp was cheaper than the old one. = The sentence compares power, not price.
- Any lamp that uses less power would have been bought. = Lower power was necessary, but the sentence does not say that it was sufficient.

‘Unless the pump is repaired today, the field will not be watered tomorrow.’
? "Unless" means "if … not". The sentence gives a necessary condition for watering.
+ If the field is watered tomorrow, the pump was repaired today. = Without the repair there is no watering, so watering shows that the repair was made.
- If the pump is repaired today, the field will certainly be watered tomorrow. = The repair is necessary, but other things may still prevent watering.
- The pump will not be repaired today. = The sentence states a condition, not a fact about the repair.
- The field was not watered yesterday. = Yesterday is not mentioned.

‘Only when the last guest had left did the hosts sit down to eat.’
? "Only when" fixes the earliest moment at which the hosts sat down.
+ The hosts did not sit down to eat before the last guest had left. = "Only when" excludes every earlier moment.
- The hosts sat down to eat with the guests. = The guests had already left.
- The guests left because the hosts wanted to eat. = The sentence gives the order of events, not a cause.
- The last guest left without eating. = Nothing is said about whether the guests had eaten.

‘Ravi has stopped cycling to work.’
? "Has stopped" tells us something about the past as well as the present.
+ Ravi used to cycle to work. = One can stop only what one did before.
- Ravi has never cycled to work. = Then there would be nothing to stop.
- Ravi now drives to work. = He might walk, take a bus or work from home.
- Ravi sold his bicycle. = He may still own it and use it at other times.

‘If only the letter had reached her a day earlier!’
? "If only … had …" expresses regret about what did not happen in the past.
+ The letter did not reach her a day earlier. = The form expresses a wish about the past that was not fulfilled.
- The letter never reached her. = The speaker regrets the timing. "A day earlier" suggests that it did arrive.
- The letter was posted late. = The delay may have occurred for other reasons.
- She refused to read the letter. = Nothing is said about her response.
`

/*
  ── Passages ──
  First line may be "@sum" (best summary) or "@not" (cannot be inferred).
  A "@pq" block has no options: "P true | statement | reason" and the same for Q.
*/
export const PASSAGES = String.raw`
Honeybees returning to the hive perform a dance that tells other bees where food can be found. The angle of the dance shows the direction of the flowers in relation to the sun, and its duration shows the distance. When researchers moved a feeding dish further away, the dances of the returning bees became longer. Bees that had never visited the dish then flew to the new place without being led there.
? The last two sentences: the dance changed with the distance, and bees that had never been to the dish found it.
+ Bees can use the dance to find a place that they have not visited before. = Bees that had never visited the dish flew to its new place without being led.
- Bees can find food only by watching a dance. = "Only" is too strong. The passage does not say that there is no other way.
- The dance is longer when the food is of better quality. = The passage links duration to distance, not to quality.
- Bees cannot fly to flowers on cloudy days. = Cloudy days are not mentioned.

In the nineteenth century, many cities built sewers mainly because of the belief that bad smells caused disease. The belief was wrong, since many of these diseases were in fact spread by germs in water. Yet once waste was carried away from the streets and wells, deaths from cholera fell sharply. The engineers had solved the right problem for the wrong reason.
? The passage says that the belief was wrong, yet the sewers reduced deaths.
+ An action based on a mistaken theory can still produce a useful result. = The theory about smells was wrong, but the sewers built because of it reduced deaths.
- Bad smells were the true cause of cholera. = The passage calls this belief wrong.
- The engineers knew that germs in water spread disease. = They acted on the belief about smells, "the wrong reason".
- Sewers ended all deaths from cholera. = Deaths "fell sharply". That does not mean that they stopped.

Glass is easy to recycle because it can be melted and shaped again and again without losing quality. Paper is different. Each time it is recycled, its fibres become shorter, and after about five to seven rounds they are too short to hold together. Paper mills therefore mix some new fibre with the recycled fibre to keep the sheets strong.
? The fibres shorten in each round, and new fibre is added "to keep the sheets strong".
+ A supply of paper cannot be kept going for ever by recycling the same fibres alone. = After several rounds the fibres are too short, so new fibre is needed.
- Recycled paper is always weaker than recycled glass. = The strength of paper is not compared with that of glass.
- Recycling glass uses less energy than recycling paper. = Energy is not mentioned.
- Paper should not be recycled. = The passage describes a limit, not a reason to stop.

A town replaced its street lamps with brighter ones and found that accidents at night fell by a fifth in the next year. In the same year, however, the town also lowered the speed limit on its main roads. A neighbouring town that lowered the limit in the same way, but kept its old lamps, recorded almost the same fall in accidents.
? Both towns lowered the limit. Only one changed its lamps. The falls were almost equal.
+ The fall in accidents does not by itself show that the brighter lamps made the roads safer. = The neighbour had almost the same fall with its old lamps, so the lower limit may explain both.
- The brighter lamps caused the fall in accidents. = The neighbour's result gives another likely cause.
- Lower speed limits always reduce accidents by a fifth. = Two towns in one year cannot support "always".
- The neighbouring town had fewer accidents than the first town. = Only the size of the fall is compared, not the number of accidents.

The Atacama Desert in Chile is one of the driest places on Earth, yet people in some of its villages collect water every day. They hang fine nets on the hillsides, where thick fog drifts in from the ocean. Tiny drops settle on the threads, join together and run down into pipes. The method needs no fuel, but it works only where fog is frequent.
? The nets collect drops from fog, and the last sentence limits the method.
+ Very low rainfall does not always mean that water cannot be collected from the air. = The desert is one of the driest places, yet the nets collect water from fog.
- The method can supply water in any desert. = It "works only where fog is frequent", and not every desert has fog.
- The villages have no other source of water. = Other sources are neither mentioned nor excluded.
- The nets turn sea water into fresh water by heating it. = The nets catch fog drops, and no fuel or heating is used.

When a company offered its staff a choice of ten savings plans, fewer than half of them joined any plan. The next year it offered only three plans, and nearly three-quarters of the staff joined one. The terms of the three plans were the same as before. Nobody was told to join, and no reward was given in either year.
? The terms did not change and there was no pressure or reward. Only the number of plans changed.
+ Offering fewer options may have made it easier for the staff to choose. = The number of plans is the only change described, and more people joined.
- The three plans gave better returns than in the previous year. = The terms were the same as before.
- People always prefer to have fewer choices. = One company's staff cannot support "always".
- The staff joined because the company ordered them to. = The passage says that nobody was told to join.

Before clocks were common, each town set its time by the position of the sun, so noon in one town could be several minutes earlier than noon in another. This caused little trouble while people travelled on foot or by horse. Railways changed the situation. A timetable that covers many towns is useless unless all of them agree on the time, so railway companies pushed for a single standard time.
? Differences in local time became a problem only when railways needed common timetables.
+ The need for standard time grew when fast transport connected many towns. = Local time caused little trouble until railways and their timetables arrived.
- Railways were built in order to introduce standard time. = The order is reversed. Standard time was introduced to serve the railways.
- People had no means of telling the time before railways. = They used the position of the sun.
- Noon came at the same moment in all towns before standard time. = The passage says that it could differ by several minutes.

Coral animals get much of their food from tiny algae that live inside them and give them their colour. If the sea stays too warm for several weeks, the corals expel the algae and turn white. A white coral is not dead. If the water cools soon enough, the algae can return and the coral recovers. If the heat continues, the coral starves.
? Without the algae, the coral loses its food. Recovery depends on how soon the water cools.
+ The length of a warm period affects whether a white coral survives. = If the water cools soon the coral recovers, and if the heat continues it starves.
- A coral dies as soon as it turns white. = "A white coral is not dead."
- Algae cannot live in cool water. = The algae return when the water cools, so this contradicts the passage.
- Corals get their food only from algae. = They get "much of" their food from algae, not all.

A survey asked shoppers whether they would pay more for goods with less packaging. Four out of five said yes. When the same store placed two versions of a soap side by side, one in plain paper at a slightly higher price and one in a glossy box, only one customer in six chose the plain one.
? What shoppers said (four in five) differs greatly from what customers did (one in six).
+ What people say in a survey may not match what they do when they buy. = Four in five promised to pay more, but only one in six did so.
- Most shoppers lied on purpose in the survey. = The gap does not show a wish to deceive.
- Customers did not notice the plain version. = One in six chose it, and the passage does not say that the others failed to see it.
- Glossy boxes cost less to make than plain paper. = Selling prices are compared, not the costs of making the packaging.

Steel rusts because iron reacts with oxygen and water. Aluminium also reacts with oxygen, and does so even faster. But the thin layer of oxide that forms on aluminium sticks firmly to the metal and keeps out more oxygen. Rust, in contrast, is loose and flaky. It falls away and leaves fresh iron open to attack.
? The two oxides behave differently: one seals the metal and the other falls away.
+ How well a metal lasts in air depends on the kind of oxide layer that forms on it. = Aluminium reacts faster but is protected by its firm layer, while flaky rust does not protect iron.
- Aluminium lasts longer because it does not react with oxygen. = It reacts "even faster" than iron.
- Steel would not rust if it were kept in dry oxygen for a day, but aluminium would. = No such test is described, and aluminium does not rust.
- Rust protects the iron beneath it. = It falls away and leaves fresh iron open to attack.

Handwritten books were so costly in medieval Europe that a large library might own only a few hundred volumes, and some were chained to the desks. After printing with movable type spread in the fifteenth century, the price of a book fell to a small part of what it had been. Within a few generations, merchants and craftsmen, and not only scholars and nobles, owned books.
? The fall in price is followed by a wider group of owners.
+ The high price of handwritten books had limited who could own them. = Once the price fell, merchants and craftsmen began to own books.
- Every craftsman in Europe could read by the end of the fifteenth century. = Ownership by some craftsmen does not mean that all could read.
- Libraries chained books because readers damaged them. = Chaining is mentioned with cost. Damage is not mentioned.
- Printed books were of better quality than handwritten ones. = Quality is not compared.

The number of tigers counted in a forest rose from 40 to 60 between two surveys. In the first survey, observers looked for footprints. In the second, they used cameras placed along the paths, which record animals by day and night. The forest department is pleased with the figure but has asked for a third survey, using cameras again, before it draws a conclusion.
? The counting method changed between the surveys, and the department wants to repeat the second method.
+ The rise in the count could be partly due to the change of method. = Cameras record by day and night, so they may find animals that a footprint survey missed.
- The number of tigers in the forest certainly rose by 20. = The two methods differ, so the difference in counts may not be a real rise.
- The first survey counted some tigers twice. = Nothing suggests double counting.
- The department believes that cameras are unreliable. = It has asked for cameras to be used again.

Salt was once so valuable that it was taxed, traded over long distances and used as payment in some places. Its value did not come from its taste alone. Before refrigeration, salting was one of the few ways to keep meat and fish through the winter. When canning and later refrigeration spread, salt lost much of its importance in trade, although people continued to use it in cooking.
? Salt lost importance in trade when other ways to preserve food appeared.
+ Much of the historical value of salt came from its use in preserving food. = Its importance fell when canning and refrigeration took over that work, though cooking use continued.
- People stopped using salt after refrigeration spread. = They continued to use it in cooking.
- Salt was used as payment in every country. = The passage says "in some places".
- Salt became less important because it became scarce. = The reason given is new methods of preservation, not scarcity.

Noise in a hospital ward was measured before and after soft-closing bins and doors were fitted. The average noise level at night fell only slightly, but the number of sudden loud sounds fell by half. Patients reported that they slept much better, although the average had hardly changed.
? The average hardly changed, but sudden loud sounds were halved and sleep improved.
+ Sudden loud sounds may disturb sleep more than the average noise level suggests. = Sleep improved when the sudden sounds fell, while the average stayed nearly the same.
- The patients slept better because the ward became silent. = The average noise fell only slightly.
- Average noise level has no effect on sleep. = A small change in the average cannot show that it has no effect at all.
- Patients in other wards slept badly. = Other wards are not mentioned.

Many plants of the pea family have bacteria in their roots that turn nitrogen from the air into a form that plants can use. Farmers have long planted beans or clover in a field after a season of wheat, which uses up much of the nitrogen in the soil. When the bean plants are ploughed back into the ground, the soil is richer for the next wheat crop.
? Wheat uses nitrogen. The bean plants with their bacteria bring nitrogen from the air into the soil.
+ Growing beans between wheat crops can reduce the need to add nitrogen from outside. = The bacteria in bean roots supply usable nitrogen, which makes the soil richer for wheat.
- Wheat can use nitrogen directly from the air. = Wheat uses nitrogen in the soil. Only the bacteria use nitrogen from the air.
- Beans grow better than wheat in all soils. = The growth of the two crops is not compared.
- Farmers planted clover because they knew about the bacteria. = The practice is old. The passage does not say that farmers knew the reason.

An old study found that children who slept with a light on were more likely to become short-sighted. Many parents began to switch the lights off. Later research showed that short-sighted parents were more likely to leave a light on in the child's room, and that short sight often runs in families. When this was taken into account, the light made no difference.
? The later research gives a common cause: short-sighted parents both leave lights on and pass on short sight.
+ The link in the old study was due to a third factor and not to the light itself. = Once the parents' own short sight was considered, the light made no difference.
- Sleeping with a light on damages the eyes of children. = The later research found no difference due to the light.
- Short-sighted children ask their parents to leave the light on. = The passage speaks of the parents' habit, not of requests by children.
- The old study used false data. = The data may have been right. Its interpretation was the problem.

Concrete is weak when it is pulled but strong when it is pressed. Steel is strong in both cases but costs more and can rust. When steel bars are placed inside concrete, the bars take the pulling forces and the concrete takes the pressing forces and shields the steel from air and water. A crack in the concrete is therefore a matter of concern even if the structure is still strong enough.
? The concrete shields the steel, so a crack removes the shield.
+ A crack is a concern because it can let air and water reach the steel. = Concrete protects the bars from air and water, and steel can rust.
- A cracked structure will fall soon. = The passage says that it may still be strong enough.
- Concrete is used only because it is cheaper than steel. = Its strength under pressing and its protective role are also given.
- Steel bars are placed in concrete to take the pressing forces. = The bars take the pulling forces. The concrete takes the pressing forces.

For decades, geologists rejected the idea that continents move. The shapes of the coasts and the matching fossils on both sides of the Atlantic were well known, but no one could explain what force would move a continent. In the 1960s, new measurements of the ocean floor showed that it was spreading. With a mechanism in hand, most geologists accepted the idea within a few years.
? The evidence of coasts and fossils was known, but acceptance came with the mechanism.
+ The lack of an explanation of how continents move had delayed acceptance of the idea. = The idea was accepted soon after the spreading ocean floor supplied a mechanism.
- The matching fossils were discovered in the 1960s. = They "were well known" before that.
- Geologists rejected the idea because the coasts do not match. = The match of the coasts was known. The missing force was the problem.
- All geologists accepted the idea in the 1960s. = The passage says "most", and "within a few years".

A bakery noticed that it threw away about thirty loaves every evening. The owner tried baking thirty loaves fewer, but regular customers complained that the shelves looked empty and some stopped coming. The owner then baked the usual number and sold the last loaves at half price after 7 p.m. Waste fell to about five loaves, and the number of customers returned to its earlier level.
? Baking less drove customers away. The usual number with a late discount reduced waste and kept customers.
+ The later plan reduced waste without the loss of customers that the first plan caused. = Waste fell to about five loaves, and the number of customers came back to its earlier level.
- The bakery earned more from half-price loaves than from full-price loaves. = No earnings are given.
- Customers do not mind empty shelves if the bread is cheap. = They complained about empty shelves. Cheap bread with empty shelves was never tried.
- All the customers came after 7 p.m. when the discount began. = Only the last loaves were sold at that time.

Whales evolved from animals that lived on land. Their front flippers contain the same set of bones as a human arm, and some species still have small hip bones that are not attached to any legs. Fossils from Pakistan and Egypt show a series of forms, from animals with four legs to animals with tiny back legs that could not have supported them on land.
? The hip bones and the fossils with shrinking legs are traces of the ancestors on land.
+ Some features of living whales make sense as remains of ancestors that walked on land. = Hip bones without legs are explained by ancestors that had legs.
- Whales use their hip bones to swim faster. = No such use is mentioned.
- Humans evolved from whales. = Sharing a set of bones shows a common origin, not that one came from the other.
- Whales can still move on land for short distances. = The passage says nothing of the kind about living whales.

The first electronic calculators cost as much as a small car and were bought by banks and laboratories. As the price of chips fell, the makers did not simply sell the same machine for less. They made it smaller, added a battery and sold it to students and shopkeepers who had never thought of owning one. Within fifteen years, calculators were being given away as gifts.
? The makers used cheaper chips to reach new kinds of buyers.
+ Falling costs opened a market among people who had not been customers before. = Students and shopkeepers "had never thought of owning one" until cheap, small models appeared.
- Banks and laboratories stopped using calculators after fifteen years. = The passage does not say that the first buyers gave them up.
- The first calculators were powered by batteries. = Batteries were added later.
- The makers lost money because calculators were given away. = Gifts show how cheap they had become. Losses are not mentioned.

Some birds that nest on the ground pretend to have a broken wing when a fox comes near. The bird drags itself away from the nest, and the fox follows what seems to be easy prey. When the fox is far enough from the nest, the bird flies off. The act is not performed when a cow walks by, although a cow may step on the eggs.
? The act is used against a fox, a hunter, but not against a cow.
+ The bird responds differently to different kinds of animals near its nest. = It performs the act for a fox but not for a cow.
- The bird performs the act whenever its eggs are in danger. = A cow may step on the eggs, yet the act is not performed.
- Foxes always find the nest in the end. = The fox is led away. Later events are not given.
- The bird cannot fly while it has eggs. = It flies off when the fox is far enough away.

Paper maps are said to be dying, yet the sale of printed walking maps has risen in several countries. Shopkeepers say that buyers already own phones with map programs. They buy paper maps for places with a weak signal, for a wide view of an area, and for the pleasure of planning at a table.
? The buyers already have phones, but the paper map gives something that the phone does not.
+ A new technology may leave some uses in which an older one still serves better. = Phone owners still buy paper maps for a weak signal, a wide view and planning.
- People buy paper maps because they do not own phones. = The buyers already own phones with map programs.
- Map programs on phones are inaccurate. = Accuracy is not mentioned.
- The sale of printed maps of every kind has risen in all countries. = The passage speaks of walking maps in several countries.

A river that carries a lot of mud builds a delta where it meets the sea. The mud settles, new land forms, and the land slowly sinks under its own weight. As long as fresh mud arrives, the delta keeps its height. When dams upstream hold back the mud, the sinking continues but the building stops. Some deltas now lose land every year.
? Fresh mud balances the sinking. Dams remove the fresh mud.
+ A dam far from the coast can contribute to loss of land at the coast. = Dams upstream hold back the mud that keeps the delta above the sea.
- Deltas sink because of dams. = They sink under their own weight. Dams stop the building, not start the sinking.
- Removing mud from a river protects its delta. = The mud is what maintains the delta.
- All deltas are losing land. = The passage says "some deltas".

In a test, two groups learned the same list of words. One group read the list four times. The other read it once and then tried three times to recall it from memory. Five minutes later, the readers remembered slightly more. A week later, the group that had practised recalling remembered far more.
? The order of the two groups is reversed between five minutes and one week.
+ A method that seems better after a few minutes may be worse for long-term memory. = The readers led after five minutes but were far behind after a week.
- Reading a list has no effect on memory. = The readers remembered slightly more after five minutes, so reading had an effect.
- The second group spent more time on the list. = The times are not given. Both groups had four rounds.
- Recalling is the better method at every stage. = After five minutes the readers did slightly better.

Ships that arrive empty take in sea water to stay steady and let it out when they load cargo in another port. The water may contain eggs and young of sea animals from the first port. In a new place without their natural enemies, some of them multiply quickly and push out local species. Ships are therefore now required to treat this water or exchange it in the open ocean.
? The rule attacks the path by which animals travel from port to port.
+ The rule aims to reduce the spread of species between ports. = Treating or exchanging the water removes the eggs and young before the ship reaches the new port.
- Every animal carried in the water multiplies in the new port. = The passage says "some of them".
- Ships take in sea water in order to feed the crew. = They do so to stay steady.
- Local species are stronger than the newcomers. = Some newcomers push out local species.

A factory manager compared two machines. Machine A stopped twice a year, but each stop lasted a week because parts came from abroad. Machine B stopped every month, but a local mechanic repaired it within an hour. The manager chose Machine B, although its maker's brochure admitted that it failed more often.
? Total time lost: two weeks a year for A, about twelve hours a year for B.
+ The manager gave more weight to total time lost than to the number of failures. = B fails more often but loses only about twelve hours in a year, against two weeks for A.
- Machine B is the more reliable machine in terms of number of failures. = It fails about twelve times a year against two for A.
- Machine A costs more than Machine B. = Prices are not given.
- The brochure of Machine B hid its faults. = The brochure admitted that it failed more often.

Sunflowers are planted on some polluted sites because their roots take up metals such as lead from the soil. The plants are then cut and taken away. The method is slow and may need many seasons, but it costs much less than digging out the soil. The harvested plants must not be used as animal feed.
? The metals move from the soil into the plants, which explains the rule about feed.
+ The harvested plants may contain harmful metals. = The roots take up metals such as lead, which is why the plants must not be fed to animals.
- The plants destroy the metals in the soil. = The metals are taken up and carried away, not destroyed.
- The method is the quickest way to clean a site. = It is "slow and may need many seasons".
- Sunflowers grow only on polluted soil. = They are planted there for a purpose. "Only" has no support.

The Rosetta Stone carries the same text in three scripts: Greek and two forms of Egyptian writing. Scholars could read Greek, but the skill of reading Egyptian writing had been lost for more than a thousand years. By comparing names that appeared in all three versions, they worked out the sounds of some signs and, step by step, learned to read the rest.
? The known Greek text was the key to the unknown scripts.
+ A text in a known language helped scholars to read an unknown script. = They compared the Greek version, which they could read, with the Egyptian versions.
- Scholars learned Greek from the stone. = They could already read Greek.
- The Egyptian scripts were read easily as soon as the stone was found. = The work went "step by step".
- The three versions of the text had different meanings. = The stone carries "the same text".

A city made its buses free for a year. The number of passengers rose by 40 per cent, but traffic on the roads hardly changed. A survey found that most of the new passengers had earlier walked or cycled. Car owners said that they would use the buses only if they came more often.
? New passengers were mostly former walkers and cyclists. Car owners asked for more frequent service.
+ For car owners in the city, the fare was not the main obstacle to using the bus. = Free buses did not move them. They asked for more frequent buses.
- Free buses reduced the number of cars on the road. = Traffic hardly changed.
- The buses became less frequent when they were made free. = No change in frequency is reported.
- Most bus passengers in the city own cars. = Most new passengers had walked or cycled, and car ownership is not stated.

Bamboo can grow very quickly, and it grows again from its roots after it is cut, so it does not need to be replanted. It is strong for its weight and is used for scaffolding, floors and furniture. However, untreated bamboo attracts insects and rots in damp conditions, often within a few years.
? The first part gives advantages, and "however" gives a condition for long use.
+ Bamboo needs treatment if it is to last for many years in damp conditions. = Untreated bamboo rots in damp conditions, often within a few years.
- Bamboo is stronger than steel. = It is "strong for its weight". No comparison with steel is made.
- Bamboo must be planted again after each harvest. = It grows again from its roots.
- Treated bamboo never rots. = The passage does not say how long treated bamboo lasts.

The human eye has a small area in which there are no light-sensitive cells, because the optic nerve leaves the eye there. We do not normally notice a gap in what we see. The other eye covers the missing part, and even with one eye closed, the brain fills the gap with what surrounds it.
? The gap exists, but the other eye and the brain hide it from us.
+ What we seem to see is not always an exact copy of what the eye records. = The brain fills a part from which the eye sends no information.
- People with one eye always notice a gap in their view. = Even with one eye closed, the brain fills the gap.
- The optic nerve is sensitive to light. = The place where it leaves has no light-sensitive cells.
- The gap is caused by a disease of the eye. = It is a normal part of the human eye.

During a long drought, a farming district paid farmers to switch to drip irrigation, which wastes little water. Each field then needed less water. Yet the district's total use of water did not fall, because many farmers used what they saved to plant thirstier crops or to farm land that had been left dry.
? Water per field fell, but total use did not, because of how farmers used the saving.
+ Greater efficiency does not guarantee a fall in total use. = Each field needed less, but the saving was spent on thirstier crops and more land.
- Drip irrigation wastes more water than older methods. = It "wastes little water", and each field needed less.
- The farmers returned to their old methods of irrigation. = Nothing suggests that they gave up drip irrigation.
- The drought ended because less water was used. = The end of the drought is not mentioned.

Bread made with yeast rises because the yeast feeds on sugars in the dough and gives off carbon dioxide. The gas is trapped by gluten, a stretchy protein found in wheat. Dough made from rice flour contains no gluten. A baker who uses it must add another substance that can hold the gas, or the loaf will be flat.
? Rising needs two things: gas from the yeast and something that holds the gas.
+ Yeast alone is not enough to make a loaf rise well. = Without gluten or a substitute the gas escapes, and the loaf is flat.
- Yeast cannot feed on rice dough. = The trouble with rice dough is that it does not hold the gas.
- Gluten gives off carbon dioxide. = The yeast gives off the gas. Gluten traps it.
- Bread cannot be made from rice flour. = It can, if another substance that holds the gas is added.

A museum lent forty paintings to a small town for three months. Hotels were full, restaurants hired more staff, and the mayor called the show a success. An economist pointed out that visitors to the nearby beach towns had fallen in the same months by almost the same number, and that the region as a whole had gained very little.
? The town's gain was almost equal to the loss of the beach towns.
+ Much of the town's gain may have come from visitors who would otherwise have gone elsewhere in the region. = Visitors to the beach towns fell by almost the same number.
- The show did not attract visitors to the town. = Hotels were full and restaurants hired more staff.
- The beach towns lost visitors because of bad weather. = Weather is not mentioned.
- The town spent more on the show than it earned. = The cost of the show is not given.

Until the eighteenth century, sailors could find how far north or south they were by the height of the sun, but not how far east or west. That needed the exact time at a known port, and pendulum clocks failed on a rolling ship. John Harrison, a carpenter by training, spent decades building a sea clock that kept time in spite of motion and changes of temperature.
? Finding the east-west position needed the exact time, and Harrison's clock kept it at sea.
+ A clock that kept good time at sea made it possible to find a ship's east-west position. = That position needed the exact time at a known port, which pendulum clocks could not keep at sea.
- Sailors could not find their north-south position before Harrison. = They could do so by the height of the sun.
- Pendulum clocks did not work on land. = They failed "on a rolling ship".
- Harrison had been trained as a clockmaker. = He was "a carpenter by training".

Cities are often warmer at night than the villages around them. Roads and buildings store heat during the day and release it slowly after sunset, while fields and trees cool quickly. In one city, night temperatures in a district with many parks were two degrees lower than in a district of the same size without parks.
? Built surfaces hold heat, plants cool quickly, and the district with parks was cooler.
+ Adding parks is a possible way to lower night temperatures in a city. = The district with many parks was cooler at night, and plants cool quickly.
- Cities are warmer than villages at every hour of the day. = The passage speaks only of the night.
- Villages receive less sunlight than cities. = The difference comes from stored heat, not from sunlight received.
- Parks store heat and release it after sunset. = Roads and buildings do that.

Vaccination does not only protect the person who receives it. When enough people in a community are protected, a disease finds few new hosts and stops spreading. Babies who are too young to be vaccinated are then much less likely to catch it. If the share of vaccinated people falls, however, outbreaks can return even in a place that has been free of the disease for years.
? Protection of the unvaccinated depends on a high share of vaccinated people.
+ The risk to an unvaccinated baby depends partly on how many others are vaccinated. = When enough others are protected, babies are much less likely to catch the disease.
- A disease that has been absent for years cannot return. = Outbreaks can return if the share falls.
- Babies do not need protection from disease. = They are too young for the vaccine. That does not mean that they need no protection.
- Vaccination protects only the person who receives it. = The first sentence denies this.

A publisher sends every manuscript to two readers who do not know the author's name. Before this rule was made, manuscripts by well-known writers were accepted four times as often as those by unknown writers. After the rule, the difference became much smaller, although it did not disappear.
? Hiding the name reduced the difference but did not remove it.
+ The author's name had influenced at least some of the earlier decisions. = The gap became much smaller once the readers did not know the name.
- Well-known writers write no better than unknown writers. = Some difference remained, so this cannot be concluded.
- The readers can always guess who the author is. = The gap shrank, which suggests that they often cannot.
- Fewer manuscripts were accepted after the rule. = Only the ratio is discussed, not the number.

Ice floats because water expands when it freezes, which makes ice lighter than the same volume of water. In winter, a lake therefore freezes from the top. The layer of ice slows the loss of heat from the water below, and fish can live through the cold months in the liquid beneath it.
? The floating layer of ice protects the water below from further cooling.
+ If ice were denser than water, conditions for fish in cold lakes would probably be worse. = Ice would sink, and there would be no floating layer to slow the loss of heat.
- Fish survive the winter inside the ice. = They live in the liquid beneath the ice.
- Lakes freeze from the bottom upwards. = They freeze from the top.
- Water becomes heavier when it freezes. = It expands, so the same volume becomes lighter.

A clothing firm moved the last stage of its production from a distant country back to its main market. Labour there cost three times as much. But the firm could now see which colours were selling and dye the clothes within a week. It no longer had to sell large stocks of unpopular colours at a loss, and its total costs went down.
? Higher labour cost was accepted in return for fast response and less unsold stock.
+ The lowest labour cost does not always give the lowest total cost. = The firm paid three times as much for labour, yet its total costs went down.
- Labour in the main market cost less than abroad. = It cost three times as much.
- The firm moved all its production to the main market. = Only "the last stage" was moved.
- Customers paid a higher price for quick delivery. = Prices paid by customers are not mentioned.

Early photographs needed exposures of several minutes, so people had to sit completely still, often with a hidden metal stand behind the head. A smile is hard to hold for so long. By the time exposures became short, a serious face had become the custom, and it took many more years for smiling portraits to become common.
? The custom began with a technical limit but continued after the limit had gone.
+ A habit may continue after the reason for it has disappeared. = Serious faces remained the custom even when exposures had become short.
- People in early photographs were unhappy. = They looked serious because a smile is hard to hold.
- Smiling portraits became common as soon as exposures became short. = It took "many more years".
- Metal stands were used to make people smile. = They were used to keep the head still.

A phone company found that customers who called its help line were twice as likely to leave as those who never called. A manager suggested closing the help line. An analyst replied that people call when something has already gone wrong, and that among customers with a fault, those who called the help line were less likely to leave than those who did not.
? Callers already have a problem. Among customers with a problem, calling goes with staying.
+ Closing the help line might increase the number of customers who leave. = Among customers with a fault, those who called were less likely to leave.
- The help line causes customers to leave. = The fault comes before the call, so the call is not shown to be the cause.
- Customers who never call never have a fault. = The analyst speaks of customers with a fault who did not call.
- The analyst supports the manager's suggestion. = The analyst's reply gives a reason against it.

The Harappan cities had straight streets, covered drains and bricks of a standard ratio of sides. Their script appears on many small seals, but the inscriptions are very short and no text in two languages has been found. In spite of many claims, no reading of the script has been generally accepted.
? The passage gives the facts that make the script hard to read: short texts and no text in two languages.
+ Our knowledge of the Harappan cities comes largely from remains other than written texts. = The script has no accepted reading, so knowledge of streets, drains and bricks comes from the remains.
- The Harappans did not know how to write. = Their script appears on many seals.
- The script will never be read. = It has not been read so far. The future is open.
- The Harappans used long inscriptions on their buildings. = The inscriptions are "very short" and appear on seals.

@pq
A pendulum of a given length takes almost the same time for each swing, whether the swing is wide or narrow, as long as it is not very wide. A longer pendulum takes more time. This is why a pendulum clock that runs slow can be corrected by raising the bob a little. In hot weather the metal rod becomes slightly longer, and a simple pendulum clock loses time.
? A longer pendulum swings more slowly, so raising the bob (a shorter length) speeds the clock up.
P true | Raising the bob makes the pendulum swing faster. | Raising the bob shortens the pendulum, and a longer pendulum takes more time, so a shorter one takes less.
Q false | A simple pendulum clock gains time in hot weather. | The rod becomes longer in hot weather and the clock loses time.

@pq
Some of the oldest trees on Earth are bristlecone pines that grow high in dry mountains, where the soil is poor and the season for growth is short. They grow very slowly, and their dense wood resists insects and rot. Bristlecone pines planted in gardens with rich soil grow faster but usually live much shorter lives.
? Hard conditions go with slow growth and long life. Rich soil goes with fast growth and a shorter life.
P false | Bristlecone pines live longest in rich soil. | In gardens with rich soil they usually live much shorter lives.
Q true | For these trees, faster growth does not go with longer life. | In gardens they grow faster but usually live much shorter lives.

@pq
A lending library for tools was opened in a suburb. Members borrow drills, ladders and saws that most households use only a few times a year. In a survey, a third of the members said that they had cancelled a planned purchase because of the library. The local hardware shop, which had feared a loss, reported that it was selling more screws, paint and timber than before.
? The survey shows purchases that were cancelled. The shop reports higher sales of materials.
P true | Some members decided not to buy something because they could borrow it. | A third of the members had cancelled a planned purchase because of the library.
Q false | The library reduced the hardware shop's sales of paint. | The shop reported selling more paint than before.

@pq
Bats find their way in the dark by making high sounds and listening to the echoes. Some moths can hear these sounds and drop to the ground when a bat approaches. Certain tiger moths go further. They make clicking sounds of their own, and in experiments bats that were chasing them often turned away.
? The passage describes two defences: dropping to the ground and making clicks.
P false | All moths can hear the sounds made by bats. | The passage says that "some moths" can hear them.
Q false | The clicks of tiger moths attract bats. | Bats that were chasing them often turned away.

@pq
Tides are caused mainly by the pull of the moon. The sun also has an effect, a little less than half as strong. When the sun, the moon and the Earth are in a line, the two effects add up and the difference between high and low water is at its largest. When the sun and the moon pull at right angles, the difference is at its smallest.
? The size of the tide depends on how the pulls of the sun and the moon combine.
P true | The sun has some effect on the tides. | The passage says that the sun also has an effect, a little less than half as strong.
Q true | The difference between high and low water changes with the positions of the sun and the moon. | It is largest when they are in line with the Earth and smallest when they pull at right angles.

@pq
In the nineteenth century, sending a short telegram across the Atlantic cost about ten weeks' pay of a skilled worker when the first lasting cable opened. The price fell quickly in the following decades as more cables were laid. Newspapers were among the heaviest users from the start, and several of them shared the cost by forming agencies that sold the same report to many papers.
? The price fell as the number of cables grew. Newspapers shared the cost through agencies.
P true | Sharing reports was a way for newspapers to reduce the cost of telegrams for each paper. | Several papers shared the cost by forming agencies that sold one report to many papers.
Q false | The price of telegrams rose as more cables were laid. | The price fell quickly as more cables were laid.

@pq
A chemical that slows the ripening of fruit was tested on two boxes of bananas. The treated bananas stayed green for nine days longer than the untreated ones when both were kept at 20 degrees. When both boxes were kept at 13 degrees, the gain was only two days. The taste of the ripe fruit was judged to be the same in all cases.
? The gain was nine days at 20 degrees and two days at 13 degrees.
P false | The chemical spoils the taste of ripe bananas. | The taste was judged to be the same in all cases.
Q true | In this test, the benefit of the chemical was greater at the higher temperature. | The gain was nine days at 20 degrees but only two days at 13 degrees.

@pq
Most of the plastic that enters the sea is carried there by rivers. A study estimated that a large share of it comes from a limited number of rivers that pass through crowded areas without regular waste collection. Barriers across river mouths catch some of the plastic, but the authors argue that collecting waste on land would prevent more of it at a lower cost.
? The study links the plastic to rivers and missing waste collection, and the authors compare two remedies.
P true | The authors prefer collecting waste on land to placing barriers across river mouths. | They argue that it would prevent more plastic at a lower cost.
Q false | Barriers across river mouths catch all the plastic carried by a river. | The barriers catch only "some of the plastic".

@not
Lichens look like small plants, but each one is a partnership between a fungus and an alga. The fungus holds water and gives shelter, and the alga makes food from sunlight. Lichens grow on bare rock where few plants can live, but many kinds die when the air contains sulphur dioxide. Scientists have used maps of lichens to find out which parts of a city have clean air.
? Each option must be checked against the text. Three have support and one does not.
+ Lichens clean the air of a city. = Lichens show where the air is clean. The passage does not say that they clean it.
- A lichen is made up of more than one kind of organism. = This follows: it is a partnership between a fungus and an alga.
- The absence of many kinds of lichen may be a sign of polluted air. = This follows: many kinds die when the air contains sulphur dioxide.
- The fungus and the alga each contribute something to the partnership. = This follows: one gives water and shelter, the other makes food.

@not
A bicycle-sharing scheme started with 500 cycles at 50 stands. After six months, the operators found that cycles collected at the railway station every morning, while stands in residential areas were empty. They hired vans to move the cycles back. Later they gave a small credit to riders who left a cycle at an empty stand, and the use of the vans fell by half.
? Each option must be checked against the text. Three have support and one does not.
+ The scheme made a profit after the credit was introduced. = Income and costs are not given, so a profit cannot be inferred.
- Many riders used the cycles to reach the railway station in the morning. = This follows: cycles collected at the station every morning.
- A small reward changed the behaviour of some riders. = This follows: the vans were needed only half as much after the credit was offered.
- The vans were still used after the credit was introduced. = This follows: their use fell by half, not to zero.

@not
Lighthouses once needed keepers who lived in them, lit the lamps and wound the clockwork that turned the lens. Electric lamps and automatic switches removed most of this work during the twentieth century. Today ships find their position by satellite. Yet many lighthouses are kept in service, because a light that can be seen does not depend on a receiver on the ship.
? Each option must be checked against the text. Three have support and one does not.
+ Satellite receivers on ships fail often. = The light is a safeguard that needs no receiver. How often receivers fail is not stated.
- Most of the keepers' work was taken over by machines. = This follows: electric lamps and automatic switches removed most of it.
- Lighthouses still have some use for ships. = This follows: many are kept in service because the light needs no receiver.
- The lenses of some lighthouses were turned by clockwork. = This follows: the keepers wound the clockwork that turned the lens.

@not
The cheetah can run at about 100 kilometres per hour, but only for a short distance. After a chase it is so tired that it must rest before it eats, and lions or hyenas often take its food during this time. Cheetahs therefore hunt mostly by day, when lions and hyenas are less active.
? Each option must be checked against the text. Three have support and one does not.
+ Cheetahs run faster by day than by night. = The passage explains when they hunt, not how their speed changes.
- A cheetah does not always eat the animal that it has caught. = This follows: lions or hyenas often take its food.
- Avoiding other animals influences the time at which cheetahs hunt. = This follows: they hunt by day, when lions and hyenas are less active.
- A cheetah cannot keep its top speed for a long distance. = This follows: it runs at that speed "only for a short distance".

@not
In 1928 Alexander Fleming noticed that a mould had killed the bacteria around it on a dish that he had forgotten on his bench. He published the finding, but he could not produce the active substance in a pure and stable form. More than ten years later, a team at Oxford succeeded, and large-scale production began during the Second World War.
? Each option must be checked against the text. Three have support and one does not.
+ Fleming was a member of the team at Oxford. = The passage presents the team separately and does not say that Fleming belonged to it.
- The first observation was made partly by chance. = This follows: the mould grew on a dish that he had forgotten, not in a planned test.
- There was a gap of several years between the discovery and its large-scale use. = This follows: the pure substance came more than ten years later.
- Fleming made his finding known to others. = This follows: "He published the finding."

@not
A school moved the start of its first lesson from 7:30 to 8:30. Over the next year, late arrivals fell by a third and teachers reported fewer sleepy students in the first lesson. Marks in mathematics rose a little, but marks in languages did not change. Sports practice had to be moved to the evening, which some parents disliked.
? Each option must be checked against the text. Three have support and one does not.
+ The students did less homework after the change. = Homework is not mentioned.
- The change had at least one effect that some parents did not welcome. = This follows: some parents disliked sports practice in the evening.
- Marks did not rise in every subject. = This follows: marks in languages did not change.
- Some students still arrived late after the change. = This follows: late arrivals fell by a third, not to zero.

@not
Silk was made in China for many centuries before other countries learned the method. Taking silkworms out of the country was forbidden. According to tradition, two monks carried silkworm eggs to Constantinople in hollow canes in the sixth century, and silk was then produced there. Trade in Chinese silk continued, since the new producers could not match its quality at first.
? Each option must be checked against the text. Three have support and one does not.
+ Silk from Constantinople was cheaper than Chinese silk. = Quality is compared, but prices are not mentioned.
- China tried to keep control of silk production. = This follows: taking silkworms out of the country was forbidden.
- The story of the two monks is based on tradition. = This follows: the passage says "according to tradition".
- The first silk made in Constantinople was not as good as Chinese silk. = This follows: the new producers could not match its quality at first.

@not
Wind turbines produce most of their energy in strong winds, but they are stopped when the wind is too strong, because the forces could damage them. Solar panels produce nothing at night. In many regions, winter is windy and has little sun, while summer is sunny and calmer. A grid that uses both sources needs less storage than a grid that depends on only one of them.
? Each option must be checked against the text. Three have support and one does not.
+ A grid that uses both sources needs no storage at all. = It needs "less storage", which is not the same as none.
- A turbine may produce no energy even when there is plenty of wind. = This follows: turbines are stopped when the wind is too strong.
- In many regions, wind and sun make up for each other over the year. = This follows: winter is windy with little sun, and summer is the reverse.
- Solar panels cannot supply energy at all hours of the day and night. = This follows: they produce nothing at night.

@sum
People often say that children learn languages more easily than adults. In the first months of study, however, adults usually make faster progress, because they understand rules and know how to study. Children catch up and pass them only after long contact with the language, and their clearest advantage lies in pronunciation.
? A good summary must include both halves: the early lead of adults and the later lead of children.
+ Adults have an early advantage in learning a language, while children do better in the long run, above all in pronunciation. = It keeps both halves of the comparison and the special point about pronunciation.
- Children learn languages more easily than adults at every stage. = This is the common saying that the passage corrects.
- Adults should not try to learn a language, because their pronunciation is poor. = The passage gives no such advice.
- Children pronounce words clearly because they know the rules. = Knowledge of rules is an advantage of adults in the passage.

@sum
Many offices removed the walls between desks in the hope that people would talk to one another more. When two firms measured what happened, face-to-face talk fell by about 70 per cent, and the number of electronic messages rose. Workers who felt that they were being watched and heard all the time put on headphones and wrote to colleagues sitting a few metres away.
? The summary must give the hope and the opposite result.
+ In the firms studied, open offices reduced the personal contact that they were meant to increase. = The aim was more talk, but face-to-face talk fell by about 70 per cent.
- Open offices save money for firms. = Money is not mentioned.
- Workers in open offices talk so much that others need headphones. = Talk fell. Headphones were a response to being watched and heard.
- Electronic messages are better than personal talk. = The passage reports a change and does not judge which is better.

@sum
Drones can deliver medicines to villages that are cut off by floods. They are quick and need no road. But a drone carries only a few kilograms, cannot fly in strong wind and must be flown by trained staff. For regular supplies, health workers in one mountain region found that a repaired road and an ordinary van reached far more patients for the same money.
? The summary must hold both the use in emergencies and the limit for regular supply.
+ Drones are useful in emergencies, but for regular supply ordinary transport may serve more people at the same cost. = It joins the advantage in floods with the finding about the road and the van.
- Drones will soon replace vans in the delivery of medicines. = The finding for regular supplies points the other way.
- Drones are useless for health care. = They can deliver medicines to villages cut off by floods.
- Roads in mountain regions are always in good repair. = The road had to be repaired, and "always" has no support.

@sum
It is tempting to judge a forest by the number of trees planted. But when seedlings of a single fast-growing species are planted in rows and left alone, many die within a few years, and the rest support few birds or insects. In several projects, simply protecting land from grazing and letting local plants return gave a richer forest at a lower cost.
? The main point is a contrast between counting planted trees and letting a natural forest return.
+ The number of trees planted is a poor measure of success, and natural regrowth can give a better forest at a lower cost. = It covers the criticism of the count and the finding about protected land.
- Planting trees is always a waste of money. = The passage criticises one way of planting, not all planting.
- Fast-growing trees support many birds and insects. = Such plantings support few birds or insects.
- Grazing animals help forests to grow. = Land was protected from grazing so that plants could return.

@sum
Mistakes in a hospital are rarely due to one careless person. A label is hard to read, two bottles look alike, a nurse is at the end of a double shift, and a check is skipped because an alarm is ringing. Each of these is harmless on most days. When they occur together, a patient is harmed. Punishing the last person in the chain leaves the other causes in place.
? The main point is that several small causes combine, so blame on one person does not solve the problem.
+ Hospital mistakes usually result from several small causes together, so punishing one person does not prevent them. = It states the combination of causes and the weakness of punishment.
- Nurses cause most of the mistakes in hospitals. = The passage says that mistakes are rarely due to one careless person.
- Alarms should be removed from hospitals. = The alarm is one example in a chain. No such advice is given.
- Small problems in a hospital are never harmful. = They harm patients when they occur together.

@sum
Old recordings on tape are fading, and libraries are copying them into digital files. This is not the end of the work. Discs fail, file formats go out of use, and firms that store data close down. A stone inscription can be read after two thousand years without any care, but a digital file survives only if someone copies it again and again.
? The main point is that digital storage needs continuous care.
+ Digital copies are not permanent and must be renewed regularly to survive. = It captures the claim that a digital file survives only if it is copied again and again.
- Libraries should store recordings on stone. = Stone is used for comparison, not as advice.
- Copying old tapes into digital files is a mistake. = The passage says that the work does not end there, not that it is wrong.
- Tapes last longer than digital files. = The tapes are fading. No such comparison is made.

@sum
Small shops cannot match the prices of large online sellers. Those that survive tend to offer something that does not fit in a parcel: a repair while you wait, advice from someone who has used the tool, a class on Saturday morning. Some of them even sell online as well, but use the website mainly to bring people to the shop.
? The main point is that surviving shops compete on service, not on price.
+ Small shops can survive beside online sellers by offering personal services and not by competing on price. = It covers what they cannot do (match prices) and what they do instead.
- Small shops survive by selling at lower prices than online sellers. = They cannot match those prices.
- Small shops never sell online. = Some of them do.
- Large online sellers give better advice than small shops. = Advice is given as a strength of small shops.
`
