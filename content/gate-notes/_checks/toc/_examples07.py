"""Chapter 7: the extra worked examples, one record each. The figure files are written from here, never by hand:

    python3 ch07_examples.py --write      # toc/machines/toc-07-ex-*.json
    python3 ch07_examples.py              # checks every machine against its rule, and that the files are current

A machine is written as `from:letter,pop/push>to`, stack strings top first, ε for nothing. `rule` is the language in
Python: over n and m for a^n b^m, or over the string w.
"""
X=[]
def ex(sec,slug,lv,title,adds,prob,steps,ans,fig,rule=None,sigma='ab',n=9): X.append(dict(sec=sec,slug=slug,level=lv,title=title,adds=adds,prob=prob,steps=steps,ans=ans,fig=fig,rule=rule,sigma=sigma,n=n))
def M(moves,tries,says,acc='f',by='final',view=None,sigma=None,start=None,bottom='Z'):
    mv=[]
    for x in moves.split():
        p,r=x.split(':',1); r,q=r.rsplit('>',1); a,r=r.split(',',1); t,y=r.split('/',1); e=lambda z:'' if z=='ε' else z
        mv.append([p,e(a),e(t),q,e(y)])
    st=[]; [st.append(s) for m in mv for s in (m[0],m[3]) if s not in st]
    return dict(moves=mv,states=st,tries=tries,says=says,acc=acc.split() if by=='final' else [],by=by,view=view,start=start or st[0],bottom=bottom,sigma=sigma)
# ── lesson 1 ──
ex('run','leftover','easy','The string ends too early','reading the whole string is not yet accepting it','A machine stores X for each a and pops X for each b. It accepts when Z shows. What happens on `aab`?',
 [('Follow the stack, top first.','Z, XZ, XXZ, XZ.'),('The string has ended, but the last move needs Z on top.','X is on top, so no move is left.')],'Rejected. Reading the whole string is not enough.',
 M('p:a,Z/XZ>p p:a,X/XX>p p:b,X/ε>q q:b,X/ε>q q:ε,Z/Z>f',['aab','aabb'],'aⁿbⁿ with n ≥ 1'),'n==m>=1')
ex('run','no-letter','medium','Two moves without a letter','a run may have moves and no letters','A machine has the moves `a, ε/X` on p, `ε, ε/ε` from p to q, `b, X/ε` on q and `ε, Z/Z` from q to f. Does it accept the empty string?',
 [('An ε-move needs no letter, so it can fire at once.','From p go to q. The stack is still Z.'),('Z is on top.','From q go to f.')],'Yes. Two moves, no letter read, and f accepts.',
 M('p:a,ε/X>p p:ε,ε/ε>q q:b,X/ε>q q:ε,Z/Z>f',['','ab','ba'],'aⁿbⁿ with n ≥ 0'),'n==m')
ex('run','all-a','medium','Many branches, one winner','many guesses, and still only one good run','The machine for palindromes of any length reads `aaa`. How many branches accept?',
 [('A branch is fixed by its guess of the middle.','The first half and the second half must have the same length.'),('The length is 3, so one letter must be the middle.','Only the branch that skips the second a has one letter on each side.')],'Exactly **one**. All other branches run out of letters or of stack.',
 M('p:a,ε/a>p p:b,ε/b>p p:ε,ε/ε>m p:a,ε/ε>m p:b,ε/ε>m m:a,a/ε>m m:b,b/ε>m m:ε,Z/Z>f',['aaa','aba','aab'],'palindromes over a and b',view='branches'),'w==w[::-1]')
ex('run','push-first','gate','Pushing before reading','a machine may move for ever without reading, and still accept','From p, the machine may push X again and again **without reading**. Then it goes to q, where each a pops one X. It accepts when Z shows. Which strings does it accept?',
 [('Nothing limits the number of free pushes.','For $a^n$, guess: push exactly n X’s first.'),('Then every a finds its X.','After the last a, Z shows.')],'All of $a^*$. The machine can run forever without reading, and still accepts, because **one** good run is enough.',
 M('p:ε,Z/XZ>p p:ε,X/XX>p p:ε,ε/ε>q q:a,X/ε>q q:ε,Z/Z>f',['aaa','a',''],'aⁿ with n ≥ 0'),'True','a',6)
ex('lang','two-pushers','easy','Two letters push the same symbol','one symbol for two letters stores a length, not the letters','Both a and b push X. Each c pops X. The order is first a’s and b’s mixed, then c’s. What is the language?',
 [('The stack holds one X for each letter before the c’s.','It knows how many letters there were, not which ones.'),('Z must show at the end.','The number of c’s equals the number of letters before them.')],'$\\{wc^n \\mid w \\in \\{a, b\\}^*, \\; |w| = n\\}$',
 M('p:a,ε/X>p p:b,ε/X>p p:ε,ε/ε>q q:c,X/ε>q q:ε,Z/Z>f',['abcc','bbacc','abacccc'],'w cⁿ where w has n letters'),"re.fullmatch('[ab]*c*',w) and 2*w.count('c')==len(w)",'abc',7)
ex('lang','double-pop','medium','One b takes two','an ε-move belongs to the slope of the letter before it','Each a pushes X. Each b pops X and goes to h. From h, a move without a letter pops one more X. What is the language?',
 [('Give each letter its slope.','a is $+1$. A b together with the ε-move is $-2$.'),('The line ends at zero.','$n - 2m = 0$.')],'$\\{a^{2m}b^m \\mid m \\ge 1\\}$. An ε-move is part of the letter before it.',
 M('p:a,ε/X>p p:b,X/ε>h h:ε,X/ε>q q:b,X/ε>h q:ε,Z/Z>f',['aab','aaaabb','aaab'],'a²ᵐbᵐ with m ≥ 1',view='height'),'m>=1 and n==2*m')
ex('lang','unchecked','gate','A stack nobody looks at','a stack that is never tested adds nothing','Each a pushes X on p. A move without a letter goes from p to q, and q reads b’s and leaves the stack alone. q accepts. Is the language regular?',
 [('Find the move that needs a special top.','There is none. Every move works with any top.'),('So the stack never stops a run.','Only the order counts: a’s, then b’s.')],'Yes: $a^*b^*$. A stack that is never **tested** adds nothing.',
 M('p:a,ε/X>p p:ε,ε/ε>q q:b,ε/ε>q',['aab','abbb','aba'],'a*b*',acc='q'),'True')
ex('lang','wrong-symbol','gate','The symbols do not meet','check that everything popped is also pushed','Each a pushes X. Each b pops **Y**. The machine starts matching at the first b and accepts when Z shows at the end. What is the language?',
 [('A b needs Y on top.','No move ever pushes Y, so no b can be read.'),('Without b’s, Z must still be on top.','That happens only when no a was read either.')],'$\\{\\varepsilon\\}$. Before you read a machine, check that everything it pops is also pushed.',
 M('p:a,ε/X>p p:ε,ε/ε>q q:b,Y/ε>q q:ε,Z/Z>f',['','a','ab'],'only the empty string'),'n==m==0')
ex('accept','same','easy','Both ways, one language','one machine for which the two ways agree','p reads a’s with Z on top and keeps Z. A move `ε, Z/ε` leads from p to q, and q accepts. Find $L(P)$ and $N(P)$.',
 [('State q is reached only by the move that removes Z.','So “in q” and “stack empty” happen together.')],'$L(P) = N(P) = a^*$. The two can agree for one machine, but only by design.',
 M('p:a,Z/Z>p p:ε,Z/ε>q',['aa','','aaa'],'a*',acc='q'),'True','a')
ex('accept','both-ends','medium','One machine, a range and an equation','final state gives a range where empty stack gives an equation','p pushes X for each a, then goes to q without reading. q pops X for each b and has the move `ε, Z/ε`. q accepts. Find $L(P)$ and $N(P)$.',
 [('By final state, being in q after the last letter is enough.','Leftover X’s do not matter: $m \\le n$.'),('By empty stack, Z must go too, and Z is under all X’s.','So every X was popped: $m = n$.')],'$L(P) = \\{a^nb^m \\mid m \\le n\\}$ and $N(P) = \\{a^nb^n \\mid n \\ge 0\\}$.',
 M('p:a,ε/X>p p:ε,ε/ε>q q:b,X/ε>q q:ε,Z/ε>q',['aab','aabb','abb'],'aⁿbᵐ with m ≤ n, by final state',acc='q'),'m<=n')
ex('accept','why-dollar','gate','Why a new bottom is needed','what the new bottom marker protects from','An old machine rejects `a`: it pops Z and stops in p, which does not accept. Someone turns it into an empty-stack machine and forgets the new bottom. What goes wrong?',
 [('The old machine has emptied its stack on `a`.','By empty stack, `a` is now accepted.')],'A wrong string gets in. With $ under Z the stack still holds $, so nothing is accepted **by accident**.',
 M('p:a,Z/ε>p p:b,Z/Z>q q:ε,Z/ε>q',['a','b','ab'],'b, and by accident also a',by='empty'),"w in('a','b')")
ex('count','both-letters','easy','Both letters are required','a block that may not be empty changes the first value of m','How many strings $a^nb^m$ of length 8 have $1 \\le m < n$?',
 [('Put $n = 8 - m$.','$m < 8 - m$ gives $m < 4$.'),('m starts at 1.','$m = 1, 2, 3$.')],'**3** strings.',
 M('p:a,ε/X>p p:b,X/ε>q q:b,X/ε>q q:ε,X/X>f',['aaaaabbb','aaaabbbb','aaaaaaab'],'aⁿbᵐ with 1 ≤ m < n'),'1<=m<n')
ex('count','between','medium','A lower and an upper limit','two limits on m, solved one at a time','How many strings $a^nb^m$ of length 12 have $n \\le m \\le 2n$?',
 [('Put $n = 12 - m$ in the left part.','$12 - m \\le m$ gives $m \\ge 6$.'),('And in the right part.','$m \\le 24 - 2m$ gives $m \\le 8$.')],'$m = 6, 7, 8$: **3** strings.',
 M('p:a,ε/X>p p:a,ε/XX>p p:ε,ε/ε>q q:b,X/ε>q q:ε,Z/Z>f',['aaaaaabbbbbb','aaaabbbbbbbb','aaabbbbbbbbb'],'aⁿbᵐ with n ≤ m ≤ 2n'),'n<=m<=2*n')
ex('count','mirrors','medium','Free letters only','count the letters you may still choose','How many even palindromes over {a, b} have length 10?',
 [('The second half copies the first.','Only 5 letters are free.'),('Each has 2 choices.','$2 \\cdot 2 \\cdot 2 \\cdot 2 \\cdot 2$')],'$2^5 = 32$. Count the letters that can still be **chosen**.',
 M('p:a,ε/a>p p:b,ε/b>p p:ε,ε/ε>m m:a,a/ε>m m:b,b/ε>m m:ε,Z/Z>f',['abbaabba','abba','abab'],'even palindromes',view='branches'),'len(w)%2==0 and w==w[::-1]')
ex('count','free-tail','gate','A block that is free','a free block takes whatever length is left','How many strings of length 10 are in $\\{a^nb^nc^k \\mid n, k \\ge 0\\}$?',
 [('One unknown fixes the string.','$2n + k = 10$, so $k = 10 - 2n$.'),('k may not be negative.','$n = 0, 1, 2, 3, 4, 5$.')],'**6** strings. The free block fills up the length.',
 M('p:a,ε/X>p p:ε,ε/ε>q q:b,X/ε>q q:ε,Z/Z>r r:c,Z/Z>r',['aabbc','cccc','aabc'],'aⁿbⁿcᵏ',acc='r'),"(c:=counts(w,'abc')) is not None and c[0]==c[1]",'abc',7)
ex('limit','small-mirror','easy','A mirror in three places','a limit on the stack counted as a number of strings','The machine for $ww^R$ over {a, b} gets a stack with 3 places, and Z takes one. How many strings can it still accept?',
 [('Every letter of $w$ needs a place.','So $|w| \\le 2$.'),('Count the choices for $w$.','$1 + 2 + 4 = 7$')],'**7** strings: a finite language, so it is regular. In the figure the limit is built into the stack symbols.',
 M('p:a,Z/aZ>p p:b,Z/bZ>p p:a,a/Aa>p p:b,a/Ba>p p:a,b/Ab>p p:b,b/Bb>p p:ε,ε/ε>m m:a,a/ε>m m:b,b/ε>m m:a,A/ε>m m:b,B/ε>m m:ε,Z/Z>f',['abba','aa','abaaba'],'ww^R with at most two letters in w'.replace('w^R','wᴿ')),'len(w)%2==0 and w==w[::-1] and len(w)<=4')
ex('limit','one-place','medium','A stack that never grows','changing the top without growing is a finite memory','`a, Z/Y` and `a, Y/Z` are the only moves of p. It accepts when Z is on top at the end. What is the language?',
 [('Each move replaces one symbol by one symbol.','The stack always holds one symbol, Z or Y.'),('One symbol with two values is a state with two values.','Z means even, Y means odd.')],'An even number of a’s. Replacing the top is **memory of fixed size**.',
 M('p:a,Z/Y>p p:a,Y/Z>p p:ε,Z/Z>f',['aaaa','aaa','aa'],'an even number of a’s'),'len(w)%2==0','a')
ex('limit','no-need','gate','Unlimited, and never used','a machine can limit its own stack','Moves of p: `a, Z/XZ` and `b, X/ε`. p accepts when Z shows. No limit is given. Is the language regular?',
 [('After one a, X is on top.','No move reads a with X on top, so a second a gets stuck.'),('The stack never holds more than X and Z.','It has a limit by itself.')],'Yes: $(ab)^*$. Look at what the moves **allow**, not at the word “stack”.',
 M('p:a,Z/XZ>p p:b,X/ε>p p:ε,Z/Z>f',['abab','aabb','ab'],'(ab)*'),"re.fullmatch('(ab)*',w)")
ex('limit','depth','gate','Brackets with a limited depth','a limit on the depth of nesting makes brackets regular','Brackets are balanced and never nested deeper than 3. Is that language regular?',
 [('The stack is needed only for the depth.','The depth is 0, 1, 2 or 3.'),('Four values fit in four states.','A fifth, dead state catches the mistakes.')],'Yes. Balanced brackets of **any** depth are not regular. A fixed depth makes them regular.',
 M('p:(,Z/1Z>p p:(,1/21>p p:(,2/32>p p:),1/ε>p p:),2/ε>p p:),3/ε>p p:ε,Z/Z>f',['((()))','()(())','(((())))'],'balanced, depth at most 3'),"bal(w,3)",'()',9)
# ── lesson 2 ──
ex('worth','triple','easy','Three b’s for each a','a larger ratio changes only the push','Design a PDA for $\\{a^nb^{3n} \\mid n \\ge 1\\}$.',
 [('One a owes three b’s.','Push XXX for each a.'),('One b pays one X.','Pop X for each b, and accept when Z shows.')],'Only the push changes from $a^nb^n$.',
 M('p:a,Z/XXXZ>p p:a,X/XXXX>p p:b,X/ε>q q:b,X/ε>q q:ε,Z/Z>f',['abbb','aabbbbbb','aabbbb'],'aⁿb³ⁿ with n ≥ 1'),'n>=1 and m==3*n','ab',10)
ex('worth','plus-two','medium','Two b’s more than a’s','a constant is one debt at the start, not one for each letter','Design a PDA for $\\{a^nb^{n+2} \\mid n \\ge 0\\}$.',
 [('A constant does not belong on the stack for each a.','Put XX on the stack **once**, before the first letter.'),('Then work as for equal numbers.','Push X for each a, pop X for each b.')],'Start with two debts. A constant is paid once, a ratio for every letter.',
 M('s:ε,Z/XXZ>p p:a,ε/X>p p:ε,ε/ε>q q:b,X/ε>q q:ε,Z/Z>f',['abbb','bb','aabbb'],'aⁿbⁿ⁺²'),'m==n+2')
ex('worth','at-most','medium','At most needs no guess','a range that starts at 0 needs no guess','Design a **deterministic** PDA for $\\{a^nb^m \\mid n \\ge 1, \\; m \\le 3n\\}$.',
 [('Nobody asks for a lower limit.','Always push the most: XXX.'),('X’s may be left over.','Make both states accept, whatever is on top.')],'The b’s get stuck only when all X’s are used up. A range from 0 is a limit, not a choice.',
 M('p:a,Z/XXXZ>q q:a,X/XXXX>q q:b,X/ε>r r:b,X/ε>r',['ab','abbb','abbbb'],'aⁿbᵐ with n ≥ 1, m ≤ 3n',acc='q r'),'n>=1 and m<=3*n','ab',9)
ex('worth','once','gate','Choose once, not for every letter','a choice made once, against a choice made for every letter','Design a PDA for $\\{a^nb^m \\mid m = n \\text{ or } m = 2n, \\; n \\ge 1\\}$.',
 [('If each a may choose, $m$ can be anything between.','`aabbb` would get in, and 3 is neither 2 nor 4.'),('So the choice must be made once and remembered.','Use one state that pushes X and one that pushes XX.')],'The guess is in the **first move**. After it, both branches are deterministic.',
 M('s:a,Z/XZ>o s:a,Z/XXZ>t o:a,X/XX>o t:a,X/XXX>t o:b,X/ε>q t:b,X/ε>q q:b,X/ε>q q:ε,Z/Z>f',['aabb','aabbbb','aabbb'],'aⁿbⁿ or aⁿb²ⁿ, n ≥ 1',view='branches'),'n>=1 and m in(n,2*n)')
ex('mirror','same-length','easy','Same length, any letters','comparing lengths needs only one stack symbol','Design a PDA for $\\{wcx \\mid w, x \\in \\{a, b\\}^*, \\; |w| = |x|\\}$.',
 [('The letters are not compared.','Push the same X for a and for b.'),('c says when to change.','Then pop one X for every letter.')],'One stack symbol is enough. A second symbol is needed only when the **letters** must agree.',
 M('p:a,ε/X>p p:b,ε/X>p p:c,ε/ε>m m:a,X/ε>m m:b,X/ε>m m:ε,Z/Z>f',['abcbb','aca','abca'],'w c x with |w| = |x|'),"w.count('c')==1 and w[len(w)//2]=='c' and len(w)%2==1",'abc',7)
ex('mirror','mirror-tail','medium','The mirror, and then anything','Z on top can mean that the rest is free','Design a PDA for $\\{wcx \\mid x \\text{ begins with } w^R\\}$ with $w, x \\in \\{a, b\\}^*$.',
 [('Match as usual after c.','Each letter must equal the top.'),('When Z shows, the condition is met.','Go to an accepting state that reads any letter.')],'Z on top means the job is done, not that the string is over.',
 M('p:a,ε/a>p p:b,ε/b>p p:c,ε/ε>m m:a,a/ε>m m:b,b/ε>m m:ε,Z/Z>f f:a,Z/Z>f f:b,Z/Z>f',['abcbab','acab','abcab'],'w c x where x begins with wᴿ'),"w.count('c')==1 and w.split('c')[1].startswith(w.split('c')[0][::-1])",'abc',6)
ex('mirror','free-middle','medium','A free block in the middle','a whole block can be the mark','Design a PDA for $\\{a^nb^ma^n \\mid n, m \\ge 1\\}$. Must it guess?',
 [('The outer blocks are a mirror.','Push X for each a and pop X for each a after the b’s.'),('The first b shows that the first half is over.','The b’s leave the stack alone.')],'No guess. The b’s are a **mark**, however many there are.',
 M('p:a,Z/XZ>p p:a,X/XX>p p:b,X/X>m m:b,X/X>m m:a,X/ε>q q:a,X/ε>q q:ε,Z/Z>f',['aabaa','abba','aaba'],'aⁿbᵐaⁿ'),"(c:=counts(w,'aba')) is not None and c[0]==c[2]>=1 and c[1]>=1")
ex('mirror','not-mirror','gate','Every string that is not a palindrome','to show that two things differ, guess one place','Design a PDA for all strings over {a, b} with $w \\ne w^R$.',
 [('One bad pair is enough.','Two places at the same distance from the two ends must differ.'),('Guess the first place, and count its distance.','Push X for each letter before it. Remember the letter in the state.'),('Skip some letters, then guess the partner.','It must be the other letter. After it, one letter for each X must follow.')],'The stack stores a **distance**, not the letters. “Not equal” is often easier than “equal”: guess one mistake.',
 M('p:a,ε/X>p p:b,ε/X>p p:a,ε/ε>A p:b,ε/ε>B A:a,ε/ε>A A:b,ε/ε>A B:a,ε/ε>B B:b,ε/ε>B A:b,ε/ε>q B:a,ε/ε>q q:a,X/ε>q q:b,X/ε>q q:ε,Z/Z>f',['abb','aabaaa','abba'],'strings that are not palindromes'),'w!=w[::-1]','ab',8)
ex('ends','one-more','easy','Exactly one a too many','test an exact difference by looking under the top','Accept $\\{a^{m+1}b^m \\mid m \\ge 0\\}$.',
 [('After matching, exactly one X must be left.','Pop one X without reading.'),('Now Z must show.','If X shows, there were more a’s left.')],'To test “exactly one”, take it away and look **under** it.',
 M('p:a,ε/X>p p:ε,ε/ε>q q:b,X/ε>q q:ε,X/ε>r r:ε,Z/Z>f',['aab','a','aaab'],'aᵐ⁺¹bᵐ'),'n==m+1')
ex('ends','near','medium','Nearly equal','a small tolerance is a few more endings','Accept $\\{a^nb^m \\mid |n - m| \\le 1\\}$.',
 [('Split it into three cases.','$n = m$, $n = m + 1$ and $m = n + 1$.'),('Give each case its own way out.','Z on top; one X above Z; one b more with Z on top.')],'Three endings after the same matching.',
 M('p:a,ε/X>p p:ε,ε/ε>q q:b,X/ε>q q:ε,X/ε>r r:ε,Z/Z>f q:ε,Z/Z>f q:b,Z/Z>f',['aab','abb','aaab'],'aⁿbᵐ with |n − m| ≤ 1'),'abs(n-m)<=1')
ex('ends','state-helps','medium','Equal, and an even number','a remainder goes into the state, the comparison into the stack','Accept $\\{a^nb^n \\mid n \\ge 2 \\text{ is even}\\}$.',
 [('“Even” needs one bit.','Let two states take turns while the a’s are read.'),('Equality needs the stack.','Only the second a of a pair may lead on to the b’s.')],'Conditions about remainders go into the **state**. The stack stays free for the comparison.',
 M('e:a,ε/X>o o:a,ε/X>q o:a,ε/X>e q:b,X/ε>q q:ε,Z/Z>f',['aabb','ab','aaaabbbb'],'aⁿbⁿ with n ≥ 2 even'),'n==m>=2 and n%2==0')
ex('ends','not-double','gate','Not twice as many','different endings work for a ratio too','Accept $\\{a^nb^m \\mid m \\ne 2n\\}$.',
 [('First build the machine for $m = 2n$.','Push XX for each a, pop X for each b.'),('Then keep the two unequal endings.','X left over means $m < 2n$. A b with Z on top means $m > 2n$.')],'“Not equal” always reuses the matching for “equal”.',
 M('p:a,ε/XX>p p:ε,ε/ε>q q:b,X/ε>q q:ε,X/X>f q:b,Z/Z>f f:b,Z/Z>f',['ab','abbb','abb'],'aⁿbᵐ with m ≠ 2n'),'m!=2*n')
ex('order','plus-one','easy','One a more, in any order','any order, with a fixed difference','Accept all strings with $\\#a = \\#b + 1$.',
 [('The stack holds the lead.','At the end the lead must be one A.'),('Look under it.','Pop A without reading, and check for Z.')],'The lead machine, with another ending.',
 M('p:a,Z/AZ>p p:a,A/AA>p p:a,B/ε>p p:b,Z/BZ>p p:b,B/BB>p p:b,A/ε>p p:ε,A/ε>r r:ε,Z/Z>f',['aba','baa','ab'],'one a more than b’s'),"w.count('a')==w.count('b')+1")
ex('order','must-lead','medium','When the order does matter','the order of the letters returns when one side may not lead','Change the lead machine so that it accepts balanced brackets.',
 [('A closing bracket may never be ahead.','Delete the moves that push a lead for “)”.'),('Then “)” with Z on top gets stuck.','Only “(” can lead.')],'Balanced = equal numbers **and** no beginning with more “)”. Two deleted moves say exactly that.',
 M('p:(,Z/XZ>p p:(,X/XX>p p:),X/ε>p p:ε,Z/Z>f',['(())()','())(','(()'],'balanced brackets'),"bal(w)",'()',9)
ex('order','two-kinds','gate','Two kinds of brackets','the stack must know which symbol is open, not only how many','Accept balanced strings over ( ) [ ]. Is one counter for each kind enough?',
 [('Test a string with equal numbers.','`([)]` has one pair of each kind, but the pairs cross.'),('So the order of the open brackets matters.','Push the bracket itself. A closing bracket must meet its own kind on top.')],'No. The stack must remember **which** bracket is open, not only how many.',
 M('p:(,ε/(>p p:[,ε/[>p p:),(/ε>p p:],[/ε>p p:ε,Z/Z>f',['([])[]','([)]','[()'],'balanced ( ) and [ ]'),"bal2(w)",'()[]',6)
ex('order','unequal','gate','Different numbers, any order','any order, and the lead must not be zero','Accept all strings with $\\#a \\ne \\#b$.',
 [('The stack shows who is ahead.','At the end, A or B must be on top.'),('Z on top means equal.','Give Z no way out.')],'Two endings: `ε, A/A` and `ε, B/B`.',
 M('p:a,Z/AZ>p p:a,A/AA>p p:a,B/ε>p p:b,Z/BZ>p p:b,B/BB>p p:b,A/ε>p p:ε,A/A>f p:ε,B/B>f',['aab','b','abba'],'different numbers of a’s and b’s'),"w.count('a')!=w.count('b')")
ex('blocks','free-c','easy','The third block is free','a block without a partner','Accept $\\{a^ib^ic^k \\mid i, k \\ge 1\\}$.',
 [('Only the first two blocks are linked.','Match them as always.'),('With Z on top, the c’s come.','Read them and leave the stack alone.')],'A free block needs a loop, not a counter.',
 M('p:a,Z/XZ>p p:a,X/XX>p p:b,X/ε>q q:b,X/ε>q q:c,Z/Z>f f:c,Z/Z>f',['aabbc','abccc','aabc'],'aⁱbⁱcᵏ'),"(c:=counts(w,'abc')) is not None and c[0]==c[1]>=1 and c[2]>=1",'abc',7)
ex('blocks','weighted','medium','Different prices','two letters that owe different amounts','Accept $\\{a^ib^jc^k \\mid k = 2i + j, \\; i, j \\ge 1\\}$.',
 [('Each a owes two c’s, each b owes one.','Push XX for a, X for b.'),('Every c pays one debt.','Pop X for each c.')],'The c’s do not care who made the debt.',
 M('p:a,ε/XX>p p:b,X/XX>q q:b,X/XX>q q:c,X/ε>r r:c,X/ε>r r:ε,Z/Z>f',['abccc','aabccccc','abcc'],'aⁱbʲcᵏ with k = 2i + j'),"(c:=counts(w,'abc')) is not None and c[0]>=1 and c[1]>=1 and c[2]==2*c[0]+c[1]",'abc',8)
ex('blocks','four','gate','Four blocks, one equation','crossing arcs are harmless when only a sum counts','Accept $\\{a^ib^jc^kd^l \\mid i + j = k + l\\}$.',
 [('Write all on one side.','$i + j - k - l = 0$: two blocks push, two blocks pop.'),('All debts are alike.','One symbol X is enough.')],'Arcs from a to c and from b to d would cross. But nobody asks for those pairs: only the **sum** counts.',
 M('p:a,ε/X>p p:ε,ε/ε>q q:b,ε/X>q q:ε,ε/ε>r r:c,X/ε>r r:ε,ε/ε>s s:d,X/ε>s s:ε,Z/Z>f',['abcd','aabccc','abbcd'],'aⁱbʲcᵏdˡ with i + j = k + l'),"(c:=counts(w,'abcd')) is not None and c[0]+c[1]==c[2]+c[3]",'abcd',6)
ex('blocks','inequality','gate','More than both together','an inequality between one block and two others','Accept $\\{a^ib^jc^k \\mid i > j + k\\}$.',
 [('b and c are paid from the same debts.','Push X for a, pop X for b and for c.'),('“More” means something is left.','Accept with X on top.')],'An equation tests for Z. An inequality tests for X.',
 M('p:a,ε/X>p p:ε,ε/ε>q q:b,X/ε>q q:ε,ε/ε>r r:c,X/ε>r r:ε,X/X>f',['aaabc','aab','aabc'],'aⁱbʲcᵏ with i > j + k'),"(c:=counts(w,'abc')) is not None and c[0]>c[1]+c[2]",'abc',7)
ex('or','first-letter','easy','An “or” without a guess','an “or” that the first letter decides','Accept $\\{a^nb^n\\} \\cup \\{b^na^n\\}$ with $n \\ge 1$.',
 [('Look at the first letter.','a means the first language, b the second.'),('So nothing has to be guessed.','A stack of A’s means the a’s came first, a stack of B’s means the b’s did.')],'“Or” needs a guess only when the beginnings look the same.',
 M('s:a,Z/AZ>p s:b,Z/BZ>p p:a,A/AA>p p:b,B/BB>p p:b,A/ε>q p:a,B/ε>q q:b,A/ε>q q:a,B/ε>q q:ε,Z/Z>f',['aabb','bbaa','abba'],'aⁿbⁿ or bⁿaⁿ'),"re.fullmatch('a+b+|b+a+',w) and w.count('a')==w.count('b')")
ex('or','unequal-pair','gate','One of two differences','a PDA for almost everything except aⁿbⁿcⁿ','Accept $\\{a^ib^jc^k \\mid i \\ne j \\text{ or } j \\ne k\\}$ with $i, j, k \\ge 1$. Which strings are left out?',
 [('Guess which pair is different.','Then use the two unequal endings for that pair, and let the other block pass. The figure shows the half for a and b.'),('Left out are the strings where neither pair differs.','$i = j$ and $j = k$.')],'It has a PDA. Only $a^nb^nc^n$ is left out, and that language has none. So CFLs are **not closed under complement**.',
 M('a:a,Z/XZ>a a:a,X/XX>a a:b,X/ε>b b:b,X/ε>b b:b,Z/Z>m m:b,Z/Z>m m:c,Z/Z>f b:c,X/X>f f:c,ε/ε>f',['abbc','aabc','aabbc'],'the half that guessed i ≠ j'),"(c:=counts(w,'abc')) is not None and min(c)>=1 and c[0]!=c[1]",'abc',8)
ex('or','and-after','medium','An “and” that works','an “and” that uses the stack twice in a row','Accept $\\{a^ib^jc^kd^l \\mid i = j \\text{ and } k = l\\}$ with all at least 1.',
 [('The first pair is finished before the second begins.','Match a with b until Z shows.'),('The stack is empty again.','Use it a second time for c and d.')],'“And” is a problem only when both rules need the stack **at the same time**.',
 M('a:a,Z/XZ>a a:a,X/XX>a a:b,X/ε>b b:b,X/ε>b b:c,Z/XZ>c c:c,X/XX>c c:d,X/ε>d d:d,X/ε>d d:ε,Z/Z>f',['abccdd','aabbcd','abcdd'],'aⁱbⁱcᵏdᵏ'),"(c:=counts(w,'abcd')) is not None and min(c)>=1 and c[0]==c[1] and c[2]==c[3]",'abcd',6)
# ── lesson 3 ──
G=lambda rules,tries:dict(grammar=rules,tries=tries)
ex('expand','regular','easy','A regular grammar works too','the method also covers regular grammars','Build the machine for S → aS | b and run `aab`.',
 [('Two rules and two letters.','`ε, S/aS`, `ε, S/b`, `a, a/ε`, `b, b/ε`'),('Write the stack, top first.','S, aS, S, aS, S, b, empty')],'Accepted after 6 moves. The stack never holds more than two symbols, as you expect for a regular language.',
 G('S -> aS | b',['aab','b','aa']),"re.fullmatch('a*b',w)")
ex('expand','two-trees','medium','Two trees, two runs','the number of parse trees is the number of accepting runs','S → SS | () generates `()()()`. How many accepting runs has the machine?',
 [('A run is a leftmost derivation.','And each parse tree has exactly one leftmost derivation.'),('Count the trees.','The first S splits off one pair or two pairs: 2 trees.')],'**2** runs. An ambiguous grammar gives a machine with several ways to accept the same string.',
 G('S -> SS | ()',['()()()','()()','(())']),"re.fullmatch('(\\\\(\\\\))+',w)",'()',8)
ex('expand','left-recursion','medium','A rule that starts with itself','a branch that never ends does no harm','E → E+a | a. On input `a+a`, can the machine expand forever?',
 [('The rule puts E on top again and reads nothing.','So one branch grows the stack without end.'),('Another branch stops in time.','E, E+a, a+a, and then three matches.')],'Yes, and it still **accepts**. Endless branches do no harm to a PDA. A real parser cannot guess, so there left recursion is removed.',
 G('E -> E+a | a',['a+a','a','a+']),"re.fullmatch('a(\\\\+a)*',w)",'a+',7)
ex('expand','greibach','gate','One move for each letter','expand and match in one move','In S → aSB | aB, B → b every right side starts with a letter. Can expand and match be done in one move?',
 [('The new top is a letter that must be read next anyway.','Read it at once and push only the rest.'),('Write the three moves.','`a, S/SB`, `a, S/B` and `b, B/ε`')],'Yes. A grammar in **Greibach form** gives one move for each rule, and a string of length $\\ell$ takes exactly $\\ell$ moves. No ε-moves are left.',
 M('q:a,S/SB>q q:a,S/B>q q:b,B/ε>q',['aabb','ab','aab'],'aⁿbⁿ with n ≥ 1',by='empty',bottom='S'),'n==m>=1')
ex('triple','one-state','easy','With one state it is easy','with one state, machine and grammar are the same thing','A machine has one state q, starts with X on the stack, and has the moves `a, X/XX` and `b, X/ε`. Write its grammar.',
 [('There is only one state, so only one name for X.','Write X for $[q\\,X\\,q]$.'),('One rule for each move.','X → aXX and X → b')],'X → aXX | b. With one state, a machine **is** a grammar written in another way.',
 dict(bricks='q:a,X/XX>q q:b,X/ε>q',tries=['abb','aabbb','b'],bottom='X'),"w.count('b')==w.count('a')+1 and all(w[:i].count('b')<=w[:i].count('a') for i in range(len(w)))")
ex('triple','bottom-rules','medium','The symbol at the bottom','the rules for the bottom symbol','In the machine of the figure, the moves on Z are `a, Z/XZ` from p to p and `ε, Z/ε` from q to q. Write the useful rules for Z.',
 [('The second move removes Z at once.','$[q\\,Z\\,q] \\to \\varepsilon$'),('After the first a, X must go, and then Z.','$[p\\,Z\\,q] \\to a\\,[p\\,X\\,q]\\,[q\\,Z\\,q]$')],'Two rules. With the two rules for X they give $a^nb^n$, and $[p\\,Z\\,q]$ is the start.',
 dict(bricks='p:a,Z/XZ>p p:a,X/XX>p p:b,X/ε>q q:b,X/ε>q q:ε,Z/ε>q',tries=['ab','aabb','aaabbb'],bottom='Z'),'n==m>=1')
ex('triple','three-symbols','gate','A push of three','how fast the number of rules grows with the push','A machine has 2 states and the move `a, Z/XXZ`. How many rules does this one move give? And with 3 states?',
 [('Three symbols must be removed, one after another.','Choose the state after each: three free choices.'),('Each choice has as many values as there are states.','$2^3$ and $3^3$')],'**8** and **27**. The exponent is the number of symbols **pushed**, not the number of new ones.',
 dict(bricks='p:a,Z/XXZ>p p:a,X/XXX>p p:b,X/ε>q q:b,X/ε>q q:ε,Z/ε>q',tries=['abb','aabbbb'],bottom='Z'),'n>=1 and m==2*n')
# ── lesson 4 ──
ex('power','dfa-inside','easy','A DFA in disguise','how a DFA is written as a DPDA','Turn the DFA for “an odd number of a’s” into a DPDA.',
 [('Keep the states and arrows.','Let every move see Z and put Z back.'),('Nothing else may move.','No ε-moves, so there is never a choice.')],'Every DFA becomes a DPDA in this way, so every regular language is a DCFL.',
 M('even:a,Z/Z>odd even:b,Z/Z>even odd:a,Z/Z>even odd:b,Z/Z>odd',['ab','aab','bab'],'an odd number of a’s',acc='odd'),"w.count('a')%2==1")
ex('power','unneeded-guess','medium','A guess that was not needed','removing a guess that the letters make unnecessary','A PDA pushes X for each a and may go to the matching state at any time without reading. Does its language $a^nb^n$, $n \\ge 1$, need a guess?',
 [('The machine guesses when the a’s end.','But the first b shows it.'),('Go to the matching state **on** the first b.','`b, X/ε` from p to q. No choice is left.')],'No. A machine that guesses proves nothing about the language. In the figure you see the version without a guess.',
 M('p:a,Z/XZ>p p:a,X/XX>p p:b,X/ε>q q:b,X/ε>q q:ε,Z/Z>f',['aabb','ab','aab'],'aⁿbⁿ with n ≥ 1'),'n==m>=1')
ex('power','complement','gate','Turn yes into no','exchange yes and no, and why a guess would break it','A DPDA accepts $\\{a^nb^m \\mid n \\ge m\\}$: it stores the a’s, pops for the b’s, and both states accept. Build one for **all other** strings over {a, b}.',
 [('First let every string be read to its end.','A b with Z on top, or an a after a b, has no move. Send it to a dead state that reads everything.'),('Then exchange accepting and other states.','Only “dead” accepts now.')],'It works because a DPDA has exactly **one** run. With a guess, a string may have a good run and a bad one, and the exchange fails.',
 M('p:a,Z/XZ>p p:a,X/XX>p p:b,X/ε>q q:b,X/ε>q p:b,Z/Z>dead q:b,Z/Z>dead q:a,X/X>dead q:a,Z/Z>dead dead:a,ε/ε>dead dead:b,ε/ε>dead',['abb','aba','aab'],'every string except aⁿbᵐ with n ≥ m',acc='dead'),"not(re.fullmatch('a*b*',w) and w.count('a')>=w.count('b'))")
ex('signal','zero-one','easy','The first 1 is the signal','two different letters are their own signal','Is $\\{0^n1^n \\mid n \\ge 1\\}$ a DCFL?',
 [('While 0s come, store.','There is nothing else to do.'),('The first 1 says: match now.','A 0 after it is an error.')],'Yes. Two blocks of different letters always carry their own signal.',
 M('p:0,Z/XZ>p p:0,X/XX>p p:1,X/ε>q q:1,X/ε>q q:ε,Z/Z>f',['0011','01','0010'],'0ⁿ1ⁿ with n ≥ 1'),"(c:=counts(w,'01')) is not None and c[0]==c[1]>=1",'01')
ex('signal','more-b','medium','More is allowed','a deterministic machine with a free end','Is $\\{a^nb^m \\mid m \\ge n \\ge 1\\}$ a DCFL?',
 [('Match b’s until Z shows.','Then the condition is met.'),('More b’s may follow.','A loop `b, Z/Z` reads them.')],'Yes. When Z shows, go to an accepting state and stay there.',
 M('p:a,Z/XZ>p p:a,X/XX>p p:b,X/ε>q q:b,X/ε>q q:ε,Z/Z>f f:b,Z/Z>f',['abb','aabb','aab'],'aⁿbᵐ with m ≥ n ≥ 1'),'m>=n>=1')
ex('signal','two-marks','medium','Two marks, two jobs','a signal in the middle that chooses the job','Is $\\{a^ncb^n\\} \\cup \\{a^ndb^m\\}$ with $n, m \\ge 1$ a DCFL? After d the number of b’s is free.',
 [('Before the mark, both parts look the same.','Store one X for each a, in case it is needed.'),('The mark tells which job to do.','After c, each b pops an X. After d, the b’s leave the stack alone.')],'Yes. The signal may come late, as long as it comes **before** the first different action.',
 M('p:a,Z/XZ>p p:a,X/XX>p p:c,X/X>o o:b,X/ε>o o:ε,Z/Z>f p:d,X/X>t t:b,X/X>free free:b,X/X>free',['aacbb','aadb','aacb'],'aⁿcbⁿ or aⁿdbᵐ',acc='f free'),"(m_:=re.fullmatch('(a+)([cd])(b+)',w)) is not None and (m_[2]=='d' or len(m_[3])==len(m_[1]))",'abcd',6)
ex('signal','no-mark','gate','The mark comes too late','a signal that comes after it is needed','Is $\\{a^nb^nc\\} \\cup \\{a^nb^{2n}d\\}$, $n \\ge 1$, a DCFL?',
 [('The mark is the **last** letter.','While the b’s are read, the machine does not know whether one or two b’s belong to each a.'),('Can the state keep both possibilities open?','No. After n b’s one possibility needs an empty stack, the other needs n more.')],'No. It is context-free, because a PDA may guess first. A mark at the end does not help a machine that reads from the left.',
 M('s:a,Z/XZ>o o:a,X/XX>o o:b,X/ε>q q:b,X/ε>q q:c,Z/Z>f s:a,Z/XXZ>t t:a,X/XXX>t t:b,X/ε>r r:b,X/ε>r r:d,Z/Z>f',['aabbc','abbd','abbc'],'aⁿbⁿc or aⁿb²ⁿd',view='branches'),"(m_:=re.fullmatch('(a+)(b+)([cd])',w)) is not None and len(m_[2])==len(m_[1])*(1 if m_[3]=='c' else 2)",'abcd',7)
R=lambda name,why:dict(ring=name,why=why)
ex('rings','ab-star','easy','It looks like matching','equal numbers can still be regular','Where does $\\{(ab)^n \\mid n \\ge 0\\}$ stand?',
 [('Each a is answered at once.','No count has to be kept: two states are enough.')],'It is **regular**. Equal numbers alone do not make a language hard; the distance between the partners does.',
 R('(ab)ⁿ',['Two states are enough: “a expected” and “b expected”.']))
ex('rings','plus-tail','medium','Matching, then a free block','joining two LL parts','Where does $\\{a^nb^nc^m \\mid n, m \\ge 0\\}$ stand?',
 [('It counts, so it is not regular.','Look for an LL grammar next.'),('Write one part after the other.','S → AC, A → aAb | ε, C → cC | ε. One letter always picks the rule.')],'It has an **LL(1)** grammar, so it is deterministic and unambiguous too.',
 R('aⁿbⁿcᵐ',['aⁿbⁿ needs counting.','S → AC, A → aAb | ε, C → cC | ε. The next letter picks the rule, so it is LL(1).']))
ex('rings','dangling','gate','More a’s than b’s','the “else” of programs: deterministic, but not LL','Where does $\\{a^nb^m \\mid n \\ge m \\ge 0\\}$ stand? It is the pattern of “if … else” in programs.',
 [('A DPDA is easy.','Push the a’s, pop for the b’s, accept with anything left.'),('An LL parser must decide at each a whether a b will answer it.','The answer may come after any number of letters, so no fixed $k$ is enough.')],'It is a **DCFL** with no LL($k$) grammar. That is why parsers treat “else” with a special rule.',
 R('aⁿbᵐ, n ≥ m',['It needs counting.','At each a, the parser must know whether a b will answer it. The answer can be any distance away.','Push the a’s, pop for the b’s, and accept with anything left over.']))
ex('rings','palindromes','gate','All palindromes','one tree for each string, and still a guess','Where do all palindromes over {a, b} stand?',
 [('No letter marks the middle.','So no DPDA accepts them.'),('But each palindrome is built in one way only: from outside to inside.','S → aSa | bSb | a | b | ε gives one tree for each string.')],'**Unambiguous, but not deterministic**, like $ww^R$.',
 R('palindromes',['A finite memory cannot store the first half.','Every LL language is deterministic, and the next step shows that this one is not.','No letter marks the middle, so the machine must guess it.','S → aSa | bSb | a | b | ε has one tree for each string.']))
ex('empty','last-letter','easy','A last letter saves it','a last letter works as an end mark','Can a DPDA accept $\\{a^nc \\mid n \\ge 0\\}$ by empty stack?',
 [('Does one string begin another?','No: c comes only at the end.'),('So the machine knows when to stop.','`a, Z/Z` and `c, Z/ε`')],'Yes. The c works as an end mark.',
 M('p:a,Z/Z>p p:c,Z/ε>p',['aac','c','aaca'],'aⁿc',by='empty'),"re.fullmatch('a*c',w)",'ac')
ex('empty','finite','medium','Even two strings can be too many','even a finite language can fail','Which can a DPDA accept by empty stack: {a, ab} or {aa, ab}?',
 [('`a` begins `ab`.','After `a` the stack must be empty, and then b cannot be read.'),('`aa` and `ab` have the same length.','Neither begins the other. Empty the stack after the second letter.')],'Only {aa, ab}. So a DPDA with empty stack fails even on some **finite** languages.',
 M('p:a,Z/Z>q q:a,Z/ε>q q:b,Z/ε>q',['aa','ab','a'],'aa and ab',by='empty'),"w in('aa','ab')")
ex('empty','closed-last','gate','Closed at the last letter','two bracket languages, one possible and one not','Accept by empty stack, without guessing: (a) all balanced strings except ε, (b) those where the first bracket closes at the very end.',
 [('(a) `()` begins `()()`, and both are balanced.','So (a) is impossible.'),('(b) The depth is 0 only after the last letter.','So no string begins another. Pop the last symbol together with the last bracket.')],'Only (b). In the figure the symbol 1 is the first bracket. When it is popped, the stack is empty.',
 M('p:(,Z/1>q q:(,1/X1>q q:(,X/XX>q q:),X/ε>q q:),1/ε>q',['(())','(()())','()()'],'balanced, first bracket closed at the end',by='empty'),"bal(w) and len(w)>0 and all(w[:i].count('(')>w[:i].count(')') for i in range(1,len(w)))",'()',10)
