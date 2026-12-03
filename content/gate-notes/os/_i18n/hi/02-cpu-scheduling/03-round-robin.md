---
title: "Round robin और time quantum"
source: "3079843f7c268371fff6f11cbc60be921788d34a"
---

संदेह सुलझाने की कक्षा में एक शिक्षिका को सोचिए, जहाँ विद्यार्थियों की लंबी कतार है। अगर वह अगले विद्यार्थी को बोलने देने से पहले हर विद्यार्थी का संदेह पूरा सुलझा दे, तो 20 मिनट का सवाल पूछने वाला विद्यार्थी बाकी सबको रोके रखेगा, और 10 सेकंड के सवाल वाले विद्यार्थी को आधा घंटा इंतज़ार करना पड़ सकता है। इससे बेहतर तरीका है कि शिक्षिका हर विद्यार्थी को 2 मिनट दे। अगर संदेह सुलझ न पाए, तो विद्यार्थी कतार के आखिर में चला जाता है और अगले दौर में उसे 2 मिनट फिर मिलते हैं। इस तरह किसी को पहला जवाब पाने के लिए बहुत देर इंतज़ार नहीं करना पड़ता, और कोई भी पूरी कक्षा को हमेशा के लिए अपने कब्ज़े में नहीं रख सकता।

यही **round robin (RR)** है—हर time-sharing system के पीछे काम करने वाली scheduling policy। यह FCFS ही है, बस एक **timer** जुड़ जाता है। हर process एक बार में CPU को ज़्यादा से ज़्यादा एक **time quantum** के लिए इस्तेमाल कर सकता है; इसे **time slice** भी कहते हैं। quantum खत्म होते ही process को ready queue के आखिर में भेज दिया जाता है। इस पाठ में हम round robin को ध्यान से समझेंगे, क्योंकि GATE इससे कई तरह के सवाल पूछता है: Gantt chart बिल्कुल सही बनाना, खासकर तब जब 2 processes एक ही क्षण queue में शामिल हों; response time की सीमा निकालना; switches में समय लगने पर quantum चुनना; context switches गिनना; I/O करने वाले processes को schedule करना; और RR की तुलना FCFS और SJF से करना।

## यह पाठ कहाँ आता है

इस पाठ के लिए [पाठ 1](lesson:scheduling-basics) की सभी बातें ज़रूरी हैं: ready queue, dispatcher, timer interrupt से preemption, 5 criteria, Gantt charts और context switch की लागत। पाठ 2 (FCFS, SJF और SRTF) में वे policies हैं जिनसे हम round robin की तुलना करेंगे; आप चाहें तो यह पाठ पहले भी पढ़ सकते हैं, क्योंकि ज़रूरी बातें हम यहाँ फिर से बता देंगे। पाठ 4 (priority scheduling और multilevel queues) में हर priority level के अंदर round robin इस्तेमाल होता है, और multilevel feedback queue अलग-अलग quanta वाले round-robin queues का stack होती है।

:::table{#radar title="GATE में round robin से जुड़े सवाल" depth="quick"}
| क्या | विवरण |
|:--|:--|
| इस पाठ से जुड़े PYQs | 9 (1993, 1996, 1997, 1998, 2008 IT, 2012, 2014, 2020, 2022) |
| अंक | 1 अंक का 1 matching question (1997); 2 अंकों के 8 questions: 5 MCQ, 2 NAT, 1 single-answer MSQ |
| प्रकार 1 | शुरू से सभी jobs मौजूद हों और quantum 1 हो, तो RR में 1 job का completion time: 1993, 1996 |
| प्रकार 2 | RR की तुलना FCFS या SJF से करते हुए completion order या average turnaround time: 2012, 2020 |
| प्रकार 3 | quantum चुनना: switching cost के साथ response-time bound (1998); बहुत बड़ा quantum, RR को FCFS बना देता है (2008) |
| प्रकार 4 | CPU और I/O के loop में चलने वाले processes के साथ RR: 2014 |
| प्रकार 5 | context switches गिनना, या उनसे उल्टा चलकर bursts निकालना: 2022 |
| प्रकार 6 | time-sharing के लिए कौन-सी policy सही है (round robin): 1997 |
| परीक्षक क्या जाँचते हैं | हर quantum के बाद queue का सही क्रम, एक ही क्षण का नियम, बचा quantum आगे न बढ़ना, (n − 1)q + ns, q/(q + s), और यह कि turnaround time, q के साथ हमेशा एक ही दिशा में नहीं बदलता |
:::

## मुख्य विचार: FCFS के साथ timer

:::intuition{#rr-intuition title="थोड़ा-थोड़ा समय देकर बारी-बारी से चलिए" depth="standard"}
FCFS एक मायने में निष्पक्ष है: कोई किसी से आगे नहीं निकलता। लेकिन जिस process को CPU मिल जाता है, वह अपना पूरा burst खत्म होने तक उसे अपने पास रखता है। इसलिए कोई छोटा interactive job लंबी computation के पीछे फँस सकता है; इसे convoy effect कहते हैं। round robin, FIFO कतार की निष्पक्षता बरकरार रखता है और convoy effect हटा देता है: हर process को थोड़ी देर का turn मिलता है, और जिसे और समय चाहिए वह फिर कतार में लग जाता है। छोटे jobs 1 या 2 turns में पूरे होकर जल्दी निकल जाते हैं; लंबे jobs भी लगातार आगे बढ़ते रहते हैं; और **हर** process को एक तय सीमा के भीतर फिर CPU मिलता है। terminal पर type करने वाले व्यक्ति को ऐसी ही सीमित प्रतीक्षा चाहिए।
:::

:::definition{#rr-def term="Round-robin scheduling की परिभाषा" depth="standard"}
**Round robin**, ready queue को FIFO queue ही रखता है और एक **time quantum** $q$ तय करता है। dispatcher queue के front वाला process लेता है और timer को $q$ पर set करता है। इसके बाद इन 2 में से कोई 1 बात ज़रूर होती है:

1. timer खत्म होने से पहले process का CPU burst पूरा हो जाता है—वह समाप्त हो जाता है या I/O के लिए block हो जाता है। तब वह **अपनी इच्छा से** CPU छोड़ देता है, timer रद्द हो जाता है और dispatcher तुरंत अगला process ले लेता है। quantum का बचा हिस्सा बस खो जाता है; उसे बाद के लिए कभी नहीं बचाया जाता;
2. timer पहले 0 पर पहुँच जाता है: timer interrupt process को **preempt** कर देता है। process ready queue के **tail** पर चला जाता है और dispatcher अगला process ले लेता है।

नए processes और जिन processes का I/O पूरा हो गया है, वे भी tail पर शामिल होते हैं। round robin **preemptive** है और इसे burst lengths की जानकारी नहीं चाहिए।
:::

Queue FIFO है और preempt किए गए processes tail पर फिर जुड़ते हैं, इसलिए processes गोलाकार क्रम में बारी-बारी से चलते हैं। यही से round robin नाम पड़ा है। Silberschatz ready queue को **circular queue** कहते हैं; आप इसे processes का एक ring समझिए, जिसमें CPU pointer हर quantum पर 1 कदम आगे बढ़ता है।

:::trap{#trap-leftover title="बचा हुआ quantum आगे नहीं बढ़ाया जाता" depth="quick"}
अगर किसी process को सिर्फ 1 unit चाहिए, लेकिन quantum 2 है, तो वह 1 unit चलकर CPU छोड़ देता है। **अगला** process तुरंत नया और पूरा quantum पाकर शुरू होता है। कभी-कभी विद्यार्थी बाकी quantum के लिए CPU को idle छोड़ देते हैं, या अगले process को सिर्फ बचा हुआ हिस्सा दे देते हैं। दोनों बातें गलत हैं। quantum एक **अधिकतम सीमा** है, कोई तय अवधि नहीं।
:::

अब पाठ 1 के running example पर round robin देखिए, ताकि हम इसकी सीधी तुलना FCFS से कर सकें। processes हैं P1 (0 पर आता है, burst 5), P2 (1, 3), P3 (2, 8) और P4 (4, 2), तथा quantum 2 है।

:::viz{#rr-gantt-viz spec="os-rr-gantt" mode="animate" depth="standard"}
:::

:::table{#rr-table title="Running example पर round robin (q = 2)" depth="standard"}
| Process | AT | BT | CT | TAT = CT − AT | WT = TAT − BT | RT |
|:--|--:|--:|--:|--:|--:|--:|
| P1 | 0 | 5 | 14 | 14 | 9 | 0 |
| P2 | 1 | 3 | 11 | 10 | 7 | 1 |
| P3 | 2 | 8 | 18 | 16 | 8 | 2 |
| P4 | 4 | 2 | 10 | 6 | 4 | 4 |
| औसत | | | | 11.5 | 7 | 1.75 |
:::

पाठ 1 के FCFS से तुलना कीजिए: वहाँ average turnaround time 10, average waiting time 5.5 और average response time 5.5 थे। round robin में turnaround time और waiting time **खराब** हैं (11.5 और 7), लेकिन response time **बहुत बेहतर** है (1.75)। round robin का स्वभाव 1 पंक्ति में समझिए: सबको जल्दी पहला turn मिलता है, लेकिन jobs देर से पूरे होते हैं, क्योंकि हर job के बीच बाकी jobs के turns आते रहते हैं।

:::note{#rr-gate-note title="GATE में यह बात क्यों ज़रूरी है" depth="quick"}
GATE 2012 और 2020 में round robin के लिए completion order और average turnaround time का अंतर पूछा गया है—दोनों सीधे chart से मिलते हैं। **आम गलती:** हर slice के बाद queue लिखना भूल जाना, या preempt किए गए process को उसी क्षण आए process से पहले queue में रख देना। queue का 1 update छूटने से पूरा उत्तर बदल जाता है।
:::

:::trick{#rr-procedure title="Round-robin chart बिना गलती कैसे बनाएँ" depth="standard"}
कागज़ पर 3 चीज़ें रखिए: clock $t$, ready queue को बाएँ (front) से दाएँ (back) तक लिखा हुआ क्रम, और हर process के लिए “remaining” column।

1. Front वाला process लीजिए। वह $\min(q, \text{remaining})$ तक चलेगा। उसका bar और नया clock लिखिए।
2. उसे वापस queue में डालने से **पहले**, इस bar के दौरान आए या I/O पूरा करके लौटे हर process को उनके समय के क्रम में tail पर जोड़िए। जो process बिल्कुल नई clock value पर आया हो, उसे भी शामिल कीजिए।
3. अगर उसका समय अब भी बचा है, तो उन नए processes के **बाद** उसे tail पर जोड़िए; अगर समय नहीं बचा, तो उसका completion time लिखिए।
4. यही क्रम दोहराइए। अगर queue खाली है, तो अगले arrival तक CPU idle रहता है।

हर step के बाद पूरी queue लिखिए। GATE के RR सवालों के लगभग सभी गलत उत्तरों के पीछे queue का 1 update छूटना होता है।
:::

### हल किए उदाहरण: round-robin charts बनाना

::::example{#ex-rr-basic level="easy" title="3 jobs शुरू में ही मौजूद हैं" depth="quick"}
Jobs A, B और C समय 0 पर इसी क्रम में ready queue में हैं और उनके bursts 4, 2 और 3 हैं। $q = 2$ के साथ RR chart बनाइए और average turnaround time तथा response time निकालिए।

:::step{why="सभी jobs मौजूद हैं, इसलिए queue बस A, B, C है और हर job को ज़्यादा से ज़्यादा 2 मिलता है।"}
A 0–2 (2 बचे), B 2–4 (4 पर पूरा), C 4–6 (1 बचा)। अब queue: A, C.
:::

:::step{why="दूसरे round में A को ठीक 2 चाहिए, जबकि C को सिर्फ 1 चाहिए, इसलिए वह पहले छोड़ देता है।"}
A 6–8 (8 पर पूरा), C 8–9 (9 पर पूरा)।
:::

:::step{why="सभी jobs 0 पर आए थे, इसलिए TAT = CT और RT = पहली बार शुरू होने का समय।"}
TAT: A 8, B 4, C 9, औसत $21/3 = 7$। RT: A 0, B 2, C 4, औसत 2।
:::

:::answer
Average turnaround time 7 और average response time 2 है। ध्यान दीजिए, सबसे छोटा job B पहले पूरा हुआ, भले ही queue में वह दूसरे स्थान पर था। round robin छोटे jobs को उनकी lengths जाने बिना जल्दी पूरा होने का मौका देता है।
:::
::::

::::example{#ex-rr-arrivals level="medium" title="Slice के बीच में arrivals" depth="standard"}
P1 समय 0 पर आता है (burst 4), P2 समय 1 पर (burst 5), और P3 समय 3 पर (burst 2)। $q = 2$ के साथ RR chart बनाइए।

:::step{why="0 पर सिर्फ P1 मौजूद है। P2, P1 के slice के दौरान 1 पर आता है और queue में इंतज़ार करता है।"}
P1 0–2 (2 बचे)। 2 पर: नया आया P2 पहले, फिर P1। Queue: P2, P1.
:::

:::step{why="P3, P2 के slice के दौरान 3 पर आता है, इसलिए P2 के 4 पर लौटने से पहले वह tail पर जुड़ जाता है।"}
P2 2–4 (3 बचे)। 4 पर queue: P1, P3, P2.
:::

:::step{why="P1 और P3 दोनों को ठीक 2 चाहिए, इसलिए दोनों अपने-अपने slice के भीतर पूरे हो जाते हैं।"}
P1 4–6 (6 पर पूरा), P3 6–8 (8 पर पूरा), P2 8–10 और queue में अकेला होने के कारण 10–11 (11 पर पूरा)।
:::

:::answer
Completion times: P1 6, P3 8, P2 11; turnaround times: P1 6, P2 10, P3 5 (औसत 7); waiting times: 2, 5 और 3 (औसत 10/3 ≈ 3.33)। जब P2 के आखिरी 2 slices एक के बाद एक आते हैं, तो dispatcher फिर वही process चुनता है और कोई असली context switch नहीं होता।
:::
::::

## जब 2 processes एक ही क्षण queue में शामिल हों

2 विद्यार्थियों को सोचिए जो ठीक उसी क्षण शिक्षिका के दरवाज़े पर पहुँचते हैं, जब पिछले विद्यार्थी के 2 मिनट खत्म होते हैं। कतार के आखिर में पहले कौन जाएगा? इसका उत्तर पूरा chart बदल देता है, इसलिए हमें एक नियम तय करना होगा।

Running example में $t = 2$ पर फिर देखिए। एक ही क्षण 2 घटनाएँ होती हैं: P1 का quantum खत्म होता है और P3 आता है। दोनों को tail पर जाना है, लेकिन किस क्रम में?

:::definition{#tie-rule term="एक ही क्षण का नियम" depth="standard"}
जब कोई process समय $t$ पर preempt होता है और दूसरा process उसी समय $t$ पर **आता है** या I/O से लौटता है, तो round robin को तय करना होता है कि tail पर पहले कौन जुड़ेगा। इसके 2 conventions हैं:

- **Newcomer first (नए आने वाले को पहले):** आने वाला process पहले queue में जाता है और preempt किया गया process उसके पीछे। इसका तर्क है कि जब kernel timer interrupt संभाल रहा था, तब arrival समय $t$ पर वहाँ मौजूद था; preempt किया गया process उस handling के आखिर में वापस डाला जाता है।
- **Preempted first (preempt किए गए process को पहले):** preempt किया गया process पहले वापस डाला जाता है और नया process उसके पीछे। इसका तर्क है कि timer event को arrival से पहले process किया जाता है।

पाठ्यपुस्तकें यह क्रम तय नहीं करतीं; यह modelling का विकल्प है। **GATE के सवाल आम तौर पर बता देते हैं कि कौन-सा convention लेना है। जब वे नहीं बताते, तब answer keys और standard solutions newcomer first इस्तेमाल करते हैं।** यह पाठ्यक्रम और इसका simulator भी newcomer first इस्तेमाल करते हैं, जब तक सवाल कुछ और न कहे।
:::

:::viz{#tie-rule-viz spec="os-rr-tie-rule" mode="animate" depth="standard"}
:::

Animation के 2 charts $t = 2$ से अलग हो जाते हैं और आखिर तक फिर नहीं मिलते। Newcomer first में average turnaround time 11.5 और average waiting time 7 है; preempted first में ये 10.75 और 6.25 हैं। इसलिए convention कोई छोटी बात नहीं है—यह संख्यात्मक उत्तर बदल देता है।

:::trap{#trap-tie title="Slice के दौरान arrival होना tie नहीं है" depth="standard"}
यह नियम सिर्फ तब काम आता है जब arrival **बिल्कुल** quantum खत्म होने के क्षण हो। जो process slice के दौरान पहले ही आ चुका है, वह पहले से queue में है और दोनों conventions में preempt किए गए process से आगे रहेगा। जो process समय $t$ पर अपना burst पूरा करके system छोड़ देता है, उसके लिए क्रम तय करने का सवाल ही नहीं उठता। कई GATE सवाल इस तरह बने होते हैं कि उनमें exact tie होता ही नहीं; तब दोनों conventions एक ही chart देते हैं। इसलिए चिंता करने से पहले देखिए कि tie है भी या नहीं।
:::

::::example{#ex-rr-tie level="medium" title="वही jobs, 2 उत्तर" depth="standard"}
P1 समय 0 पर burst 4 के साथ आता है, P2 समय 2 पर burst 2 के साथ आता है, और $q = 2$ है। हर convention के अनुसार chart बनाइए और हर process का response time बताइए।

:::step{why="दोनों conventions t = 2 तक एक जैसे हैं: P1, 0–2 चलता है।"}
$t = 2$ पर P1 का quantum खत्म होता है और उसके 2 units बचे हैं; ठीक उसी समय P2 आता है।
:::

:::step{why="Newcomer first: queue बनती है P2, P1।"}
P2 2–4 (पूरा), P1 4–6 (पूरा)। Completion: P2 4, P1 6। Response: P1 0, P2 0.
:::

:::step{why="Preempted first: queue बनती है P1, P2, इसलिए P1 तुरंत फिर dispatch होता है।"}
P1 2–4 (पूरा), P2 4–6 (पूरा)। Completion: P1 4, P2 6। Response: P1 0, P2 2.
:::

:::answer
Newcomer first में P2 समय 4 पर और P1 समय 6 पर पूरा होता है। Preempted first में P1 समय 4 पर और P2 समय 6 पर पूरा होता है। Average turnaround time दोनों में संयोग से 4 है, लेकिन completion order और P2 का response time अलग है। जो सवाल पूछे “कौन-सा process पहले पूरा होता है”, उसका उत्तर दोनों conventions में अलग होगा। इसीलिए अच्छी तरह लिखे सवाल convention साफ बता देते हैं।
:::
::::

:::note{#recap-rr title="दोहराइए" depth="quick"}
round robin, FCFS के साथ timer है: front वाले process को ज़्यादा से ज़्यादा $q$ तक चलाइए, फिर उसे tail पर भेजिए। जो process पहले पूरा हो जाए, वह तुरंत system छोड़ देता है और अगले process को पूरा quantum मिलता है। जब arrival और quantum की expiry एक ही क्षण हों, तो GATE का सामान्य नियम newcomer को पहले queue में रखता है।
:::

## किसी process को कितनी देर इंतज़ार करना पड़ सकता है? Response-time bound

किसी व्यस्त बैंक के टोकन काउंटर को सोचिए: आपका turn खत्म होने पर आप टोकन लेते हैं और बोर्ड यह वादा करता है कि तय समय के भीतर आपका अगला टोकन आ जाएगा। round robin भी हर process से ऐसा ही वादा करता है, और हम साबित कर सकते हैं कि यह इंतज़ार ज़्यादा से ज़्यादा कितना हो सकता है।

round robin की सबसे बड़ी खूबी यही है कि किसी को अपने turn के लिए ज़्यादा देर इंतज़ार नहीं करना पड़ता। आइए, इस बात को सटीक रूप देते हैं।

:::theorem{#rr-response-bound name="(n − 1)q की सीमा" depth="standard"}
मान लीजिए $n$ processes, quantum $q$ वाले round robin में CPU साझा करते हैं, कोई process न आता है न जाता है, और switching की कोई लागत नहीं है। तब किसी process का turn खत्म होने के बाद उसे $(n - 1)q$ के भीतर फिर CPU मिल जाता है। अगर हर switch की लागत $s$ है, तो यह अंतर ज़्यादा से ज़्यादा $(n - 1)q + ns$ होगा, और एक turn की शुरुआत से अगले turn की शुरुआत तक का समय ज़्यादा से ज़्यादा $n(q + s)$ होगा।
:::

:::proof{#rr-response-bound-proof of="rr-response-bound" depth="standard"}
जब process $P$ का turn खत्म होता है और उसके पास अभी काम बचा है, तो वह queue के tail पर चला जाता है। उससे आगे बाकी $n - 1$ processes में से हर process ज़्यादा से ज़्यादा 1 बार होता है, क्योंकि हर process queue में सिर्फ 1 बार मौजूद होता है और कोई नया process नहीं आता। $P$ के फिर चलने से पहले उनमें से हर process को ज़्यादा से ज़्यादा 1 turn मिलता है और 1 turn की अवधि ज़्यादा से ज़्यादा $q$ होती है। इसलिए अंतर ज़्यादा से ज़्यादा $(n - 1)q$ है। Switching cost होने पर हर process बदलने की लागत $s$ है: बाकी $n - 1$ processes में से हर एक पर जाने के लिए 1 switch और $P$ पर लौटने के लिए 1 switch, यानी कुल $n$ switches। इसलिए अंतर ज़्यादा से ज़्यादा $(n - 1)q + ns$ होगा। इसमें $P$ के अपने turn $q$ को जोड़ने पर start-to-start cycle मिलती है $(n - 1)q + ns + q = n(q + s)$।
:::

:::viz{#response-bound-viz spec="os-rr-response-bound" mode="animate" depth="standard"}
:::

Silberschatz इस सीमा को इस तरह बताते हैं: ready queue में $n$ processes हों, तो हर process को CPU का $1/n$ हिस्सा ज़्यादा से ज़्यादा $q$ के chunks में मिलता है और कोई process अपने अगले quantum के लिए $(n - 1)q$ से ज़्यादा इंतज़ार नहीं करता। GATE 1998 switch-cost वाला रूप पूछता है: अगर हर process को हर $t$ seconds में कम से कम 1 बार CPU मिलना चाहिए, तो

$$ (n - 1)q + ns \le t \quad\Longrightarrow\quad q \le \frac{t - ns}{n - 1}. $$

हम $q$ को उतना **बड़ा** क्यों रखना चाहेंगे जितना यह सीमा अनुमति दे? क्योंकि switching में खोया CPU time का fraction $s/(q + s)$ है, जो $q$ बढ़ने पर घटता है (अगला भाग)। इसलिए सबसे अच्छा quantum वह सबसे बड़ा quantum है जो हर $t$ में turn देने का वादा फिर भी पूरा करे।

:::note{#bound-gate-note title="GATE में यह बात क्यों ज़रूरी है" depth="quick"}
यह bound ठीक GATE 1998 का सवाल है: $(n - 1)q + ns \le t$ को $q$ के लिए solve कीजिए। **आम गलती:** इसके बजाय start-to-start cycle $n(q + s) \le t$ इस्तेमाल करना। GATE 1998 के options सिर्फ end-to-start अर्थ से मेल खाते हैं। इसलिए जब सवाल में options हों, देखिए कि वे किस अर्थ से बने हैं।
:::

:::trap{#trap-bound-reading title="सवाल में किस अंतराल का अर्थ है?" depth="standard"}
“हर $t$ seconds में कम से कम 1 बार turn मिले” का अर्थ एक turn के **अंत** से अगले turn की शुरुआत तक लिया जा सकता है, जिससे $(n - 1)q + ns \le t$ मिलता है; या **शुरुआत से शुरुआत** तक, जिससे $n(q + s) \le t$, यानी $q \le t/n - s$ मिलता है। GATE 1998 के options सिर्फ पहले अर्थ से मेल खाते हैं। अगर सवाल साफ हो तो उसी का पालन कीजिए; अगर options दिए हों तो देखिए कि वे किस अर्थ से बने हैं।
:::

::::example{#ex-rr-response level="easy" title="अगले turn के लिए सबसे लंबा इंतज़ार" depth="quick"}
5 processes हमेशा ready हैं, quantum 20 ms है और switching की कोई लागत नहीं है। किसी process के 2 turns के बीच ज़्यादा से ज़्यादा कितने समय का इंतज़ार हो सकता है?

:::step{why="बाकी n − 1 = 4 processes में से हर process पहले ज़्यादा से ज़्यादा 1 quantum चलता है।"}
$(n - 1)q = 4 \times 20 = 80$ ms.
:::

:::answer
80 ms। 50 processes के साथ यही quantum लगभग 1 second का इंतज़ार संभव बना देगा, जिसे type करने वाला user महसूस करता है। यह bound processes की संख्या के साथ बढ़ता है, इसलिए load जाने बिना quantum नहीं चुना जा सकता।
:::
::::

::::example{#ex-rr-bound-switch level="medium" title="वादा पूरा रखने वाला सबसे बड़ा quantum" depth="standard"}
6 processes round robin में CPU साझा करते हैं। हर switch की लागत 2 ms है। हर process को अपना turn खत्म होने के बाद 100 ms के भीतर फिर CPU मिलना चाहिए। सबसे बड़ा quantum क्या होगा?

:::step{why="Turn के बाद के अंतराल में बाकी n − 1 quanta और n switches आते हैं।"}
$(n - 1)q + ns \le t$: $5q + 12 \le 100$.
:::

:::step{why="q के लिए solve कीजिए।"}
$q \le 88/5 = 17.6$ ms.
:::

:::answer
17.6 ms। 100 ms में से 12 ms हर हाल में switching में चला जाएगा; सिर्फ बचे 88 ms को बाकी 5 processes के quanta के रूप में बाँटा जा सकता है।
:::
::::

## Quantum कैसे चुनें

ऐसी फोन पर बातचीत को सोचिए जिसमें हर रुकावट के बाद आपको यह फिर से समझाना पड़े कि आप कहाँ तक बात कर चुके थे। बिना रोके जितनी देर आप बोल सकेंगे, switch में उतना ही कम समय खोएगा; लेकिन बाकी लोगों को अपनी बात कहने के लिए उतना ही ज़्यादा इंतज़ार करना पड़ेगा। quantum वही बिना रुके बोलने का समय है।

Quantum, round robin का एकमात्र नियंत्रण है और इसकी range के दोनों छोर खराब हैं।

:::theorem{#rr-large-q name="पर्याप्त बड़ा quantum, round robin को FCFS बना देता है" depth="standard"}
अगर quantum हर CPU burst के बराबर या उससे लंबा है, तो round robin ठीक FCFS जैसा schedule बनाता है।
:::

:::proof{#rr-large-q-proof of="rr-large-q" depth="standard"}
जब $q \ge$ हर burst हो, तो burst खत्म होने से पहले timer कभी expire नहीं होता। इसलिए कोई process कभी preempt नहीं होता: हर dispatched process अपने burst के अंत तक चलता है। Processes arrival के क्रम में FIFO queue के tail पर जुड़ते हैं और dispatcher हमेशा front वाला process लेता है। यही FCFS की परिभाषा है। (हर बार timer interrupt फिर भी set किया जाता है, जिससे बहुत थोड़ी लागत आती है, लेकिन schedule नहीं बदलता।)
:::

इसलिए $q$ बढ़ने पर round robin धीरे-धीरे FCFS और उसके convoy effect की ओर जाता है। $q$ घटाने पर उल्टा होता है: turns छोटे होते हैं, response जल्दी मिलता है और limit में $n$ processes में से हर process ऐसा लगता है मानो अपने processor पर $1/n$ speed से चल रहा हो। Silberschatz इस limit को **processor sharing** कहते हैं। लेकिन यह सिर्फ एक limit है, क्योंकि हर turn के साथ context switch की लागत आती है।

:::derivation{#rr-utilisation of="rr-def" depth="standard"}
मान लीजिए हर process CPU-bound है, इसलिए हर turn पूरा quantum इस्तेमाल करता है और हर switch की लागत $s$ है। तब CPU का समय दोहराए जाने वाले blocks में बँट जाता है: $q$ useful units के बाद $s$ units का 1 switch। Useful fraction है

$$ U = \frac{q}{q + s}, \qquad \text{wasted fraction} = \frac{s}{q + s}. $$

अगर किसी process के bursts quantum से छोटे हों, जैसे I/O-bound process के bursts की length $b < q$ हो, तो भी हर burst के साथ 1 switch की लागत आती है। इसलिए ऐसे processes के लिए useful fraction $b/(b + s)$ है: अब quantum का कोई असर नहीं रहता, क्योंकि वे इसे कभी पूरा इस्तेमाल नहीं करते। सामान्य रूप में, पाठ 1 की तरह, useful utilisation $W/(W + I + ks)$ है, जहाँ work $W$, idle time $I$ और $k$ switches हैं।
:::

:::viz{#overhead-viz spec="os-rr-overhead" mode="animate" depth="standard"}
:::

इसलिए quantum को **switch time की तुलना में बड़ा** होना चाहिए, ताकि $s/(q + s)$ छोटा रहे; और **लोगों के लिए स्वीकार्य response time की तुलना में छोटा**, ताकि $(n - 1)q$ छोटा रहे। किताबें व्यावहारिक उत्तर इस तरह देती हैं:

- Silberschatz: quanta आम तौर पर 10 से 100 ms होते हैं, जबकि context switch में 10 µs से भी कम समय लगता है। इसलिए direct switching cost, quantum के 0.1 % से भी कम है। एक सामान्य नियम है कि लगभग **80 % CPU bursts, quantum से छोटे होने चाहिए**, ताकि ज़्यादातर bursts 1 turn में पूरे हो जाएँ।
- Tanenbaum: बहुत छोटा quantum switches में CPU बर्बाद करता है; बहुत लंबा quantum छोटे interactive requests का response खराब कर देता है। कुछ दशक milliseconds का quantum अक्सर उचित समझौता होता है।
- Stallings: quantum, किसी **सामान्य interaction** में लगने वाले समय से थोड़ा लंबा होना चाहिए, ताकि सामान्य request 1 turn में पूरी हो जाए और user को सिर्फ 1 बार इंतज़ार करने के बाद जवाब दिख जाए।
- OSTEP एक छिपी लागत भी बताता है: switch के बाद caches, TLB और branch predictors दूसरे process की state से भरे रहते हैं, इसलिए नया process कुछ देर धीरे चलता है। Slice को पर्याप्त लंबा रखने से यह लागत कई काम में बँट जाती है, यानी **amortise** हो जाती है।

:::note{#quantum-gate-note title="GATE में यह बात क्यों ज़रूरी है" depth="quick"}
GATE range के दोनों छोर जाँचता है: IT 2008 (हर burst से लंबा quantum FCFS में बदल जाता है) और overhead fraction $s/(q + s)$। **आम गलती:** यह मान लेना कि “quantum छोटा करने से performance हमेशा बेहतर होती है”। इससे response time बेहतर होता है, लेकिन switching overhead बढ़ता है और average turnaround time ज़रूरी नहीं कि बेहतर हो।
:::

:::trap{#trap-small-q title="छोटा quantum हमेशा बेहतर नहीं होता" depth="standard"}
छोटा quantum **response time** बेहतर करता है, लेकिन कुल काम कभी कम नहीं करता। वास्तविक switching costs के साथ तो यह overhead **बढ़ाता** है। इससे average turnaround time बेहतर होना भी ज़रूरी नहीं है; अगला भाग दिखाता है कि $q$ बदलने पर turnaround time ऊपर-नीचे होता है। इसलिए “time quantum घटाने से performance हमेशा बेहतर होती है” जैसे कथन गलत हैं।
:::

::::example{#ex-rr-util level="easy" title="CPU-bound load में useful share" depth="quick"}
Quantum 8 ms है और एक switch की लागत 2 ms है। सभी processes CPU-bound हैं। CPU time का कितना fraction useful work करता है?

:::step{why="हर पूरे quantum के बाद 1 switch आता है।"}
$U = q/(q + s) = 8/10$.
:::

:::answer
80 %, यानी CPU time का 1/5 हिस्सा switching में खो जाता है। Quantum दोगुना करके 16 ms करने पर $16/18 \approx
88.9\%$ मिलता है; आधा करके 4 ms करने पर $4/6 \approx 66.7\%$ मिलता है।
:::
::::

::::example{#ex-rr-short-bursts level="medium" title="जब bursts, quantum से छोटे हों" depth="standard"}
हर process I/O-bound है: वह 3 ms compute करता है और फिर I/O के लिए block हो जाता है। Quantum 10 ms और switch की लागत 1 ms है। मान लीजिए CPU कभी idle नहीं होता, तब useful utilisation क्या है? अगर quantum 50 ms हो तो क्या होगा?

:::step{why="हर burst timer से पहले खत्म होता है, इसलिए हर 3 ms burst के बाद 1 switch आता है।"}
$U = 3/(3 + 1) = 75\%$.
:::

:::step{why="लंबे quantum तक कभी पहुँचा ही नहीं जाता, इसलिए कुछ नहीं बदलता।"}
$q = 50$ ms के साथ भी: $3/4 = 75\%$.
:::

:::answer
दोनों स्थितियों में 75 %। जब bursts, quantum से छोटे हों, तो overhead burst length तय करती है, quantum नहीं। इसीलिए सामान्य नियम burst lengths को देखता है: जब ज़्यादातर bursts 1 quantum में समा जाएँ, तो quantum बढ़ाने से ज़्यादा लाभ नहीं मिलता।
:::
::::

::::example{#ex-rr-choose-q level="gate" title="2 लक्ष्य पूरे करने वाला quantum" depth="standard"}
10 processes हमेशा ready हैं। एक switch की लागत 0.5 ms है। डिज़ाइनर चाहता है कि (a) जब हर quantum पूरा इस्तेमाल हो, तब switching में CPU time का ज़्यादा से ज़्यादा 10 % लगे, और (b) हर process को अपना turn खत्म होने के बाद 60 ms के भीतर फिर CPU मिले। कौन-से quanta दोनों लक्ष्य पूरे करते हैं?

:::step{why="Overhead s/(q + s) का ज़्यादा से ज़्यादा 0.1 होने का अर्थ है q ≥ 9s।"}
$0.5/(q + 0.5) \le 0.1 \iff q + 0.5 \ge 5 \iff q \ge 4.5$ ms.
:::

:::step{why="Response target, GATE 1998 का bound है जिसमें n = 10, s = 0.5, t = 60 हैं।"}
$9q + 10 \times 0.5 \le 60 \iff q \le 55/9 \approx 6.11$ ms.
:::

:::answer
ऐसा कोई भी $q$, जिसमें $4.5 \le q \le 55/9 \approx 6.11$ ms हो। अगर system बढ़कर 13 processes का हो जाए, तो response bound $q \le (60 - 6.5)/12 \approx 4.46$ ms हो जाएगा और **कोई भी** quantum दोनों लक्ष्य पूरे नहीं करेगा। डिज़ाइनर को तेज़ switch लेना होगा या किसी लक्ष्य में ढील देनी होगी।
:::
::::

::::example{#ex-rr-fcfs-limit level="easy" title="हर burst से लंबा quantum" depth="quick"}
Running example (P1 0/5, P2 1/3, P3 2/8, P4 4/2) को $q = 8$ के साथ round robin में चलाइए। पाठ 1 के FCFS chart से तुलना कीजिए।

:::step{why="सबसे लंबा burst 8 है, इसलिए कोई process कभी preempt नहीं होता।"}
P1 0–5, P2 5–8, P3 8–16, P4 16–18.
:::

:::answer
यह बिल्कुल FCFS chart है, जिसमें average turnaround time 10 और waiting time 5.5 है। कोई भी $q \ge 8$ यही chart देता है; $q = 7$ पर chart अलग हो जाता है, क्योंकि P3, 7 units के बाद preempt हो जाएगा।
:::
::::

## Quantum बदलने पर turnaround time

4 दोस्तों को सोचिए जो 1 पेंसिल साझा करते हैं और हर एक को 1 बार में q seconds लिखने की अनुमति है। क्या q बढ़ाने से हर दोस्त कुल मिलाकर जल्दी लिख पूरा कर लेगा? शायद नहीं। कभी-कभी पेंसिल का छोटा turn, छोटा नोट लिखने वाले दोस्त को बाकी लोगों के बीच से जल्दी लिखकर निकल जाने देता है, और कुल समय हैरान करने वाले तरीके से बदल जाता है।

स्वाभाविक लगता है कि लंबे quantum से average turnaround time हमेशा घटेगा, क्योंकि कम रुकावटों का अर्थ जल्दी completion होना चाहिए। लेकिन ऐसा नहीं है, और GATE इसी बात की जाँच करता है।

:::viz{#quantum-sweep-viz spec="os-rr-quantum-sweep" mode="animate" depth="standard"}
:::

:::table{#sweep-table title="Running example: हर quantum पर average turnaround time" depth="standard"}
| q | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 या अधिक |
|:--|--:|--:|--:|--:|--:|--:|--:|--:|
| औसत turnaround time | 11 | 11.5 | 10.25 | 11.25 | 9.75 | 10 | 10.25 | 10 (FCFS) |
| Context switches की गिनती | 13 | 8 | 5 | 5 | 4 | 4 | 4 | 3 |
:::

Turnaround time बढ़ता है, घटता है, फिर बढ़ता है, फिर घटता है। इसका कारण यह है कि **processes कम turns में पूरे हो पाते हैं या नहीं**। $q = 5$ पर P1 (burst 5) आखिर में लौटने के बजाय अपने पहले turn में ही पूरा हो जाता है। $q = 6$ पर कोई नया process 1 turn में नहीं समाता, लेकिन अब P3, P4 से पहले 6 units लगातार चलता है, जिससे P4 और पीछे धकेल जाता है। सामान्य सीख, जिसे Silberschatz भी दिखाते हैं, यह है कि average turnaround time तब बेहतर होता है जब **ज़्यादातर processes अपना अगला CPU burst एक ही quantum में पूरा कर लें**; ऐसे points के बीच यह किसी भी दिशा में बदल सकता है। इसके उलट, इस example में switches की संख्या $q$ बढ़ने पर कभी नहीं बढ़ती, क्योंकि हर burst को $\lceil b/q \rceil$ turns चाहिए।

:::derivation{#rr-equal-jobs of="rr-def" depth="standard"}
जब सभी jobs की length समान होती है, तब round robin सबसे खराब स्थिति में होता है। $n$ jobs लीजिए, हर एक की length $L$ है, सभी समय 0 पर मौजूद हैं, $q$ से $L$ पूरा-पूरा विभाजित होता है और switching की कोई लागत नहीं है। हर round में हर job को $q$ मिलता है, इसलिए आखिरी round में भी सभी jobs चल रहे होते हैं। यह round $nL - nq$ पर शुरू होता है। इस round में वे एक के बाद एक $nL - (n-1)q, \dots, nL - q, nL$ पर पूरे होते हैं। Average completion time और turnaround time है

$$ nL - \frac{(n - 1)q}{2}. $$

FCFS उन्हें $L, 2L, \dots, nL$ पर पूरा करता है, जिनका औसत $\frac{(n + 1)L}{2}$ है, जो लगभग आधा है। $q \to 0$ पर round robin का औसत $nL$ की ओर जाता है: हर job बिल्कुल आखिर में पूरा होता है। round robin, हर completion को देर से करके response time बेहतर बनाता है।
:::

::::example{#ex-rr-equal-jobs level="gate" title="समान length के 3 jobs" depth="standard"}
6 units के 3 jobs समय 0 पर मौजूद हैं। $q = 2$ के साथ round robin और FCFS में average turnaround time निकालिए।

:::step{why="हर round हर job को 2 units देता है; हर job को 3 rounds चाहिए।"}
Rounds 6, 12 और 18 पर खत्म होते हैं। आखिरी round में J1 12–14, J2 14–16, J3 16–18 चलता है।
:::

:::step{why="n = 3, L = 6, q = 2 के साथ formula nL − (n − 1)q/2 इस्तेमाल कीजिए।"}
$18 - 2 \times 2/2 = 16$; सीधे गिनने पर $(14 + 16 + 18)/3 = 16$.
:::

:::step{why="FCFS उन्हें एक के बाद एक चलाता है।"}
Completions 6, 12, 18: औसत 12।
:::

:::answer
Round robin 16, FCFS 12। round robin का average response time 2 है (पहली बार शुरू होने के समय 0, 2 और 4), जबकि FCFS का 6 है (शुरुआत 0, 6 और 12 पर)। काम वही है, लेकिन दोनों की ताकत अलग-अलग दिशाओं में है।
:::
::::

::::example{#ex-rr-sweep level="gate" title="Quantum के हिसाब से turnaround time की table बनाना" depth="standard"}
Jobs J1, J2, J3, J4 समय 0 पर इसी क्रम में मौजूद हैं और उनके bursts 3, 5, 2, 6 हैं। $q = 1, 2, \dots, 6$ के लिए average turnaround time निकालिए।

:::step{why="q = 1: हर job हर round में 1 unit आगे बढ़ता है; छोटे jobs जल्दी बाहर निकल जाते हैं।"}
Completions J3 7, J1 9, J2 14, J4 16: औसत $46/4 = 11.5$।
:::

:::step{why="q = 2 और q = 3: q बढ़ने पर J1 (3) और J3 (2) को कम turns चाहिए।"}
$q = 2$: J3 6, J1 9, J2 14, J4 16, औसत 11.25। $q = 3$: J1 3, J3 8, J2 13, J4 16, औसत 10।
:::

:::step{why="q = 4: अब J3 को J2 के लंबे पहले slice के पीछे इंतज़ार करना पड़ता है।"}
J1 3, J3 9, J2 14, J4 16: औसत 10.5, जो $q = 3$ से भी खराब है।
:::

:::step{why="q = 5 और q = 6: J2 एक turn में समा जाता है; 6 से आगे यह FCFS है।"}
J1 3, J2 8, J3 10, J4 16: दोनों के लिए औसत 9.25।
:::

:::answer
11.5, 11.25, 10, 10.5, 9.25, 9.25। $q = 4$ का मान घटते क्रम को तोड़ देता है, इसलिए यहाँ भी “quantum बड़ा, turnaround time छोटा” वाला अनुमान गलत साबित होता है। हर step के लिए बस ध्यान से chart बनाना है; परीक्षक असल में इसी trend के बारे में पूछते हैं।
:::
::::

::::example{#ex-ps level="gate" title="Processor-sharing की limit" depth="standard"}
2, 5 और 8 units के jobs समय 0 पर मौजूद हैं। Switching की कोई लागत नहीं है और quantum को बहुत छोटा बना दिया जाता है। Limit $q \to 0$ में हर job कब पूरा होगा?

:::step{why="जब तीनों jobs चल रहे हों, हर एक को CPU का 1/3 हिस्सा मिलता है।"}
2-unit वाला job तब पूरा होता है जब हर job को 2 units मिल चुके हों: $3 \times 2 = 6$ पर।
:::

:::step{why="अब 2 jobs CPU साझा करते हैं; 5 तक पहुँचने के लिए हर एक को 3 और units चाहिए।"}
5-unit वाला job $6 + 2 \times 3 = 12$ पर पूरा होता है।
:::

:::step{why="आखिरी job अपने आखिरी 3 units के लिए अकेला चलता है।"}
वह $12 + 3 = 15$ पर पूरा होता है।
:::

:::answer
6, 12 और 15। छोटे quantum वाला round robin इन values के करीब पहुँचता है: $q = 1$ पर यह 4, 11 और 15 देता है, $q = 0.1$ पर 5.8, 11.9 और 15 देता है, और $q$ जितना छोटा होगा, values उतनी करीब होंगी। Processor sharing, time-sharing की आदर्श “सभी एक साथ चल रहे हैं” वाली तस्वीर है, जो सिर्फ तब हासिल हो सकती है जब switching की कोई लागत नहीं हो।
:::
::::

:::note{#recap-quantum title="दोहराइए" depth="quick"}
हर burst के बराबर या उससे लंबा quantum FCFS देता है; बहुत छोटा quantum processor sharing देता है, लेकिन CPU को switches में बर्बाद करता है। पूरे इस्तेमाल होने वाले quanta के लिए useful share $q/(q + s)$ है। $q$ को $s$ की तुलना में बड़ा और response target $(n - 1)q + ns$ की तुलना में छोटा चुनिए। Average turnaround time, $q$ के साथ हमेशा एक ही दिशा में नहीं बदलता; जब ज़्यादा bursts 1 quantum में समाते हैं, तब यह बेहतर होता है।
:::

## एक job का completion time: आसान shortcut

GATE 1993 और 1996 में quantum 1 वाले round robin के लिए सिर्फ 1 job का completion time पूछा गया है। पूरा chart बनाकर उत्तर निकाला जा सकता है, लेकिन गिनने का एक तेज़ तरीका भी है।

:::theorem{#rr-q1-shortcut name="Quantum 1 में completion time" depth="standard"}
मान लीजिए $n$ jobs समय 0 पर एक तय क्रम में मौजूद हैं, उनके bursts integers हैं, round robin में $q = 1$ है और switching की कोई लागत नहीं है। Job $p$, जिसका burst $b_p$ है, इस समय पूरा होता है

$$ C_p = \sum_{j \text{ before } p} \min(b_j, b_p) \;+\; b_p \;+\; \sum_{j \text{ after } p} \min(b_j, b_p - 1). $$
:::

:::proof{#rr-q1-shortcut-proof of="rr-q1-shortcut" depth="standard"}
$q = 1$ और सभी jobs मौजूद होने पर schedule rounds में चलता है। Round $k$ में हर unfinished job को मूल क्रम में 1 unit मिलता है। Job $p$ को अपना आखिरी unit round $b_p$ में मिलता है। उस समय तक job $j$, जो क्रम में $p$ से **पहले** आता है, उसे $\min(b_j, b_p)$ units मिल चुके होते हैं—round $b_p$ तक हर round में 1 unit, बशर्ते वह पहले पूरा न हो गया हो। $p$ के **बाद** आने वाले job को $\min(b_j, b_p - 1)$ units मिले होते हैं, क्योंकि round $b_p$ में उसका turn $p$ के बाद आता है। CPU कभी idle नहीं रहा, इसलिए $C_p$ अब तक दिए गए सभी units का कुल योग है, जो ऊपर का formula है।
:::

::::example{#ex-rr-q1 level="easy" title="Quantum 1 के साथ completion time" depth="quick"}
Jobs J1, J2, J3, J4 समय 0 पर इसी क्रम में मौजूद हैं और उनके bursts 3, 1, 5, 2 हैं। $q = 1$ वाले round robin में J1 कब पूरा होता है?

:::step{why="J1 पहला है; उसका burst 3 है, इसलिए वह round 3 में पूरा होगा। बाद का हर job min(b, 2) गिना जाएगा।"}
$C_1 = 3 + \min(1, 2) + \min(5, 2) + \min(2, 2) = 3 + 1 + 2 + 2$.
:::

:::step{why="Chart से जाँच कीजिए।"}
J1 0–1, J2 1–2, J3 2–3, J4 3–4, J1 4–5, J3 5–6, J4 6–7, J1 7–8.
:::

:::answer
J1 **8** पर पूरा होता है। यह shortcut बिना chart बनाए गिन लेता है कि J1 के आखिरी unit से पहले बाकी सभी jobs को कुल कितने units मिल चुके हैं।
:::
::::

::::example{#ex-rr-q2-shortcut level="medium" title="बड़े quantum के साथ वही विचार" depth="standard"}
Jobs J1, J2, J3, J4 समय 0 पर इसी क्रम में हैं, उनके bursts 5, 2, 7, 3 हैं और round robin में $q = 2$ है। J1 कब पूरा होता है?

:::step{why="J1 को 3 turns चाहिए (2 + 2 + 1); गिनिए कि J1 का तीसरा turn खत्म होने से पहले बाकी हर job को कितना मिलता है।"}
J2: उसके सभी 2 units, 1 turn में। J3: J1 के तीसरे turn से पहले 2 पूरे turns, इसलिए 4। J4: उसके 3 units, पहले 2 और फिर 1 के रूप में; दोनों J1 के तीसरे turn से पहले।
:::

:::step{why="J1 के पूरा होने तक दी गई सभी units जोड़िए।"}
$C_1 = 5 + 2 + 4 + 3 = 14$। Chart: J1 0–2, J2 2–4, J3 4–6, J4 6–8, J1 8–10, J3 10–12, J4 12–13, J1 13–14.
:::

:::answer
14. बड़े quantum में हर round के units समान नहीं होते, क्योंकि कोई job अपने आखिरी turn में $q$ से कम ले सकता है। इसलिए turns ध्यान से गिनिए या chart बनाइए। $q = 1$ के लिए ऊपर का formula बिल्कुल सटीक है।
:::
::::

## Context switches कैसे गिनें

रिले दौड़ सोचिए: जब भी बैटन एक हाथ से दूसरे हाथ में जाता है, टीम का कुछ समय चला जाता है। बैटन सौंपने की इन बारियों को गिनना बिल्कुल context switches गिनने जैसा है—और GATE कभी-कभी आपसे इस गिनती से उल्टा चलने को कहता है।

:::definition{#cs-count term="Round robin में context switches गिनने का नियम" depth="standard"}
जब भी CPU एक process से किसी **दूसरे** process पर जाता है, तब **context switch** होता है: quantum expire होने के बाद भी, और process पूरा होने या block होने के बाद दूसरा process dispatch होने पर भी। अगर वही process फिर dispatch होता है, क्योंकि queue में वह अकेला था, तो कोई switch नहीं होता। सबसे पहला dispatch गिनना है या नहीं, यह convention सवाल में बताया जाता है। जब सभी processes मौजूद हों और कोई idle time न हो, तो switches की संख्या merged Gantt chart के pieces की संख्या से 1 कम होती है।
:::

:::viz{#cs-count-viz spec="os-rr-cs-count" mode="animate" depth="standard"}
:::

Burst $b$ वाले process को $\lceil b/q \rceil$ turns मिलते हैं। अगर chart में एक ही process के 2 turns लगातार साथ-साथ नहीं हैं, तो pieces की संख्या $\sum \lceil b_i/q \rceil$ होती है और switches की संख्या उससे 1 कम। Animation में turns जोड़कर $2 + 3 + 1 + 2 = 8$ pieces बनते हैं और एक ही process के 2 pieces साथ-साथ नहीं हैं, इसलिए 7 switches हैं। जब कोई process आखिर में अकेला रह जाता है, तो उसके turns 1 piece में merge हो जाते हैं और गिनती घट जाती है (नीचे उल्टा चलने वाले example का option (b) ऐसा ही एक है)।

:::trick{#trick-cs-count title="Switches एक पंक्ति में गिनिए" depth="standard"}
Merged chart के pieces में से 1 घटाइए। उदाहरण: A, B, C के bursts 5, 3, 4 और $q = 2$ हों (नीचे का example), तो turns $\lceil 5/2 \rceil + \lceil 3/2 \rceil + \lceil 4/2 \rceil = 3 + 2 + 2 = 7$ pieces हैं। पड़ोसी कोई भी 2 pieces एक ही process के नहीं हैं, इसलिए switches $7 - 1 = 6$ हैं। अगर आखिरी process अकेला चलता है, तो उसके turns पहले 1 piece में merge हो जाते हैं—गिनती करने से पहले इस merging को घटाना न भूलें।
:::

::::example{#ex-rr-count-cs level="medium" title="कितने switches?" depth="standard"}
A, B और C समय 0 पर इसी क्रम में मौजूद हैं और उनके bursts 5, 3 और 4 हैं। round robin में $q = 2$ है। पहला dispatch न गिनें, लेकिन process पूरा होने के बाद के switches गिनें। कुल कितने context switches होंगे?

:::step{why="Chart बनाइए।"}
A 0–2, B 2–4, C 4–6, A 6–8, B 8–9 (पूरा), C 9–11 (पूरा), A 11–12 (पूरा)।
:::

:::step{why="2 अलग processes के बीच की हर boundary एक switch है।"}
7 pieces हैं और पड़ोसी कोई भी 2 pieces समान नहीं हैं: 6 switches।
:::

:::answer
6 switches (अगर पहला dispatch भी गिनें तो 7)। सूत्र से जाँचिए: turns $\lceil 5/2 \rceil + \lceil 3/2 \rceil + \lceil 4/2 \rceil = 3 + 2 + 2 = 7$ pieces, इसलिए 6 switches।
:::
::::

::::example{#ex-rr-reverse level="gate" title="Switches से उल्टा चलकर bursts निकालना" depth="standard"}
X, Y और Z समय 0 पर इसी क्रम में आते हैं और $q = 3$ वाले round robin में चलते हैं। Y से Z पर ठीक 2 context switches हैं, Z से Y पर ठीक 1, और X पर उसके पहले turn के बाद कोई switch नहीं है। कौन-सा burst set संभव नहीं है: (a) X 2, Y 5, Z 5; (b) X 3, Y 6, Z 9; (c) X 1, Y 4, Z 4; (d) X 3, Y 7, Z 5?

:::step{why="X फिर कभी नहीं चलता, इसलिए X ≤ 3 (वह अपने पहले turn में पूरा होता है)। सभी options यह शर्त पूरी करते हैं।"}
क्रम X, Y, Z से शुरू होता है।
:::

:::step{why="Y → Z के 2 switches और Z → Y का 1 switch बताते हैं कि turns X Y Z Y Z के क्रम में जाते हैं और फिर switching रुक जाती है।"}
इसलिए Y को दूसरा turn चाहिए, तीसरा नहीं: $3 < Y \le 6$। Z को दूसरा turn चाहिए: $Z > 3$। Y का दूसरा turn खत्म होने के बाद सिर्फ Z बचता है और Z के आगे के turns merge हो जाते हैं।
:::

:::step{why="हर option को 3 < Y ≤ 6 और Z > 3 शर्तों से जाँचिए।"}
(a) Y 5, Z 5: हाँ। (b) Y 6, Z 9: हाँ (Z का तीसरा turn दूसरे turn के तुरंत बाद आता है, इसलिए कोई switch नहीं)। (c) Y 4, Z 4: हाँ। (d) Y 7 को तीसरा turn चाहिए: क्रम X Y Z Y Z Y बनता है, जिससे Z → Y के **2** switches होते हैं।
:::

:::answer
(d) संभव नहीं है। GATE 2022 में भी यही तर्क है: switch counts को turns के क्रम में बदलिए और फिर उस क्रम को bursts पर inequalities में बदलिए।
:::
::::

## I/O के साथ round robin

ऐसी रसोई सोचिए जिसमें 1 चूल्हा और कई बर्तन हैं। रसोइया कुछ देर चूल्हा इस्तेमाल करता है, फिर खाना पकने तक बर्तन को पास वाली मेज़ (I/O device) पर रख देता है और बाद में लौटता है। जब तक बर्तन मेज़ पर है, वह चूल्हे का turn नहीं लेता।

असली processes सिर्फ 1 बार compute करके exit नहीं करते; वे CPU और I/O bursts बारी-बारी से करते हैं। round robin इन्हें बिना किसी नए नियम के संभालता है: जो process CPU burst पूरा करके I/O शुरू करता है, वह ready queue छोड़ देता है और quantum का बचा हिस्सा भी छोड़ देता है। उसका I/O पूरा होने पर वह **tail** पर फिर जुड़ता है, बिल्कुल नए arrival की तरह। अगर उसका लौटना quantum की expiry के साथ एक ही क्षण हो, तो एक ही क्षण वाला नियम लागू होता है।

:::viz{#rr-io-viz spec="os-rr-io" mode="animate" depth="standard"}
:::

:::definition{#rr-io term="CPU–I/O loops के साथ round robin का नियम" depth="standard"}
ऐसे process को लीजिए जो “$t_c$ compute करना, फिर $t_{io}$ के लिए I/O करना” दोहराता है: $t_c$ के हर CPU burst को ज़्यादा से ज़्यादा $q$ के turns में बाँटा जाता है। जब burst का आखिरी turn समय $e$ पर खत्म होता है, तो process $e$ से $e + t_{io}$ तक I/O में रहता है और इस दौरान ready queue में नहीं होता। $e + t_{io}$ पर वह अगले CPU burst के साथ tail पर जुड़ता है। जब तक सवाल यह न कहे कि device shared है, हर process का अपना device माना जाता है। इसलिए I/O, CPU के साथ और दूसरे processes के I/O के साथ overlap होता है।
:::

::::example{#ex-rr-io level="gate" title="पहला I/O कब पूरा होता है? (GATE 2014 की शैली)" depth="standard"}
Processes A, B और C में से हर process यह loop करता है: compute करना, फिर 60 ms के लिए I/O करना। A हर iteration में 20 ms, B 50 ms और C 30 ms compute करता है। वे 0, 2 और 4 ms पर शुरू होते हैं। round robin में $q = 10$ ms है, switching की कोई लागत नहीं है और हर process का अलग device है। C अपना पहला I/O कब पूरा करता है?

:::step{why="पहले round में B और C, A के पहले slice के दौरान आते हैं, इसलिए उसके बाद queue B, C, A है।"}
A 0–10, B 10–20, C 20–30.
:::

:::step{why="A का दूसरा slice उसका 20 ms burst पूरा करता है: A, 40 पर I/O शुरू करता है और queue छोड़ देता है।"}
A 30–40 (I/O 40–100), B 40–50, C 50–60.
:::

:::step{why="अब सिर्फ B और C बारी-बारी से चलते हैं; C को अपने 30 ms के लिए 1 और slice चाहिए।"}
B 60–70, C 70–80: C को अब $3 \times 10 = 30$ ms मिल चुके हैं और वह 80 पर I/O शुरू करता है।
:::

:::answer
C का पहला I/O 80–140 चलता है, इसलिए वह **140 ms** पर पूरा होता है। GATE 2014 की तरह यहाँ मुख्य बात यह है कि I/O शुरू करने वाला process circle छोड़ देता है, इसलिए बाकी processes को उनके turns जल्दी मिलते हैं। (B का पहला burst 100 पर पूरा होता है, 80–90 और 90–100 के slices के बाद, जिन्हें वह अकेला चलता है।)
:::
::::

:::trap{#trap-io-start title="I/O की शुरुआत या I/O का अंत?" depth="standard"}
सवाल पूछते हैं “C अपना पहला I/O कब **पूरा** करता है”: इसका उत्तर CPU burst के अंत **जमा** $t_{io}$ है। I/O शुरू होने का समय बता देना सबसे आम गलती है। यह भी याद रखिए कि I/O में रहने वाला process ready queue में नहीं होता, इसलिए वह turns नहीं लेता।
:::

### I/O-bound processes के साथ round robin की समस्या और virtual round robin का समाधान

round robin हर process के साथ एक जैसा व्यवहार करता है, लेकिन processes एक जैसे नहीं होते। CPU-bound process हर बार अपना पूरा quantum इस्तेमाल करता है। I/O-bound process quantum का थोड़ा हिस्सा इस्तेमाल करता है, I/O के लिए block हो जाता है और लौटकर सभी CPU-bound processes के पीछे queue के **आखिर में** जुड़ता है। Stallings बताते हैं कि यह अनुचित है: I/O-bound process को CPU का बहुत छोटा हिस्सा मिलता है, और जिन devices को वह busy रख सकता था, उसके इंतज़ार के दौरान वे idle बैठे रहते हैं। इसका समाधान **virtual round robin (VRR)** है। यह GATE syllabus से बाहर है, लेकिन जानना उपयोगी है।

:::definition{#vrr term="Virtual round robin (GATE से बाहर)" depth="deep"}
**Virtual round robin**, I/O से लौटने वाले processes के लिए एक **auxiliary queue** (FIFO) जोड़ता है। जब dispatcher अगला process चुनता है, तब auxiliary queue को main ready queue से पहले preference मिलती है। Auxiliary queue से dispatch हुआ process अपने block होने से पहले जितना quantum इस्तेमाल नहीं किया था, सिर्फ उतना **बचा हुआ quantum** ही चलता है; इसके बाद वह सामान्य तरीके से main queue में चला जाता है। इस तरह I/O-bound processes को उनका उचित हिस्सा मिलता है, लेकिन वे उससे ज़्यादा नहीं ले पाते।
:::

::::example{#ex-vrr level="medium" title="Virtual round robin से I/O-bound process को क्या मिलता है" depth="deep"}
3 CPU-bound processes A1, A2, A3 और 1 I/O-bound process B, $q = 10$ ms के साथ CPU साझा करते हैं। B बार-बार 2 ms compute करता है और फिर 3 ms I/O करता है। Switching की कोई लागत नहीं है। लंबे समय में सामान्य round robin और virtual round robin में B को CPU का कितना हिस्सा मिलता है?

:::step{why="सामान्य RR: B, 3 ms बाद I/O से लौटता है और तीनों CPU-bound processes के पीछे queue के आखिर में जुड़ता है।"}
B को 3 पूरे quanta का इंतज़ार करना पड़ता है: cycle है B 2, A1 10, A2 10, A3 10, इसलिए B को हर 32 ms में 2 ms मिलते हैं।
:::

:::step{why="VRR: B auxiliary queue में लौटता है और अगले decision पर इस queue को पहले चुना जाता है।"}
B, A के हर 1 quantum के बाद चलता है: cycle है B 2, A 10, इसलिए B को हर 12 ms में 2 ms मिलते हैं।
:::

:::answer
सामान्य round robin में लगभग 6.3 % और virtual round robin में लगभग 16.7 %। B का I/O device भी कहीं ज़्यादा समय busy रहता है। B फिर भी कभी अपने quantum से ज़्यादा नहीं चलता, इसलिए CPU-bound processes को भी उनके turns मिलते रहते हैं।
:::
::::

## Round robin की तुलना FCFS, SJF और SRTF से

गोल मेज़ पर बहस करते 4 लोगों को सोचिए: FCFS एक व्यक्ति को तब तक बोलने देता है जब तक वह अपनी बात पूरी न कर ले; SJF बोलने का अवसर उसे देता है जिसकी बात सबसे छोटी है; और round robin हर व्यक्ति को हर turn में 2 मिनट देता है। हर नियम किसी अलग मापदंड पर सबसे अच्छा है।

:::viz{#compare-viz spec="os-rr-compare" mode="animate" depth="standard"}
:::

:::table{#rr-compare-table title="Round robin और बाकी policies की तुलना" depth="standard"}
| गुण | FCFS | SJF | SRTF | Round robin |
|:--|:--|:--|:--|:--|
| Preemptive है? | नहीं | नहीं | हाँ | हाँ (timer) |
| Burst lengths चाहिए? | नहीं | हाँ (predicted) | हाँ (predicted) | नहीं |
| Starvation? | नहीं | लंबे jobs के लिए संभव | लंबे jobs के लिए संभव | नहीं: हर process को $(n - 1)q$ के भीतर turn मिलता है |
| Average waiting time / turnaround time | क्रम पर निर्भर | सबसे अच्छा (non-preemptive) | सबसे अच्छा | अक्सर 4 में सबसे खराब |
| Response time | खराब | लंबे jobs के लिए खराब | छोटे jobs के लिए अच्छा | सबसे अच्छा और सभी के लिए सीमित |
| Overhead | सबसे कम | कम | Arrival पर switches | हर quantum पर 1 switch |
| किसके लिए सही | Batch, tie-breaker के रूप में | ज्ञात lengths वाला batch | ज्ञात lengths वाला batch | Time-sharing, interactive systems |
:::

Running example के averages हैं: FCFS waiting time 5.5 / response time 5.5; SJF 3.75 / 3.75; SRTF 3.25 / 2; round robin ($q = 2$) 7 / 1.75। round robin का waiting time सबसे खराब और response time सबसे अच्छा है। यह 4 में से एकमात्र policy है जिसे burst lengths की जानकारी नहीं चाहिए और जो हर process को अगले turn की गारंटी देती है। इसीलिए **time-sharing** systems इसका इस्तेमाल करते हैं, और जब GATE “time sharing” को किसी policy से जोड़ता है, तब यही मानक उत्तर है।

:::table{#policy-matching title="कौन-सा discipline किस काम के साथ जुड़ता है" depth="quick"}
| काम | स्वाभाविक discipline | क्यों |
|:--|:--|:--|
| Time-sharing (कई interactive users) | Round robin | हर user को हर कुछ दशक ms पर 1 turn मिलता है |
| Batch processing | FIFO (FCFS) | कोई user screen के सामने इंतज़ार नहीं कर रहा; सरल और निष्पक्ष |
| Disk arm की movement | SCAN (elevator) | Arm को cylinders पर एक ओर से दूसरी ओर ले जाता है (अध्याय 7) |
| Nested interrupts | LIFO (stack) | सबसे हाल का interrupt पहले पूरा होता है, फिर जिसे उसने interrupt किया था |
:::

::::example{#ex-rr-vs-sjf level="medium" title="Turnaround time में round robin की कीमत कितनी है?" depth="standard"}
P1, P2, P3, P4 समय 0 पर मौजूद हैं और उनके bursts 6, 3, 9, 2 हैं। round robin के लिए वे इसी क्रम में queue में हैं और $q = 3$ है। SJF और round robin के average turnaround times के बीच absolute difference निकालिए।

:::step{why="SJF सबसे छोटे job को पहले चलाता है: P4, P2, P1, P3।"}
Completions P4 2, P2 5, P1 11, P3 20: औसत $38/4 = 9.5$।
:::

:::step{why="RR, q = 3: P1 0–3, P2 3–6 (पूरा), P3 6–9, P4 9–11 (पूरा), P1 11–14 (पूरा), P3 14–20 (पूरा)।"}
Completions P1 14, P2 6, P3 20, P4 11: औसत $51/4 = 12.75$।
:::

:::answer
$|9.5 - 12.75| = 3.25$। दोनों charts 20 पर खत्म होते हैं, जो कुल काम है; सिर्फ completions का क्रम अलग है। SJF का क्रम, यानी सबसे छोटा पहले, सबसे छोटा औसत देता है।
:::
::::

::::example{#ex-rr-orders level="medium" title="FCFS और round robin में completion order" depth="standard"}
P1 समय 0 पर आता है (burst 6), P2 समय 2 पर (burst 8), P3 समय 4 पर (burst 3)। FCFS और $q = 3$ वाले round robin में completion order बताइए।

:::step{why="FCFS उन्हें arrival के क्रम में चलाता है।"}
P1 0–6, P2 6–14, P3 14–17: क्रम P1, P2, P3.
:::

:::step{why="RR: P2, P1 के slice के दौरान 2 पर आया, इसलिए 3 पर queue P2, P1 है।"}
P1 0–3, P2 3–6; P3, P2 के slice के दौरान 4 पर आया, इसलिए 6 पर queue P1, P3, P2 है।
:::

:::step{why="P1 और P3 अपने-अपने अगले turn में पूरे हो जाते हैं।"}
P1 6–9 (पूरा), P3 9–12 (पूरा), P2 12–17 (पूरा): क्रम P1, P3, P2.
:::

:::answer
FCFS: P1, P2, P3। RR: P1, P3, P2। round robin में छोटा P3, लंबे P2 से आगे निकलकर पहले पूरा होता है। किसी भी expiry पर exact tie नहीं है, इसलिए एक ही क्षण के दोनों conventions यही उत्तर देते हैं।
:::
::::

::::check{#check-rr title="अब आपकी बारी" depth="standard"}
4 processes हमेशा ready हैं, $q = 5$ ms है और हर switch की लागत 1 ms है। (a) CPU time का कितना fraction useful है? (b) किसी process के एक turn के अंत से उसके अगले turn की शुरुआत तक सबसे लंबा समय क्या हो सकता है?

:::answer
(a) $5/6 \approx 83.3\%$. (b) $(n - 1)q + ns = 3 \times 5 + 4 \times 1 = 19$ ms.
:::
::::

## इस पाठ के GATE सवाल

नीचे हर सवाल के साथ बताया गया है कि वह क्या जाँचता है और पाठ का कौन-सा हिस्सा दोहराना है। हर संख्यात्मक या trace सवाल का अपना animated walkthrough भी है—सवाल हल करने से पहले उसे देखिए।

**Quantum 1 में 1 job का completion time** — यह round-robin chart और ऊपर बताए completion-time shortcut की जाँच करता है; “एक job का completion time” वाला भाग दोहराइए। पहले walkthrough देखिए, फिर सवाल हल कीजिए:

:::viz{#pyq-1993-viz spec="os-rr-pyq-1993" mode="animate" depth="standard"}
:::

:::pyq{id="cse-1993-ii-a-7-10" tests="rr-def,rr-q1-shortcut,ex-rr-q1" depth="standard"}
:::

4 jobs के साथ यही प्रकार—यह उसी shortcut की जाँच करता है:

:::viz{#pyq-1996-viz spec="os-rr-pyq-1996" mode="animate" depth="standard"}
:::

:::pyq{id="cse-1996-a-45" tests="rr-def,rr-q1-shortcut,ex-rr-q1" depth="standard"}
:::

**Policies को jobs से मिलाना** — यह ऊपर की comparison table की जाँच करता है; “Round robin की तुलना FCFS, SJF और SRTF से” दोहराइए:

:::pyq{id="cse-1997-a-21" tests="policy-matching,rr-def" depth="standard"}
:::

**Response के वादे से quantum चुनना** — यह $(n-1)q + ns$ bound की जाँच करता है; “किसी process को कितनी देर इंतज़ार करना पड़ सकता है?” दोहराइए। Walkthrough इस guarantee से option निकालता है:

:::viz{#pyq-1998-viz spec="os-rr-pyq-1998" mode="animate" depth="standard"}
:::

:::pyq{id="cse-1998-a-52" tests="rr-response-bound,trap-bound-reading,ex-rr-bound-switch,rr-utilisation" depth="standard"}
:::

**बहुत बड़ा quantum, FCFS में बदल जाता है** — यह large-quantum theorem की जाँच करता है; “Quantum कैसे चुनें” दोहराइए:

:::viz{#pyq-2008-viz spec="os-rr-pyq-2008" mode="animate" depth="standard"}
:::

:::pyq{id="it-2008-it-55" tests="rr-large-q,ex-rr-fcfs-limit" depth="standard"}
:::

**FCFS और RR में completion order** — यह slice के बीच arrivals वाले chart की जाँच करता है; “Round-robin chart बिना गलती कैसे बनाएँ” दोहराइए। (इस सवाल में कोई arrival expiry के साथ एक ही क्षण नहीं होता, इसलिए दोनों conventions का उत्तर समान है।) Walkthrough देखिए:

:::viz{#pyq-2012-viz spec="os-rr-pyq-2012" mode="animate" depth="standard"}
:::

:::pyq{id="cse-2012-cs-31" tests="rr-procedure,tie-rule,trap-tie,ex-rr-orders" depth="standard"}
:::

**SJF और RR में average turnaround time का अंतर** — यह दोनों charts और turnaround metric की जाँच करता है; “Round robin की तुलना FCFS, SJF और SRTF से” दोहराइए:

:::viz{#pyq-2020-viz spec="os-rr-pyq-2020" mode="animate" depth="standard"}
:::

:::pyq{id="cse-2020-cs-50" tests="rr-compare-table,ex-rr-vs-sjf,rr-procedure" depth="standard"}
:::

**I/O loops के साथ round robin** — यह जाँचता है कि I/O में जाने वाला process circle छोड़ देता है; “I/O के साथ round robin” दोहराइए। Walkthrough असली सवाल को चलाता है और 1000 ms पर पहुँचता है:

:::viz{#pyq-2014-viz spec="os-rr-pyq-2014" mode="animate" depth="standard"}
:::

:::pyq{id="cse-2014-2-cs-32" tests="rr-io,ex-rr-io,trap-io-start" depth="standard"}
:::

**Context switches की गिनती से उल्टा चलना** — यह switch-pair counts की जाँच करता है; “Context switches कैसे गिनें” दोहराइए। Walkthrough चारों options की जाँच करता है:

:::viz{#pyq-2022-viz spec="os-rr-pyq-2022" mode="animate" depth="standard"}
:::

:::pyq{id="cse-2022-cs-32" tests="cs-count,ex-rr-reverse" depth="standard"}
:::

## अभ्यास

GATE की शैली में हमारे अपने सवाल: पहले आसान सवाल, फिर परीक्षा-स्तर के सवाल।

:::practice{id="nx-os-02-03-q01" depth="standard"}
:::

:::practice{id="nx-os-02-03-q02" depth="standard"}
:::

:::practice{id="nx-os-02-03-q03" depth="standard"}
:::

:::practice{id="nx-os-02-03-q04" depth="standard"}
:::

:::practice{id="nx-os-02-03-q05" depth="standard"}
:::

:::practice{id="nx-os-02-03-q06" depth="standard"}
:::

:::practice{id="nx-os-02-03-q07" depth="standard"}
:::

:::practice{id="nx-os-02-03-q08" depth="standard"}
:::

:::practice{id="nx-os-02-03-q09" depth="standard"}
:::

:::practice{id="nx-os-02-03-q10" depth="standard"}
:::

:::practice{id="nx-os-02-03-q11" depth="standard"}
:::

:::practice{id="nx-os-02-03-q12" depth="standard"}
:::

## सारांश

:::summary{#summary-card title="सारांश" depth="quick"}
- **Round robin**, FCFS के साथ timer है: front वाला process ज़्यादा से ज़्यादा 1 **quantum** $q$ तक चलता है; अगर वह पूरा नहीं हुआ तो **tail** पर चला जाता है। जो process पहले पूरा हो जाए, वह तुरंत system छोड़ देता है; बचा quantum खो जाता है।
- **एक ही क्षण का नियम:** अगर quantum expire होने के ठीक उसी क्षण कोई process आता है या I/O से लौटता है, तो GATE का सामान्य convention **newcomer को पहले** queue में रखता है। Slice के दौरान आए processes हर convention में आगे रहते हैं।
- **Response bound:** $n$ ready processes के साथ अगला turn $(n - 1)q$ के भीतर आता है; switch cost $s$ के साथ $(n - 1)q + ns$ के भीतर (शुरुआत से शुरुआत: $n(q + s)$)। GATE 1998: $q \le (t - ns)/(n - 1)$.
- **Overhead:** जब quanta पूरे इस्तेमाल हों, तब useful share $q/(q + s)$ है; $q$ से छोटे bursts में $q$ कुछ भी हो, हर burst की लागत 1 switch है।
- **Quantum का चुनाव:** $q \ge$ हर burst होने पर **FCFS** मिलता है; $q \to 0$ पर processor sharing मिलता है, लेकिन सारा overhead भी। सामान्य नियम: लगभग 80 % bursts, $q$ से छोटे हों।
- **Turnaround time, $q$ के साथ हमेशा एक ही दिशा में नहीं बदलता**; जब ज़्यादा bursts 1 quantum में समाते हैं, तब यह बेहतर होता है। round robin का average turnaround time आम तौर पर सबसे खराब और response time सबसे अच्छा होता है। इसे burst lengths नहीं चाहिए और कोई process starvation का शिकार नहीं होता, इसीलिए time-sharing इसका इस्तेमाल करता है।
- **Context switches** = chart में process बदलने की संख्या; burst $b$ वाले job को $\lceil b/q \rceil$ turns चाहिए।
- **I/O** के दौरान process circle छोड़ देता है और लौटने पर tail में जुड़ता है। **Virtual round robin** (GATE से बाहर), I/O-bound processes के लौटने पर उन्हें पहले चलाता है, लेकिन सिर्फ उनके बचे quantum के लिए।
:::
