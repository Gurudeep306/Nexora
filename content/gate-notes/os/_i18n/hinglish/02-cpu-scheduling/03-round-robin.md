---
title: "Round robin aur time quantum"
source: "3079843f7c268371fff6f11cbc60be921788d34a"
---

Ek teacher ko socho jo doubt-clearing session mein students ki lambi line dekh rahi hai. Agar woh har student ka
poora jawab deti hai usse pehle ki agla student bol sake, toh twenty-minute wala question sabko roke rakhta hai,
 aur ten-second wala student aadha ghanta wait kar sakta hai. Ek fair teacher har student ko do minute deti hai.
 Agar doubt clear nahi hua, toh student line ke peeche chala jata hai aur agle round mein do aur minute milte
 hain. Koi bhi pehla jawab ke liye zyada der wait nahi karta, aur koi bhi hamesha ke liye room hold nahi
 kar sakta.

Woh hai **round robin (RR)**, woh scheduling policy jo har time-sharing system ke peeche hai. Yeh FCFS hai
 bas ek change ke saath: ek **timer**. Har process CPU ko ek baar mein zyada se zyada ek **time quantum**
 (ise **time slice** bhi kehte hain) ke liye use kar sakta hai; jab quantum khatam ho jata hai, process ko
 ready queue ke peeche bhej diya jata hai. Yeh lesson round robin ko dhyan se banata hai, kyunki GATE isse
 kai tarike se poochhta hai: Gantt chart bilkul sahi banana (isme yeh bhi ki do processes ek hi instant
 queue mein kab join karte hain), response time ko bound karna, switches mein time lagne par quantum choose
 karna, context switches ginti karna, I/O karne wale processes ko schedule karna, aur RR ko FCFS aur SJF se
 compare karna.

## Where this fits {#where-this-fits}

Is lesson ko [Lesson 1](lesson:scheduling-basics) ka sab kuch chahiye: ready queue, dispatcher, timer
interrupt se preemption, paanch criteria, Gantt charts, aur context switch ka kharcha. Lesson 2 (FCFS, SJF
 aur SRTF) woh policies deta hai jinse hum round robin compare karte hain; aap yeh lesson pehle bhi padh sakte
 ho, kyunki hum woh sab dobara kahenge jo humein chahiye. Lesson 4 (priority scheduling aur multilevel
 queues) har priority level ke andar round robin use karta hai, aur ek multilevel feedback queue alag-alag
 quanta wale round-robin queues ka stack hai.

:::table{#radar title="GATE radar: round robin" depth="quick"}
| What | Detail |
|:--|:--|
| PYQs mapped to this lesson | 9 (1993, 1996, 1997, 1998, 2008 IT, 2012, 2014, 2020, 2022) |
| Marks | 1 one-mark matching question (1997); 8 two-mark questions: 5 MCQ, 2 NAT, 1 single-answer MSQ |
| Pattern 1 | Completion time of one job under RR with quantum 1, all jobs present at the start: 1993, 1996 |
| Pattern 2 | Completion order or average turnaround under RR against FCFS or SJF: 2012, 2020 |
| Pattern 3 | Choosing the quantum: the response bound with switching cost (1998); a huge quantum turns RR into FCFS (2008) |
| Pattern 4 | RR with processes that loop CPU and I/O: 2014 |
| Pattern 5 | Counting context switches, or working backwards from them to the bursts: 2022 |
| Pattern 6 | Which policy suits time-sharing (round robin): 1997 |
| What examiners test | Exact queue order after every quantum, the same-instant rule, that unused quantum is not carried over, (n − 1)q + ns, q/(q + s), that turnaround is not monotonic in q |
:::

## The idea: FCFS plus a timer {#the-idea-fcfs-plus-a-timer}

:::intuition{#rr-intuition title="Baari lein, thoda-thoda samay" depth="standard"}
FCFS ek sense mein fair hai: koi aage nahi nikalta. Magar jaise hi ek process ko CPU milta hai woh poore burst
 tak rakhta hai, toh ek chhota interactive job lambi computation ke peeche phans sakta hai (convoy effect).
 Round robin FIFO line ki fairness rakhta hai aur convoy hata deta hai: har process ko ek chhota turn milta
 hai, aur jise aur chahiye woh dobara line mein lag jata hai. Chhote jobs ek-do turns mein khatam ho jate
 hain, isliye jaldi nikal jate hain; lambi jobs ab bhi steady progress karte hain; aur **har** process ko
 bounded time mein dobara CPU milta hai. Woh bounded wait hi hai jo terminal par type karne wale ko chahiye.
:::

:::definition{#rr-def term="Round-robin scheduling" depth="standard"}
**Round robin** ready queue ko FIFO queue rakhta hai aur ek **time quantum** $q$ fix kar deta hai. Dispatcher
 queue ke front wala process leta hai aur timer ko $q$ par set karta hai. Phir bilkul do mein se ek baat hoti hai:

1. process ka CPU burst timer se pehle khatam ho jata hai (woh finish ho jata hai, ya I/O ke liye block ho
   jata hai): woh CPU chhodta hai **voluntarily**, timer cancel ho jata hai, aur dispatcher turant agla
   process le leta hai; quantum ka bachcha hua hissa bas kho jata hai, kabhi baad ke liye nahi bachaya jata;
2. timer pehle zero par pahunch jata hai: timer interrupt process ko **preempt** karta hai, woh ready queue
   ke **tail** par chala jata hai, aur dispatcher agla process le leta hai.

Naye processes, aur jin processes ka I/O khatam ho gaya hai, woh bhi tail par join karte hain. Round robin
**preemptive** hai aur usse burst lengths ki koi jaankari nahi chahiye.
:::

Kyunki queue FIFO hai aur preempted processes tail par dobara judte hain, processes ek circle mein baari lete
 hain, isi se naam pada hai. Silberschatz ready queue ko **circular queue** kehte hain; tasveer ek processes ke
 ring ki hai jisme CPU pointer har quantum ek step aage badhta hai.

:::trap{#trap-leftover title="Bachcha hua quantum aage nahi le jaaya jata" depth="quick"}
Agar ek process ko sirf 1 unit chahiye magar quantum 2 hai, toh woh 1 unit chalata hai aur chhod deta hai;
**agla** process turant ek naya, poora quantum lekar shuru karta hai. Students kabhi-kabhi CPU ko baaki
 quantum ke liye idle rehne dete hain, ya agle process ko sirf bachcha hua part dete hain. Dono galat hain.
 Ek quantum ek **maximum** hai, fixed length nahi.
:::

Yahan Lesson 1 ke running example par round robin hai, taaki hum ise FCFS se seedha compare kar saken. Processes
 hain P1 (0 par aata hai, burst 5), P2 (1, 3), P3 (2, 8) aur P4 (4, 2), aur quantum 2 hai.

:::viz{#rr-gantt-viz spec="os-rr-gantt" mode="animate" depth="standard"}
:::

:::table{#rr-table title="Running example par round robin (q = 2)" depth="standard"}
| Process | AT | BT | CT | TAT = CT − AT | WT = TAT − BT | RT |
|:--|--:|--:|--:|--:|--:|--:|
| P1 | 0 | 5 | 14 | 14 | 9 | 0 |
| P2 | 1 | 3 | 11 | 10 | 7 | 1 |
| P3 | 2 | 8 | 18 | 16 | 8 | 2 |
| P4 | 4 | 2 | 10 | 6 | 4 | 4 |
| Average | | | | 11.5 | 7 | 1.75 |
:::

Lesson 1 ke FCFS se compare karo: wahan averages the turnaround 10, waiting 5.5 aur response 5.5. Round robin
 turnaround aur waiting par **bura** hai (11.5 aur 7) aur response par **bahut behtar** (1.75). Yeh round
 robin ka character ek line mein hai: har ko jaldi pehla turn milta hai, lekin jobs baad mein khatam hote
 hain, kyunki har job har doosre ke saath interleave hota hai.

:::note{#rr-gate-note title="GATE mein iska kya matlab hai" depth="quick"}
GATE 2012 aur 2020 round robin ke neeche completion order aur average-turnaround ke difference poochhte hain —
dono chart se seedha milte hain. **Common mistake:** har slice ke baad queue likhna bhool jana, ya preempted
 process ko usi instant aaye process ke aage queue kar dena. Ek chhoot gaya queue update poora jawab badal
 deta hai.
:::

:::trick{#rr-procedure title="Round-robin chart bina galti ke kaise banao" depth="standard"}
Paper par teen cheezein rakho: clock $t$, ready queue left (front) se right (back) tak, aur har process ke
 liye ek "remaining" column.

1. Front wala process lo. Woh $\min(q, \text{remaining})$ tak chalta hai. Bar likho aur naya clock likho.
2. Use wapas daalne se **pehle**, us bar ke dauraan aaye (ya I/O se wapas aaye) har process ko tail par,
   time ke order mein, unme bhi jo bilkul naye clock value par aaye hon.
3. Agar uske paas ab bhi time bacha hai, toh use un naye logon ke **baad** tail par append karo; agar nahi,
   toh uska completion time likho.
4. Dohrate raho. Agar queue khaali hai, toh CPU idle rehta hai jab tak agla arrival na ho.

Har step ke baad poori queue likho. GATE ke RR questions ke lagbhag har galat jawab ek chhoot gaye queue update
 se aata hai.
:::

### Worked examples: drawing round-robin charts {#worked-examples-drawing-round-robin-charts}

::::example{#ex-rr-basic level="easy" title="Teen jobs shuruaat mein hi present" depth="quick"}
Jobs A, B aur C time 0 par ready queue mein hain, isi order mein, bursts 4, 2 aur 3 ke saath. $q = 2$ ke saath
RR chart banao aur average turnaround aur response times nikalo.

:::step{why="Sab present hain, isliye queue bas A, B, C hai, aur har ko zyada se zyada 2 milta hai."}
A 0–2 (2 left), B 2–4 (done at 4), C 4–6 (1 left). Queue ab: A, C.
:::

:::step{why="Doosra round: A ko bilkul 2 chahiye, C ko sirf 1 chahiye aur woh jaldi chala jata hai."}
A 6–8 (done at 8), C 8–9 (done at 9).
:::

:::step{why="Sab 0 par aaye the, isliye TAT = CT aur RT = pehla start."}
TAT: A 8, B 4, C 9, average $21/3 = 7$. RT: A 0, B 2, C 4, average 2.
:::

:::answer
Average turnaround 7, average response 2. Dhyan do ki B, sabse chhota job, pehle khatam hua halanki woh queue
 mein doosra tha: round robin chhote jobs ko unki lengths jaane bina jaldi nikalne deta hai.
:::
::::

::::example{#ex-rr-arrivals level="medium" title="Slice ke beech mein arrivals" depth="standard"}
P1 0 par aata hai (burst 4), P2 1 par (burst 5), P3 3 par (burst 2). $q = 2$ ke saath RR chart banao.

:::step{why="0 par sirf P1 present hai. P2 1 par aata hai, P1 ke slice ke dauraan, aur queue mein wait karta hai."}
P1 0–2 (2 left). 2 par: naya P2 pehle, phir P1. Queue: P2, P1.
:::

:::step{why="P3 3 par aata hai, P2 ke slice ke dauraan, isliye P2 ke 4 par wapas aane se pehle tail par jud jata hai."}
P2 2–4 (3 left). 4 par queue: P1, P3, P2.
:::

:::step{why="P1 aur P3 har ek ko bilkul 2 chahiye, isliye dono apne slices ke andar khatam ho jate hain."}
P1 4–6 (done at 6), P3 6–8 (done at 8), P2 8–10 aur, akele queue mein, 10–11 (done at 11).
:::

:::answer
Completion times P1 6, P3 8, P2 11; turnaround P1 6, P2 10, P3 5 (average 7); waiting 2, 5 aur 3
(average 10/3 ≈ 3.33). Jab P2 ke aakhri do slices ek ke baad ek aati hain, toh dispatcher wahi process dobara
 pick karta hai aur koi asli context switch nahi hota.
:::
::::

## When two processes join the queue at the same instant {#when-two-processes-join-the-queue-at-the-same-in}

Do students ki tasveer socho jo teacher ke darwaze par bilkul usi pal pahunchte hain jab pichle student ke do
minute khatam hote hain. Line ke peeche pehle kaun jata hai? Jawab poora chart badal deta hai, isliye humein ek
rule fix karna hoga.

Running example ko dobara $t = 2$ par dekho. Bilkul ek hi pal par do cheezein hoti hain: P1 ka quantum expire
 hota hai, aur P3 aata hai. Dono ko tail par jana hai. Kis order mein?

:::definition{#tie-rule term="Same-instant rule" depth="standard"}
Jab ek process time $t$ par preempt hota hai aur doosra process usi time $t$ par **aata** hai (ya I/O se wapas
 aata hai), toh round robin ko tay karna hota hai ki kaun pehle tail mein judta hai. Do conventions hain:

- **Newcomer first:** aane wala process pehle queue hota hai aur preempted wala uske peeche. Reasoning yeh hai
  ki arrival $t$ par pehle se hi "wahan" tha jab kernel ne timer interrupt handle kiya, aur preempted process
  us handling ke end mein hi wapas daala jata hai.
- **Preempted first:** preempted process pehle wapas daala jata hai aur naya aadmi uske peeche, yeh reason
  dekar ki timer event arrival se pehle process hota hai.

Textbooks order fix nahi karti; yeh ek modelling choice hai. **GATE questions aam taur par bata dete hain ki
woh kaunsa maante hain, aur jab nahi bataate, toh answer keys aur standard solutions newcomer first use karti
hain.** Yeh course (aur iska simulator) newcomer first use karta hai jab tak question kuch aur na kahe.
:::

:::viz{#tie-rule-viz spec="os-rr-tie-rule" mode="animate" depth="standard"}
:::

Animation ke do charts $t = 2$ se alag ho jate hain aur end tak dobara nahi milte. Newcomer first par averages
 hain turnaround 11.5 aur waiting 7; preempted first par 10.75 aur 6.25. Isliye convention koi chhoti baat nahi:
 yeh numeric answers badal deta hai.

:::trap{#trap-tie title="Slice ke dauraan arrival tie nahi hai" depth="standard"}
Rule sirf tab matter karta hai jab arrival **bilkul** quantum khatam hone ke instant par ho. Jo process slice ke
 dauraan pehle aaya ho, woh pehle se hi queue mein hai aur dono conventions ke neeche preempted process se aage
 hai. Aur jo process $t$ par apna burst khatam karke system chhod deta hai, uske liye order karne ki kuch baat
 nahi rehti. Kai GATE questions aise bane hote hain ki koi exact tie nahi hota, aur tab dono conventions ek hi
 chart deti hain; pareshaan hone se pehle tie check karo.
:::

::::example{#ex-rr-tie level="medium" title="Wahi jobs, do jawab" depth="standard"}
P1 0 par burst 4 ke saath aata hai, P2 2 par burst 2 ke saath, aur $q = 2$. Har convention ke neeche chart banao
 aur har process ka response time do.

:::step{why="Dono conventions t = 2 tak ek jaise hain: P1 0–2 chalata hai."}
$t = 2$ par P1 ka quantum 2 bache ke saath expire hota hai, aur P2 bilkul 2 par aata hai.
:::

:::step{why="Newcomer first: queue P2, P1 ban jati hai."}
P2 2–4 (done), P1 4–6 (done). Completion: P2 4, P1 6. Response: P1 0, P2 0.
:::

:::step{why="Preempted first: queue P1, P2 ban jati hai, isliye P1 turant dobara dispatch hota hai."}
P1 2–4 (done), P2 4–6 (done). Completion: P1 4, P2 6. Response: P1 0, P2 2.
:::

:::answer
Newcomer first: P2 4 par complete hota hai, P1 6 par. Preempted first: P1 4 par, P2 6 par. Average turnaround
dono mein 4 hai (by coincidence), magar completion order aur P2 ka response time alag hai. Jo question poochhe
"kaun sa process pehle complete hota hai" uska har convention ke neeche alag jawab hai, isliye careful
questions yeh state karti hain.
:::
::::

:::note{#recap-rr title="Recap" depth="quick"}
Round robin FCFS hai timer ke saath: front wala process zyada se zyada $q$ tak chalao, phir use tail par bhejo.
Jo jaldi khatam ho jaye woh turant chala jata hai aur agla process poora quantum leta hai. Jab ek arrival aur
ek expiry ek hi instant par ho, toh GATE ka usual rule newcomer ko pehle queue karta hai.
:::

## How long can a process wait? The response-time bound {#how-long-can-a-process-wait-the-response-time-bo}

Busy bank ke token counter ki tarah socho: jab aapka turn khatam hota hai aap token lete ho, aur board wada
 karta hai ki agla token fixed time mein milega. Round robin har process ko yahi wada karta hai, aur hum prove
 kar sakte hain ki woh wait kitni lambi ho sakti hai.

Round robin ka bada wada yeh hai ki koi bhi turn ke liye zyada der wait nahi karta. Hum use exact bana sakte hain.

:::theorem{#rr-response-bound name="(n − 1)q bound" depth="standard"}
Maano $n$ processes round robin ke neeche quantum $q$ ke saath CPU share karte hain, koi process na aata hai na
 jata hai, aur switching free hai. Toh ek process ka turn khatam hone ke baad, use $(n - 1)q$ ke andar dobara
 CPU mil jata hai. Agar har switch ka kharcha $s$ hai, toh gap zyada se zyada $(n - 1)q + ns$ hai, aur ek turn
 ke start se agle turn ke start tak ka time zyada se zyada $n(q + s)$ hai.
:::

:::proof{#rr-response-bound-proof of="rr-response-bound" depth="standard"}
Jab process $P$ ka turn khatam hota hai (aur uske paas ab bhi kaam hai), woh queue ke tail par chala jata hai.
Uske aage jo bhi hain woh doosre $n - 1$ processes mein se hain, har ek zyada se zyada ek baar, kyunki har process
 queue mein sirf ek baar aata hai aur koi naya nahi aata. $P$ ke dobara chalne se pehle, har ek ko zyada se zyada
 ek turn milta hai, aur ek turn zyada se zyada $q$ lamba hota hai. Isliye gap zyada se zyada $(n - 1)q$ hai.
 Switching cost ke saath, har process change ka kharcha $s$ hai: doosre $n - 1$ processes har ek mein ek switch
 aur $P$ mein wapas ek switch, yaani $n$ switches, isliye gap zyada se zyada $(n - 1)q + ns$ hai. $P$ ka apna
 turn $q$ jodne par start-to-start cycle hota hai $(n - 1)q + ns + q = n(q + s)$.
:::

:::viz{#response-bound-viz spec="os-rr-response-bound" mode="animate" depth="standard"}
:::

Silberschatz bound ko is tarah kehte hain: ready queue mein $n$ processes ke saath, har ko CPU ka $1/n$ milega
chunks mein jo zyada se zyada $q$ ke hain, aur koi bhi apne agle quantum ke liye $(n - 1)q$ se zyada wait nahi
 karta. Switch-cost version wahi hai jo GATE 1998 poochhta hai: agar har process ko har $t$ seconds mein kam se
 kam ek baar CPU milna chahiye, toh

$$ (n - 1)q + ns \le t \quad\Longrightarrow\quad q \le \frac{t - ns}{n - 1}. $$

Hum $q$ ko **bada** kyun chahenge jitna yeh allow kare? Kyunki switching mein khoya CPU time ka fraction
$s/(q + s)$ hai, jo $q$ badhne ke saath ghathta hai (agla section). Isliye sabse accha quantum woh sabse bada
 hai jo ab bhi har $t$ mein ek turn ka wada rakhta hai.

:::note{#bound-gate-note title="GATE mein iska kya matlab hai" depth="quick"}
Yeh bound bilkul GATE 1998 ka question hai: $(n - 1)q + ns \le t$ ko $q$ ke liye solve karo. **Common mistake:**
start-to-start cycle $n(q + s) \le t$ use karna; GATE 1998 ke options sirf end-to-start wali reading se match
karte hain, isliye jab question options de, dekho woh kis reading se aaye hain.
:::

:::trap{#trap-bound-reading title="Question kaun sa gap matlab karti hai?" depth="standard"}
"Har $t$ seconds mein kam se kam ek baar turn mile" ko ek turn ke **end** se agle turn ke start tak padha ja
 sakta hai (jisse $(n - 1)q + ns \le t$ milta hai) ya **start se start** tak (jisse $n(q + s) \le t$ milta hai,
 yaani $q \le t/n - s$). GATE 1998 ke options sirf pehli reading se match karte hain. Agar question saaf ho, use
 follow karo; agar options de, dekho woh kis reading se aaye hain.
:::

::::example{#ex-rr-response level="easy" title="Agla turn ke liye sabse lambi wait" depth="quick"}
Paanch processes hamesha ready hain, quantum 20 ms hai aur switching free hai. Ek process apne do turns ke beech
 mein zyada se zyada kitni der wait kar sakta hai?

:::step{why="Doosre n − 1 = 4 processes har ek pehle ek quantum chalate hain."}
$(n - 1)q = 4 \times 20 = 80$ ms.
:::

:::answer
80 ms. 50 processes ke saath wohi quantum lagbhag ek second ki wait allow karega, jo type karta hua user notice
 karta hai: bound processes ki sankhya ke saath badhta hai, isliye quantum load jaane bina choose nahi kiya ja
 sakta.
:::
::::

::::example{#ex-rr-bound-switch level="medium" title="Sabse bada quantum jo wada nibhata hai" depth="standard"}
Chhah processes round robin ke neeche CPU share karte hain. Har switch ka kharcha 2 ms hai. Har process ko apne
turn ke khatam hone ke baad 100 ms ke andar dobara CPU milna chahiye. Sabse bada quantum kya hai?

:::step{why="Turn ke baad wale gap mein doosre n − 1 quanta aur n switches aate hain."}
$(n - 1)q + ns \le t$: $5q + 12 \le 100$.
:::

:::step{why="q ke liye solve karo."}
$q \le 88/5 = 17.6$ ms.
:::

:::answer
17.6 ms. 100 ms mein se 12 ms switching mein chala jata hai chahe kuch bhi ho; sirf bache hue 88 ms ko paanch
 doosre processes mein quanta ke roop mein baanta ja sakta hai.
:::
::::

## Choosing the quantum {#choosing-the-quantum}

Phone call ki tarah socho jisme har interruption par aapko yeh dobara samjhana padta hai ki aap kahan the: jitni
lambi aap bina toote bol saken, utna hi kam time switch mein waste hota hai — lekin sabko sunne ke liye utni hi
lambi wait karni padti hai. Quantum woh bina-toote bolne ka time hai.

Quantum round robin ka ek hi knob hai, aur uski range ke dono chhor bure hain.

:::theorem{#rr-large-q name="Kaafi bada quantum round robin ko FCFS bana deta hai" depth="standard"}
Agar quantum har CPU burst jitna lamba hai, toh round robin bilkul FCFS jaisa schedule banata hai.
:::

:::proof{#rr-large-q-proof of="rr-large-q" depth="standard"}
$q \ge$ har burst ke saath, timer kabhi burst khatam hone se pehle expire nahi hota, isliye koi process kabhi
preempt nahi hota: har dispatched process apne burst ke end tak chalta hai. Processes FIFO queue ke tail par
arrival ke order mein judte hain, aur dispatcher hamesha front leta hai. Yahi FCFS ki definition hai. (Timer
interrupt har baar set hota hai, jisse thoda kharcha aata hai magar schedule mein kuch nahi badalta.)
:::

Isliye jaise-jaise $q$ badhta hai, round robin FCFS aur uske convoy effect ki taraf slide karta hai. Jaise-jaise
$q$ ghata hai, iska ulta hota hai: turns chhote hote hain, response tez hota hai, aur limit mein $n$ processes
mein se har ek lagta hai jaise apne processor par $1/n$ speed se chal raha ho. Silberschatz is limit ko
**processor sharing** kehte hain. Magar yeh sirf ek limit hai, kyunki har turn ka context switch kharcha hai.

:::derivation{#rr-utilisation of="rr-def" depth="standard"}
Maano har process CPU-bound hai, isliye har turn poora quantum use karta hai, aur har switch ka kharcha $s$ hai.
Toh CPU ka time $q$ useful units ke repeating blocks mein banta hai jiske baad $s$ units ka ek switch aata hai.
Useful fraction hai

$$ U = \frac{q}{q + s}, \qquad \text{wasted fraction} = \frac{s}{q + s}. $$

Agar iske bajaye ek process ke bursts quantum se chhote hain (ek I/O-bound process jiske bursts length $b < q$
ke hain), toh har burst ab bhi ek switch ka kharcha leta hai, isliye aise processes ke liye useful fraction
$b/(b + s)$ hai: quantum ab matter nahi karta, kyunki woh kabhi poora use nahi karte. General mein, useful
utilisation $W/(W + I + ks)$ hai work $W$, idle time $I$ aur $k$ switches ke liye, jaise Lesson 1 mein hai.
:::

:::viz{#overhead-viz spec="os-rr-overhead" mode="animate" depth="standard"}
:::

Isliye quantum **switch time ke muqable mein bada** hona chahiye (taaki $s/(q + s)$ chhota ho) aur **manzoor
response time ke muqable mein chhota** (taaki $(n - 1)q$ chhota ho). Books practical jawab deti hain:

- Silberschatz: quanta aam taur par 10 se 100 ms hote hain jabki ek context switch 10 µs se bhi kam leta hai,
  isliye direct switching cost ek quantum ka 0.1 % se bhi kam hai. Rule of thumb yeh hai ki lagbhag **80 % CPU
  bursts quantum se chhote hone chahiye**, taaki zyadatar bursts ek turn mein khatam ho jayein.
- Tanenbaum: bahut chhota quantum switches par CPU waste karta hai; bahut lamba quantum chhote interactive
  requests ko bure response deta hai; kuch tens of milliseconds ka quantum aksar ek reasonable compromise hota hai.
- Stallings: quantum thoda lamba hona chahiye us time se jitna ek **typical interaction** ko chahiye, taaki ek
  typical request ek turn mein complete ho jaye aur user ek hi wait ke baad reply dekh sake.
- OSTEP ek hidden cost add karta hai: ek switch caches, TLB aur branch predictors ko doosre process ke state se
  bhar deta hai, isliye naya process thodi der tak dheere chalta hai. Slice ko kaafi lamba banana is cost ko
  **amortise** karta hai.

:::note{#quantum-gate-note title="GATE mein iska kya matlab hai" depth="quick"}
GATE range ke dono chhor test karta hai: IT 2008 (har burst se lamba quantum FCFS mein degenerate ho jata hai)
aur overhead fraction $s/(q + s)$. **Common mistake:** yeh maan lena ki "chhota quantum hamesha performance
behtar karta hai" — yeh response time behtar karta hai magar switching overhead badhata hai aur zaroori nahi ki
average turnaround behtar kare.
:::

:::trap{#trap-small-q title="Chhota quantum hamesha behtar nahi hota" depth="standard"}
Chhota quantum **response** time behtar karta hai, magar woh kabhi bhi total kaam kam nahi karta, aur real
switching costs ke saath woh overhead **badhata** hai. Yeh zaroori nahi ki average turnaround bhi behtar ho
(agla section dikhata hai ki $q$ badalne par turnaround upar-neeche hota hai). "Time quantum kam karne se
performance hamesha behtar hota hai" jaisi statements galat hain.
:::

::::example{#ex-rr-util level="easy" title="CPU-bound load ke liye useful share" depth="quick"}
Quantum 8 ms hai aur ek switch ka kharcha 2 ms hai. Saare processes CPU-bound hain. CPU time ka kaunsa fraction
useful work karta hai?

:::step{why="Har poora quantum ke baad ek switch aata hai."}
$U = q/(q + s) = 8/10$.
:::

:::answer
80 %, isliye CPU ka ek-paanch switching mein kho jata hai. Quantum ko 16 ms karne par $16/18 \approx
88.9\%$; 4 ms karne par $4/6 \approx 66.7\%$ milta hai.
:::
::::

::::example{#ex-rr-short-bursts level="medium" title="Jab bursts quantum se chhote ho" depth="standard"}
Har process I/O-bound hai: woh 3 ms compute karta hai aur phir I/O ke liye block ho jata hai. Quantum 10 ms hai
aur ek switch ka kharcha 1 ms hai. Maano CPU kabhi idle nahi hota, useful utilisation kya hai? Agar quantum 50 ms
ho toh?

:::step{why="Har burst timer se pehle khatam hota hai, isliye har 3 ms ka burst ke baad ek switch aata hai."}
$U = 3/(3 + 1) = 75\%$.
:::

:::step{why="Lamba quantum kabhi nahi pahucha jata, isliye kuch nahi badalta."}
$q = 50$ ms ke saath: ab bhi $3/4 = 75\%$.
:::

:::answer
Dono cases mein 75 %. Jab bursts quantum se chhote ho, toh overhead burst length se tay hota hai, quantum se nahi.
Isi liye rule of thumb burst lengths dekhta hai: jab zyadatar bursts ek quantum mein fit ho jayein, toh use lamba
karne se zyada faayda nahi hota.
:::
::::

::::example{#ex-rr-choose-q level="gate" title="Do targets poore karta quantum" depth="standard"}
Das processes hamesha ready hain. Ek switch ka kharcha 0.5 ms hai. Designer chahta hai (a) har quantum poora use
 hone par switching par CPU time ka 10 % se zyada na lage, aur (b) har process ko apne turn ke khatam hone ke baad
 60 ms ke andar dobara CPU mile. Kaun se quanta dono targets poore karte hain?

:::step{why="Overhead s/(q + s) zyada se zyada 0.1 ka matlab hai q ≥ 9s."}
$0.5/(q + 0.5) \le 0.1 \iff q + 0.5 \ge 5 \iff q \ge 4.5$ ms.
:::

:::step{why="Response target GATE 1998 ka bound hai n = 10, s = 0.5, t = 60 ke saath."}
$9q + 10 \times 0.5 \le 60 \iff q \le 55/9 \approx 6.11$ ms.
:::

:::answer
Koi bhi $q$ jisme $4.5 \le q \le 55/9 \approx 6.11$ ms. Agar system badhkar 13 processes ho jata, toh response
bound ban jata $q \le (60 - 6.5)/12 \approx 4.46$ ms aur **koi bhi** quantum dono targets poora nahi karta:
designer ko tez switch kharidna padta ya koi target dheela karna padta.
:::
::::

::::example{#ex-rr-fcfs-limit level="easy" title="Har burst se lamba quantum" depth="quick"}
Running example (P1 0/5, P2 1/3, P3 2/8, P4 4/2) ko $q = 8$ ke saath round robin ke neeche chalao. Lesson 1
ke FCFS chart se compare karo.

:::step{why="Sabse lamba burst 8 hai, isliye koi process kabhi preempt nahi hota."}
P1 0–5, P2 5–8, P3 8–16, P4 16–18.
:::

:::answer
Bilkul wahi FCFS chart, average turnaround 10 aur waiting 5.5 ke saath. Koi bhi $q \ge 8$ wahi chart deta hai;
$q = 7$ pehle se alag hai, kyunki P3 7 units ke baad preempt ho jata.
:::
::::

## Turnaround time against the quantum {#turnaround-time-against-the-quantum}

Chaar dost ek pencil share karne ki tasveer socho, har ek ko ek baar mein q seconds likhne ki ijazat hai. q lamba
karne se spasht hai ki har dost kul milakar jaldi khatam karta hai — ya karta hai? Kabhi-kabhi chhota pencil-time
 ek chhote note wale dost ko doosron ke pehle andar-bahar nikalne deta hai, aur totals hairan karne wale tarike
 se badal jate hain.

Yeh guess karna natural hai ki lamba quantum hamesha average turnaround ghata deta hai, kyunki kam interruptions ka
matlab hota hai jaldi completion. Yeh sach nahi hai, aur GATE ise test karna pasand karta hai.

:::viz{#quantum-sweep-viz spec="os-rr-quantum-sweep" mode="animate" depth="standard"}
:::

:::table{#sweep-table title="Running example: har quantum ke liye average turnaround" depth="standard"}
| q | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 or more |
|:--|--:|--:|--:|--:|--:|--:|--:|--:|
| Average turnaround | 11 | 11.5 | 10.25 | 11.25 | 9.75 | 10 | 10.25 | 10 (FCFS) |
| Context switches | 13 | 8 | 5 | 5 | 4 | 4 | 4 | 3 |
:::

Turnaround upar jata hai, neeche jata hai, upar, neeche. Isse kya drive hota hai yeh hai ki **kya processes kam
turns mein khatam hote hain**. $q = 5$ par, P1 (burst 5) apne pehle turn mein khatam ho jata hai bajaye end par
wapas aane ke; $q = 6$ par kuch naya ek turn mein fit nahi hota, magar P3 ab P4 se pehle 6 units ek hi baar mein
chalata hai, jo P4 ko peeche dhekel deta hai. General lesson, jise Silberschatz bhi kheenchta hai, yeh hai ki
average turnaround tab behtar hota hai jab **zyadatar processes apna agla CPU burst ek single quantum ke andar
khatam kar lein**; un points ke beech yeh dono taraf ja sakta hai. Switches ki sankhya, iske vipreet, is example
mein $q$ badhne ke saath kabhi nahi badhti, kyunki har burst ko $\lceil b/q \rceil$ turns chahiye.

:::derivation{#rr-equal-jobs of="rr-def" depth="standard"}
Round robin sabse bure haal mein hota hai jab saare jobs ek hi length ke ho. Lo $n$ jobs, har ek length $L$ ke,
sab time 0 par present, $q$ se $L$ divide hota hai aur switching free hai. Har round har job ko $q$ deta hai, toh
sab jobs aakhri round mein bhi chal rahe hote hain, jo $nL - nq$ par shuru hota hai. Us round mein woh ek ke baad
 ek khatam hote hain, $nL - (n-1)q, \dots, nL - q, nL$ par. Average completion (aur turnaround) time hai

$$ nL - \frac{(n - 1)q}{2}. $$

FCFS unhe $L, 2L, \dots, nL$ par khatam karta hai, average $\frac{(n + 1)L}{2}$, jo lagbhag aadha hai. Jaise-jaise
$q \to 0$, round robin ka average $nL$ ke kareeb pahunchta hai: har job bilkul end par khatam hota hai. Round robin
har completion ko delay karke response time khareedta hai.
:::

::::example{#ex-rr-equal-jobs level="gate" title="Teen equal jobs" depth="standard"}
6 units ke teen jobs time 0 par present hain. $q = 2$ ke saath round robin ke neeche aur FCFS ke neeche average
turnaround time nikalo.

:::step{why="Har round har job ko 2 units deta hai; har job ko teen rounds chahiye."}
Rounds 6, 12 aur 18 par khatam hote hain. Aakhri round mein J1 12–14, J2 14–16, J3 16–18 chalata hai.
:::

:::step{why="Formula nL − (n − 1)q/2 use karo n = 3, L = 6, q = 2 ke saath."}
$18 - 2 \times 2/2 = 16$; seedha, $(14 + 16 + 18)/3 = 16$.
:::

:::step{why="FCFS unhe ek ke baad ek chalata hai."}
Completions 6, 12, 18: average 12.
:::

:::answer
Round robin 16, FCFS 12. Round robin ka average response time 2 hai (pehle starts 0, 2 aur 4 par), FCFS ke 6
(starts 0, 6 aur 12 par) ke muqable. Wahi kaam, ulte strengths.
:::
::::

::::example{#ex-rr-sweep level="gate" title="Turnaround-against-quantum table banana" depth="standard"}
Jobs J1, J2, J3, J4 0 par isi order mein present hain bursts 3, 5, 2, 6 ke saath. $q = 1, 2, \dots, 6$ ke liye
average turnaround nikalo.

:::step{why="q = 1: har job har round ek unit aage badhta hai; chhote jobs jaldi nikal jate hain."}
Completions J3 7, J1 9, J2 14, J4 16: average $46/4 = 11.5$.
:::

:::step{why="q = 2 aur q = 3: q badhne ke saath J1 (3) aur J3 (2) ko kam turns chahiye."}
$q = 2$: J3 6, J1 9, J2 14, J4 16, average 11.25. $q = 3$: J1 3, J3 8, J2 13, J4 16, average 10.
:::

:::step{why="q = 4: J3 ab J2 ke lambi pehli slice ke peeche wait karta hai."}
J1 3, J3 9, J2 14, J4 16: average 10.5, $q = 3$ se bhi kharab.
:::

:::step{why="q = 5 aur q = 6: J2 ek turn mein fit ho jata hai; 6 se aage yeh FCFS hai."}
J1 3, J2 8, J3 10, J4 16: average 9.25 dono ke liye.
:::

:::answer
11.5, 11.25, 10, 10.5, 9.25, 9.25. $q = 4$ par value downward trend tod deti hai, isliye yahan bhi "bada
quantum, kam turnaround" fail hota hai. Har step ko sirf ek careful chart chahiye; trend hi hai jo examiners
poochhte hain.
:::
::::

::::example{#ex-ps level="gate" title="Processor-sharing limit" depth="standard"}
2, 5 aur 8 units ke jobs time 0 par present hain. Switching free hai aur quantum bahut chhota banaya jata hai.
Limit $q \to 0$ mein har job kab khatam hota hai?

:::step{why="Jab teenon chal rahe ho, har ek ko CPU ka ek-tihrai milta hai."}
2-unit wala job tab khatam hota hai jab har ek ko 2 units mil chuke hon: $3 \times 2 = 6$ par.
:::

:::step{why="Ab do jobs CPU share karte hain; har ek ko 5 tak pahunchne ke liye 3 aur units chahiye."}
5-unit wala job $6 + 2 \times 3 = 12$ par khatam hota hai.
:::

:::step{why="Aakhri job apne aakhri 3 units ke liye akela chalta hai."}
Woh $12 + 3 = 15$ par khatam hota hai.
:::

:::answer
6, 12 aur 15. Chhota quantum wala round robin in values ke kareeb pahunchta hai: $q = 1$ par woh 4, 11 aur 15 deta
hai, $q = 0.1$ par 5.8, 11.9 aur 15, aur jitna chhota $q$, utna kareeb. Processor sharing time-sharing ki ideal
"sab ek saath chalte hain" tasveer hai, jo sirf tab pahuchi ja sakti hai agar switching free hota.
:::
::::

:::note{#recap-quantum title="Recap" depth="quick"}
Har burst jitna lamba quantum FCFS deta hai; bahut chhota quantum processor sharing deta hai magar poora CPU
switches par waste karta hai. Poore quanta ke liye useful share $q/(q + s)$ hai. $q$ ko $s$ ke muqable mein bada aur
response target $(n - 1)q + ns$ ke muqable mein chhota choose karo. Average turnaround $q$ mein monotonic nahi
hai; jab zyada bursts ek quantum mein fit hote hain toh yeh behtar hota hai.
:::

## Completion time of one job: a shortcut {#completion-time-of-one-job-a-shortcut}

GATE 1993 aur 1996 sirf quantum 1 ke neeche round robin mein ek job ka completion time poochhte hain. Poora chart
banana kaam karta hai, magar ek tez tareeka bhi hai.

:::theorem{#rr-q1-shortcut name="Quantum 1 ke neeche completion time" depth="standard"}
Maano $n$ jobs time 0 par ek fixed order mein present hain, integer bursts ke saath, $q = 1$ ke neeche round robin
mein aur free switching ke saath. Burst $b_p$ wala job $p$ par khatam hota hai

$$ C_p = \sum_{j \text{ before } p} \min(b_j, b_p) \;+\; b_p \;+\; \sum_{j \text{ after } p} \min(b_j, b_p - 1). $$
:::

:::proof{#rr-q1-shortcut-proof of="rr-q1-shortcut" depth="standard"}
$q = 1$ ke saath aur sab present hone par, schedule rounds mein chalta hai, aur round $k$ mein har unfinished job
ko ek unit milta hai, original order mein. Job $p$ ko apna aakhri unit round $b_p$ mein milta hai. Us pal tak, jo
job $j$ order mein $p$ se **pehle** aata hai usne $\min(b_j, b_p)$ units liye hain (har round mein ek, round $b_p$ tak,
unless woh pehle khatam ho gaya). Jo job $p$ ke **baad** aata hai usne $\min(b_j, b_p - 1)$ units liye hain,
kyunki round $b_p$ mein uska turn $p$ ke baad aata hai. CPU kabhi idle nahi raha, isliye $C_p$ saare diye gaye
units ka total hai, jo formula hai.
:::

::::example{#ex-rr-q1 level="easy" title="Quantum 1 ke saath completion time" depth="quick"}
Jobs J1, J2, J3, J4 time 0 par isi order mein present hain bursts 3, 1, 5, 2 ke saath. $q = 1$ ke neeche round robin
mein, J1 kab complete hota hai?

:::step{why="J1 pehla hai; uska burst 3 hai, isliye woh round 3 mein khatam hota hai. Har baad wala job min(b, 2) count karta hai."}
$C_1 = 3 + \min(1, 2) + \min(5, 2) + \min(2, 2) = 3 + 1 + 2 + 2$.
:::

:::step{why="Chart se check karo."}
J1 0–1, J2 1–2, J3 2–3, J4 3–4, J1 4–5, J3 5–6, J4 6–7, J1 7–8.
:::

:::answer
J1 **8** par complete hota hai. Shortcut bina chart banaye count karta hai ki doosron ko J1 ke aakhri unit se
pehle kitne units mile.
:::
::::

::::example{#ex-rr-q2-shortcut level="medium" title="Bade quantum ke saath wahi idea" depth="standard"}
Jobs J1, J2, J3, J4 time 0 par isi order mein, bursts 5, 2, 7, 3, $q = 2$ ke saath round robin. J1 kab complete
hota hai?

:::step{why="J1 ko 3 turns chahiye (2 + 2 + 1); count karo ki har doosra job J1 ke teesre turn ke khatam hone se pehle kitna leta hai."}
J2: uske saare 2 units, ek turn mein. J3: J1 ke teesre turn se pehle do poore turns, isliye 4. J4: uske 3 units,
2 aur phir 1 ke roop mein diye gaye, dono J1 ke teesre turn se pehle.
:::

:::step{why="J1 ke completion tak diye gaye sab kuch jodo."}
$C_1 = 5 + 2 + 4 + 3 = 14$. Chart: J1 0–2, J2 2–4, J3 4–6, J4 6–8, J1 8–10, J3 10–12, J4 12–13,
J1 13–14.
:::

:::answer
14. Bade quantum ke saath "units per round" uneven hote hain (ek job apne aakhri turn mein $q$ se kam le sakta
hai), isliye turns dhyan se count karo, ya chart banao. $q = 1$ ke saath upar ka formula exact hai.
:::
::::

## Counting context switches {#counting-context-switches}

Relay race ki tarah socho: har baar jab baton haath badalta hai, team ek pal kho deti hai. Handoovers ginti karna
bilkul context switches ginti karne jaisa hai — aur GATE kabhi-kabhi aapko yeh count ulta nikaalne ke liye kehta hai.

:::definition{#cs-count term="Round robin mein context switches ginti karna" depth="standard"}
Ek **context switch** tab hota hai jab CPU ek process se **doosre** process par badalta hai: ek quantum expire hone
ke baad, aur jab ek process khatam ho ya block ho aur doosra dispatch ho. Agar wahi process dobara dispatch ho
(jab woh queue mein akela tha), toh koi switch nahi hota. Kya bilkul pehla dispatch bhi count hota hai yeh ek
convention hai jo questions state karti hain. Sab present hone aur koi idle time na hone par, switches ki sankhya
merged Gantt chart ke pieces ki sankhya minus ek hoti hai.
:::

:::viz{#cs-count-viz spec="os-rr-cs-count" mode="animate" depth="standard"}
:::

Burst $b$ wale process ko $\lceil b/q \rceil$ turns milte hain. Agar chart mein same process ke do turns ek saath
nahi hain, toh pieces ki sankhya $\sum \lceil b_i/q \rceil$ hai aur switches ki sankhya ek kam. Animation mein turns
$2 + 3 + 1 + 2 = 8$ pieces mein judte hain, same process ke koi do adjacent nahi, isliye 7 switches hain. Jab ek
process end par akela hota hai, toh uske turns ek piece mein merge ho jate hain aur count kam ho jati hai (neeche
wale backwards example ka option (b) mein ek hai).

:::trick{#trick-cs-count title="Ek line mein switches count karo" depth="standard"}
Merged-chart pieces minus ek. Worked use: A, B, C ke liye bursts 5, 3, 4 ke saath aur $q = 2$ (neeche ka example),
turns hain $\lceil 5/2 \rceil + \lceil 3/2 \rceil + \lceil 4/2 \rceil = 3 + 2 + 2 = 7$ pieces, aur koi do neighbouring
pieces same process ke nahi hain, isliye switches hain $7 - 1 = 6$. Agar aakhri process akela chalta hai, toh uske
turns pehle ek piece mein merge ho jate hain — count karne se pehle woh merging ghata do.
:::

::::example{#ex-rr-count-cs level="medium" title="Kitne switches?" depth="standard"}
A, B aur C 0 par isi order mein present hain bursts 5, 3 aur 4 ke saath. Round robin, $q = 2$. Context switches
gino, pehla dispatch count na karo magar process ke khatam hone ke baad ke switches count karo.

:::step{why="Chart banao."}
A 0–2, B 2–4, C 4–6, A 6–8, B 8–9 (done), C 9–11 (done), A 11–12 (done).
:::

:::step{why="Do alag processes ke beech har boundary ek switch hai."}
Saat pieces, koi do neighbours same nahi: 6 switches.
:::

:::answer
6 switches (7 agar pehla dispatch bhi count ho). Formula se check karo: turns
$\lceil 5/2 \rceil + \lceil 3/2 \rceil + \lceil 4/2 \rceil = 3 + 2 + 2 = 7$ pieces, isliye 6 switches.
:::
::::

::::example{#ex-rr-reverse level="gate" title="Switches se ulta kaam" depth="standard"}
X, Y aur Z 0 par isi order mein aate hain aur $q = 3$ ke saath round robin ke neeche chalte hain. Y se Z tak bilkul
do context switches hain, Z se Y tak bilkul ek, aur X mein uske pehli turn ke baad koi nahi. Kaunsa burst set
possible nahi hai: (a) X 2, Y 5, Z 5; (b) X 3, Y 6, Z 9; (c) X 1, Y 4, Z 4; (d) X 3, Y 7, Z 5?

:::step{why="X dobara nahi chalta, isliye X ≤ 3 (woh apne pehle turn mein khatam hota hai). Saare options yeh satisfy karte hain."}
Order X, Y, Z se shuru hota hai.
:::

:::step{why="Do switches Y → Z aur ek Z → Y ka matlab turns X Y Z Y Z jaate hain aur phir switching ruk jati hai."}
Isliye Y ko doosra turn chahiye magar teesra nahi: $3 < Y \le 6$. Z ko doosra turn chahiye: $Z > 3$. Y ke doosre
turn ke khatam hone ke baad, sirf Z bachta hai aur Z ke aur turns merge ho jate hain.
:::

:::step{why="Har option ko 3 < Y ≤ 6 aur Z > 3 ke against check karo."}
(a) Y 5, Z 5: haan. (b) Y 6, Z 9: haan (Z ka teesra turn doosre ke turant baad aata hai bina switch ke). (c) Y 4, Z 4:
haan. (d) Y 7 ko teesra turn chahiye: order X Y Z Y Z Y ban jata hai, jisse **do** Z → Y switches aate hain.
:::

:::answer
(d) possible nahi hai. Yahi GATE 2022 ki reasoning hai: switch counts ko turns ke order mein badlo, phir bursts
par inequalities mein.
:::
::::

## Round robin with I/O {#round-robin-with-i-o}

Ek kitchen ki tasveer socho jisme ek stove aur kai pots hain: ek cook thodi der stove use karta hai, phir pot ko
side counter (I/O device) par rakh deta hai jab tak khana pakta hai, aur baad mein wapas aata hai. Jab pot counter
par hota hai toh woh stove ka turn nahi leta.

Real processes ek baar compute karke exit nahi karte; woh CPU aur I/O bursts alternate karte hain. Round robin
unhe koi naya rule diye bina handle karta hai: jo process ek CPU burst khatam karke I/O shuru kare woh ready queue
chhod deta hai (baaki ka quantum chhodkar); jab uska I/O khatam hota hai woh **tail** par dobara jud jata hai,
bilkul naye arrival ki tarah, aur jab uska wapas aana quantum expiry ke saath coincide kare toh same-instant rule
lagta hai.

:::viz{#rr-io-viz spec="os-rr-io" mode="animate" depth="standard"}
:::

:::definition{#rr-io term="CPU–I/O loops ke saath round robin" depth="standard"}
Ek process ke liye jo loop karta hai "compute $t_c$, phir I/O $t_{io}$ ke liye": har CPU burst $t_c$ ko zyada se
zyada $q$ ke turns mein kaata jata hai; jab burst ka aakhri turn time $e$ par khatam hota hai, process $e$ se
$e + t_{io}$ tak I/O mein hota hai aur is dauraan ready queue mein nahi hota; $e + t_{io}$ par woh apne agle CPU
burst ke saath tail par jud jata hai. Jab tak question na kahe ki device shared hai, har process ka apna device
hota hai, isliye I/O CPU ke saath aur doosre processes ke I/O ke saath overlap hota hai.
:::

::::example{#ex-rr-io level="gate" title="Pehla I/O kab khatam hota hai? (GATE 2014 style)" depth="standard"}
Processes A, B aur C har ek loop karte hain: compute, phir 60 ms I/O ke liye. A har iteration mein 20 ms, B 50 ms,
C 30 ms compute karta hai. Woh 0, 2 aur 4 ms par shuru hote hain. Round robin $q = 10$ ms ke saath, free switching,
har ek ka apna device. C apna pehla I/O kab khatam karta hai?

:::step{why="Pehla round: B aur C A ki pehli slice ke dauraan aate hain, isliye uske baad queue hai B, C, A."}
A 0–10, B 10–20, C 20–30.
:::

:::step{why="A ki doosri slice uska 20 ms ka burst khatam karti hai: A 40 par I/O shuru karta hai aur queue chhod deta hai."}
A 30–40 (I/O 40–100), B 40–50, C 50–60.
:::

:::step{why="Ab sirf B aur C alternate karte hain; C ko apne 30 ms ke liye ek aur slice chahiye."}
B 60–70, C 70–80: C ne ab $3 \times 10 = 30$ ms le liya hai aur 80 par I/O shuru karta hai.
:::

:::answer
C ka pehla I/O 80–140 chalta hai, isliye woh **140 ms** par khatam hota hai. Jaise GATE 2014 mein, key yeh hai ki
jo process I/O shuru kare woh circle chhod deta hai, isliye doosron ko jaldi turns milte hain. (B ka pehla burst
100 par khatam hota hai, 80–90 aur 90–100 ki slices ke baad jo woh akela chalata hai.)
:::
::::

:::trap{#trap-io-start title="I/O ka start ya I/O ka end?" depth="standard"}
Questions poochhte hain "C apna pehla I/O kab **complete** karta hai": yeh hai CPU burst ka end **plus** $t_{io}$.
I/O shuru hone ka time jawab dena sabse common slip hai. Yaad rakho ki I/O mein jo process hai woh ready queue mein
nahi hota, isliye woh turns nahi leta.
:::

### Round robin and I/O-bound processes: virtual round robin {#round-robin-and-i-o-bound-processes-virtual-roun}

Round robin har process ko ek jaisa treat karta hai, magar processes ek jaise nahi hote. Ek CPU-bound process har
baar apna poora quantum use karta hai. Ek I/O-bound process thoda quantum use karta hai, I/O ke liye block ho jata
hai, aur phir sab CPU-bound processes ke peeche queue ke **peeche** jud jata hai. Stallings point out karte hain ki
yeh unfair hai: I/O-bound process ko CPU ka bahut chhota share milta hai, aur jiske devices woh busy rakh sakta tha
woh idle rehte hain jab woh wait karta hai. Unka fix, **virtual round robin (VRR)**, GATE syllabus ke bahar hai
magar jaanna zaruri hai.

:::definition{#vrr term="Virtual round robin (GATE ke bahar)" depth="deep"}
**Virtual round robin** I/O se wapas aane wale processes ke liye ek **auxiliary queue** (FIFO) add karta hai. Jab
dispatcher choose kare, auxiliary queue ka preference main ready queue par hota hai. Auxiliary queue se dispatched
process sirf us quantum ka **bacha hua hissa** chalta hai jo usne block hone se pehle use nahi kiya tha; phir woh
aam taur par main queue mein chala jata hai. I/O-bound processes is tarah apna fair share lete hain bina usse exceed
kiye.
:::

::::example{#ex-vrr level="medium" title="Virtual round robin I/O-bound process ko kya deta hai" depth="deep"}
Teen CPU-bound processes A1, A2, A3 aur ek I/O-bound process B $q = 10$ ms ke saath CPU share karte hain. B baar-baar
2 ms compute karta hai aur phir 3 ms I/O karta hai. Switching free hai. Long run mein, plain round robin aur virtual
round robin ke neeche B ko CPU ka kitna share milta hai?

:::step{why="Plain RR: B 3 ms baad I/O se wapas aata hai aur peeche jud jata hai, teenon CPU-bound processes ke peeche."}
B teen poore quanta ka wait karta hai: cycle hai B 2, A1 10, A2 10, A3 10, isliye B har 32 ms mein 2 ms leta hai.
:::

:::step{why="VRR: B auxiliary queue mein wapas aata hai, jo agle decision par pehle serve hota hai."}
B har ek A ke single quantum ke baad chalta hai: cycle hai B 2, A 10, isliye B har 12 ms mein 2 ms leta hai.
:::

:::answer
Round robin ke neeche lagbhag 6.3 % aur virtual round robin ke neeche lagbhag 16.7 %. B ka I/O device kaafi zyada
baar busy rehta hai. B ab bhi kabhi apne quantum se zyada nahi chalta, isliye CPU-bound processes apne turns
banaaye rakhte hain.
:::
::::

## Round robin against FCFS, SJF and SRTF {#round-robin-against-fcfs-sjf-and-srtf}

Chaar log round table par debate karne ki tasveer socho: FCFS ek aadmi ko tab tak bolne deta hai jab tak woh khatam
na kare, SJF chair usse deta hai jiske paas sabse chhota point hai, aur round robin har ko har turn mein do minute
deta hai. Har rule alag measure par jeetta hai.

:::viz{#compare-viz spec="os-rr-compare" mode="animate" depth="standard"}
:::

:::table{#rr-compare-table title="Round robin doosri policies ke bagal mein" depth="standard"}
| Property | FCFS | SJF | SRTF | Round robin |
|:--|:--|:--|:--|:--|
| Preemptive? | No | No | Yes | Yes (timer) |
| Needs burst lengths? | No | Yes (predicted) | Yes (predicted) | No |
| Starvation? | No | Possible for long jobs | Possible for long jobs | No: every process gets a turn within $(n - 1)q$ |
| Average waiting / turnaround | Depends on order | Optimal (non-preemptive) | Optimal | Often the worst of the four |
| Response time | Poor | Poor for long jobs | Good for short jobs | Best, and bounded for everyone |
| Overhead | Lowest | Low | Switches on arrivals | One switch per quantum |
| Suits | Batch, as a tie-breaker | Batch with known lengths | Batch with known lengths | Time-sharing, interactive systems |
:::

Running example par averages hain: FCFS waiting 5.5 / response 5.5; SJF 3.75 / 3.75; SRTF 3.25 / 2; round robin
($q = 2$) 7 / 1.75. Round robin ka waiting time sabse kharab aur response time sabse accha hai, aur chaaron mein
se wahi ek hai jise burst lengths ki koi jaankari nahi chahiye aur jo har process ko guaranteed agla turn deta hai.
Isi liye **time-sharing** systems iska use karte hain, aur isi liye yeh standard jawab hai jab GATE "time sharing"
ko ek policy ke saath jodta hai.

:::table{#policy-matching title="Kaunsa discipline kaunse kaam ke saath" depth="quick"}
| Job | Natural discipline | Why |
|:--|:--|:--|
| Time-sharing (many interactive users) | Round robin | Each user gets a turn every few tens of ms |
| Batch processing | FIFO (FCFS) | No user is waiting at a screen; simple and fair |
| Disk arm movement | SCAN (the elevator) | Sweeps the arm across the cylinders (Chapter 7) |
| Nested interrupts | LIFO (a stack) | The most recent interrupt is finished first, then the one it interrupted |
:::

::::example{#ex-rr-vs-sjf level="medium" title="Turnaround mein round robin ka kitna kharcha" depth="standard"}
P1, P2, P3, P4 0 par present hain bursts 6, 3, 9, 2 ke saath. Round robin ke liye woh isi order mein queue kiye gaye
hain $q = 3$ ke saath. SJF aur round robin ke average turnaround times ke beech absolute difference nikalo.

:::step{why="SJF sabse chhota pehle chalata hai: P4, P2, P1, P3."}
Completions P4 2, P2 5, P1 11, P3 20: average $38/4 = 9.5$.
:::

:::step{why="RR, q = 3: P1 0–3, P2 3–6 (done), P3 6–9, P4 9–11 (done), P1 11–14 (done), P3 14–20 (done)."}
Completions P1 14, P2 6, P3 20, P4 11: average $51/4 = 12.75$.
:::

:::answer
$|9.5 - 12.75| = 3.25$. Dono charts 20 par khatam hote hain (total kaam); sirf completions ka order alag hai, aur
SJF ka order (sabse chhota pehle) sabse chhota average deta hai.
:::
::::

::::example{#ex-rr-orders level="medium" title="FCFS aur round robin ke neeche completion order" depth="standard"}
P1 0 par aata hai (burst 6), P2 2 par (burst 8), P3 4 par (burst 3). FCFS ke neeche aur $q = 3$ ke saath round robin
ke neeche completion order do.

:::step{why="FCFS unhe arrival order mein chalata hai."}
P1 0–6, P2 6–14, P3 14–17: order P1, P2, P3.
:::

:::step{why="RR: P2 2 par aaya, P1 ke slice ke dauraan, isliye 3 par queue hai P2, P1."}
P1 0–3, P2 3–6; P3 4 par P2 ke slice ke dauraan aaya, isliye 6 par queue hai P1, P3, P2.
:::

:::step{why="P1 aur P3 har ek apne agle turn mein khatam ho jate hain."}
P1 6–9 (done), P3 9–12 (done), P2 12–17 (done): order P1, P3, P2.
:::

:::answer
FCFS: P1, P2, P3. RR: P1, P3, P2. Chhota P3 round robin ke neeche lamba P2 ko paar kar jata hai. Kisi bhi expiry
par koi exact tie nahi hai, isliye dono same-instant conventions yahi jawab deti hain.
:::
::::

::::check{#check-rr title="Ab aapki baari" depth="standard"}
Chaar processes hamesha ready hain, $q = 5$ ms aur har switch ka kharcha 1 ms hai. (a) CPU time ka kaunsa fraction
useful hai? (b) Ek process ke ek turn ke end se uske agle turn ke start tak sabse lamba time kya hai?

:::answer
(a) $5/6 \approx 83.3\%$. (b) $(n - 1)q + ns = 3 \times 5 + 4 \times 1 = 19$ ms.
:::
::::

## GATE questions on this lesson {#gate-questions-on-this-lesson}

Neeche har question bataata hai ki woh kya test karta hai aur lesson ka kaunsa hissa revise karna hai. Har numeric
ya trace question ka apna animated walkthrough bhi hai — question try karne se pehle use dekho.

**Quantum-1 completion time of one job** — round-robin chart aur upar ka completion-time shortcut test karta hai;
"Completion time of one job" section revise karo. Walkthrough dekho, phir question try karo:

:::viz{#pyq-1993-viz spec="os-rr-pyq-1993" mode="animate" depth="standard"}
:::

:::pyq{id="cse-1993-ii-a-7-10" tests="rr-def,rr-q1-shortcut,ex-rr-q1" depth="standard"}
:::

Wahi pattern chaar jobs ke saath — wahi shortcut test karta hai:

:::viz{#pyq-1996-viz spec="os-rr-pyq-1996" mode="animate" depth="standard"}
:::

:::pyq{id="cse-1996-a-45" tests="rr-def,rr-q1-shortcut,ex-rr-q1" depth="standard"}
:::

**Policies ko jobs ke saath match karna** — upar ki comparison table test karta hai; "Round robin against FCFS, SJF
and SRTF" revise karo:

:::pyq{id="cse-1997-a-21" tests="policy-matching,rr-def" depth="standard"}
:::

**Response promise se quantum choose karna** — $(n-1)q + ns$ bound test karta hai; "How long can a process wait?"
revise karo. Walkthrough guarantee se option derive karta hai:

:::viz{#pyq-1998-viz spec="os-rr-pyq-1998" mode="animate" depth="standard"}
:::

:::pyq{id="cse-1998-a-52" tests="rr-response-bound,trap-bound-reading,ex-rr-bound-switch,rr-utilisation" depth="standard"}
:::

**Bahut bada quantum FCFS mein degenerate ho jata hai** — large-quantum theorem test karta hai; "Choosing the
quantum" revise karo:

:::viz{#pyq-2008-viz spec="os-rr-pyq-2008" mode="animate" depth="standard"}
:::

:::pyq{id="it-2008-it-55" tests="rr-large-q,ex-rr-fcfs-limit" depth="standard"}
:::

**FCFS aur RR ke neeche completion order** — mid-slice arrivals ke saath chart drawing test karta hai; "How to draw
a round-robin chart" revise karo. (Is question mein koi arrival expiry ke saath coincide nahi karta, isliye dono
same-instant conventions ek jaise hain.) Walkthrough dekho:

:::viz{#pyq-2012-viz spec="os-rr-pyq-2012" mode="animate" depth="standard"}
:::

:::pyq{id="cse-2012-cs-31" tests="rr-procedure,tie-rule,trap-tie,ex-rr-orders" depth="standard"}
:::

**SJF against RR, average turnaround difference** — dono charts aur turnaround metric test karta hai; "Round robin
against FCFS, SJF and SRTF" revise karo:

:::viz{#pyq-2020-viz spec="os-rr-pyq-2020" mode="animate" depth="standard"}
:::

:::pyq{id="cse-2020-cs-50" tests="rr-compare-table,ex-rr-vs-sjf,rr-procedure" depth="standard"}
:::

**I/O loops ke saath round robin** — test karta hai ki I/O mein jo process hai woh circle chhod deta hai; "Round
robin with I/O" revise karo. Walkthrough asli question chalata hai aur 1000 ms par pahunchta hai:

:::viz{#pyq-2014-viz spec="os-rr-pyq-2014" mode="animate" depth="standard"}
:::

:::pyq{id="cse-2014-2-cs-32" tests="rr-io,ex-rr-io,trap-io-start" depth="standard"}
:::

**Context switches ko ulta ginti karna** — switch-pair counts test karta hai; "Counting context switches" revise
karo. Walkthrough chaaron options test karta hai:

:::viz{#pyq-2022-viz spec="os-rr-pyq-2022" mode="animate" depth="standard"}
:::

:::pyq{id="cse-2022-cs-32" tests="cs-count,ex-rr-reverse" depth="standard"}
:::

## Practice {#practice}

GATE formats mein hamare apne questions: pehle warm-ups, phir exam-level questions.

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

## Summary {#summary}

:::summary{#summary-card title="Summary" depth="quick"}
- **Round robin** FCFS hai timer ke saath: front wala process zyada se zyada ek **quantum** $q$ tak chalta hai;
  agar woh khatam nahi hua toh woh **tail** par chala jata hai. Jo jaldi khatam ho jaye woh turant chala jata hai;
  bacha hua quantum kho jata hai.
- **Same-instant rule:** agar ek process bilkul usi instant aaye (ya I/O se wapas aaye) jab ek quantum expire ho,
  toh GATE ki usual convention **newcomer ko pehle** queue karti hai. Slice ke dauraan ke arrivals kisi bhi
  convention mein aage hote hain.
- **Response bound:** $n$ ready processes ke saath, agla turn $(n - 1)q$ ke andar aata hai; switch cost $s$ ke saath,
  $(n - 1)q + ns$ ke andar (start se start: $n(q + s)$). GATE 1998: $q \le (t - ns)/(n - 1)$.
- **Overhead:** jab quanta poore use hote hain toh useful share $q/(q + s)$; $q$ se chhote bursts har ek ka kharcha
  ek switch hai chahe $q$ kuch bhi ho.
- **Quantum choice:** $q \ge$ har burst **FCFS** deta hai; $q \to 0$ processor sharing deta hai magar saara overhead.
  Rule of thumb: lagbhag 80 % bursts $q$ se chhote.
- **Turnaround $q$ mein monotonic nahi hai**; jab zyada bursts ek quantum mein fit hote hain toh yeh behtar hota
  hai. Round robin ka aam taur par sabse kharab average turnaround aur sabse accha response time hota hai; usse koi
  burst lengths nahi chahiye aur koi bhi starve nahi hota, isi liye time-sharing iska use karta hai.
- **Context switches** = chart mein process ke changes; burst $b$ wale job ko $\lceil b/q \rceil$ turns chahiye.
- **I/O** ke saath, ek process I/O ke dauraan circle chhod deta hai aur wapas aane par tail mein jud jata hai.
  **Virtual round robin** (GATE ke bahar) wapas aane wale I/O-bound processes ko pehle serve karta hai, unke bache
  hue quantum ke liye.
:::
