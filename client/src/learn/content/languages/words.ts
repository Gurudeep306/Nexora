/**
 * The words of the course, each with its meaning in one simple line, in
 * English and in Hindi. The first time a page uses one of the `forms`, it is
 * underlined, and a tap shows the line. One list for every stop: a new term
 * goes here, never on a page.
 *
 * `forms` are the ways a page writes it, in small letters. Leave out a form
 * that is also an everyday word ("set", "pass", "call", "type"), or write
 * enough of it to be sure ("each pass", "the stack"). Leave out a word that
 * every page has ("program"): a line under it everywhere says nothing.
 */
export interface CourseWord {
  term: string
  forms: string[]
  /** At most 20 words, and no other hard word in them. */
  en: string
  hi: string
}

export const WORDS: CourseWord[] = [
  { term: 'CPU', forms: ['cpu'], en: 'The part of the computer that carries out the instructions.', hi: 'कंप्यूटर का वह हिस्सा जो निर्देशों को पूरा करता है।' },
  { term: 'compiler', forms: ['compiler', 'compilers'], en: 'A program that turns your code into something the computer can run, and points out mistakes first.', hi: 'वह प्रोग्राम जो आपके कोड को कंप्यूटर के चलाने लायक बनाता है और पहले ही ग़लतियाँ बता देता है।' },
  { term: 'comment', forms: ['comment mark'], en: 'A note in the code for people. The computer skips it.', hi: 'कोड में लोगों के लिए लिखी बात। कंप्यूटर इसे छोड़ देता है।' },
  { term: 'variable', forms: ['variable', 'variables'], en: 'A name for a value, so the program can use it again or change it.', hi: 'किसी मान को दिया गया नाम, ताकि प्रोग्राम उसे फिर से इस्तेमाल कर सके या बदल सके।' },
  { term: 'value', forms: ['a value', 'the value', 'every value', 'values'], en: 'One piece of information, such as 7 or "Pune".', hi: 'जानकारी का एक टुकड़ा, जैसे 7 या "Pune"।' },
  { term: 'string', forms: ['string', 'strings'], en: 'Text inside a program, such as a name or a message.', hi: 'प्रोग्राम के अंदर का टेक्स्ट, जैसे कोई नाम या संदेश।' },
  { term: 'character', forms: ['character', 'characters'], en: 'One letter, digit, space or sign in a text.', hi: 'टेक्स्ट का एक अक्षर, अंक, ख़ाली जगह या चिह्न।' },
  { term: 'newline', forms: ['newline', 'newlines'], en: 'The invisible character that ends a line and starts the next.', hi: 'वह अदृश्य चिह्न जो एक लाइन ख़त्म करके अगली शुरू करता है।' },
  { term: 'bit', forms: ['bit', 'bits'], en: 'The smallest piece of data: a 0 or a 1.', hi: 'डेटा का सबसे छोटा टुकड़ा: 0 या 1।' },
  { term: 'byte', forms: ['byte', 'bytes'], en: 'Eight bits together. It can hold a number from 0 to 255.', hi: 'आठ बिट एक साथ। इसमें 0 से 255 तक की संख्या आती है।' },
  { term: 'input', forms: ['input'], en: 'What a program reads, for example what someone types.', hi: 'जो प्रोग्राम पढ़ता है, जैसे किसी का टाइप किया हुआ।' },
  { term: 'judge', forms: ['a judge', 'the judge'], en: 'A program that runs your code on tests and compares what it prints.', hi: 'वह प्रोग्राम जो आपके कोड को टेस्ट पर चलाकर उसका जवाब मिलाता है।' },
  { term: 'condition', forms: ['condition', 'conditions'], en: 'A question in the code whose answer is true or false.', hi: 'कोड में एक सवाल, जिसका जवाब सही या ग़लत होता है।' },
  { term: 'loop', forms: ['loop', 'loops'], en: 'Code that runs again and again until something says stop.', hi: 'वह कोड जो बार-बार चलता है, जब तक रुकने की बारी न आए।' },
  { term: 'body', forms: ['the body', 'body'], en: 'The lines inside a loop or a function.', hi: 'लूप या फ़ंक्शन के अंदर की लाइनें।' },
  { term: 'pass', forms: ['every pass', 'each pass', 'one pass'], en: 'One trip through the body of a loop.', hi: 'लूप के अंदर की लाइनों का एक चक्कर।' },
  { term: 'list', forms: ['list', 'lists'], en: 'Many values in a row, under one name.', hi: 'एक ही नाम के नीचे, कतार में रखे कई मान।' },
  { term: 'position', forms: ['position', 'positions'], en: 'The place of an item in a list. Counting starts at 0.', hi: 'सूची में किसी चीज़ की जगह। गिनती 0 से शुरू होती है।' },
  { term: 'capacity', forms: ['capacity'], en: 'How many items fit before the list has to move to a bigger place.', hi: 'सूची में कितनी चीज़ें आ सकती हैं, इससे पहले कि उसे बड़ी जगह लेनी पड़े।' },
  { term: 'grid', forms: ['grid', 'grids'], en: 'Values in rows and columns, like a table.', hi: 'पंक्तियों और कॉलम में रखे मान, जैसे कोई टेबल।' },
  { term: 'map', forms: ['the map', 'a map', 'maps'], en: 'Pairs of a key and a value. You give the key and get the value.', hi: 'चाबी और मान के जोड़े। चाबी दीजिए, मान मिल जाता है।' },
  { term: 'key', forms: ['the key', 'a key', 'keys'], en: 'What you look something up by, such as a name in a phone book.', hi: 'जिससे आप कुछ ढूँढते हैं, जैसे फ़ोन बुक में नाम।' },
  { term: 'set', forms: ['a set', 'the set', 'sets'], en: 'Values with no order, each one kept only once.', hi: 'बिना क्रम के रखे मान, हर एक सिर्फ़ एक बार।' },
  { term: 'hash', forms: ['hash', 'hashes'], en: 'A number worked out from a key. It says where to look.', hi: 'चाबी से निकाली गई संख्या। वह बताती है कि कहाँ ढूँढना है।' },
  { term: 'bucket', forms: ['bucket', 'buckets'], en: 'One of the numbered places where a map keeps its pairs.', hi: 'नंबर वाली जगहों में से एक, जहाँ मैप अपने जोड़े रखता है।' },
  { term: 'collision', forms: ['collision', 'collisions'], en: 'Two different keys that land in the same place.', hi: 'दो अलग चाबियाँ, जो एक ही जगह पहुँच जाती हैं।' },
  { term: 'field', forms: ['a field', 'the field', 'fields'], en: 'One named part of a record, such as the price of an item.', hi: 'रिकॉर्ड का एक नाम वाला हिस्सा, जैसे किसी चीज़ की क़ीमत।' },
  { term: 'slice', forms: ['a slice', 'the slice', 'slices'], en: 'A part of a list or a text, from one position up to another.', hi: 'सूची या टेक्स्ट का एक हिस्सा, एक जगह से दूसरी जगह तक।' },
  { term: 'iterator', forms: ['iterator', 'iterators'], en: 'Something that hands you the next value each time you ask.', hi: 'वह चीज़ जो हर बार माँगने पर अगला मान देती है।' },
  { term: 'generator', forms: ['generator', 'generators'], en: 'A function that hands out values one at a time and waits in between.', hi: 'वह फ़ंक्शन जो एक-एक करके मान देता है और बीच में रुका रहता है।' },
  { term: 'lazy', forms: ['lazy'], en: 'Works out a value only when someone asks for it.', hi: 'मान तभी निकालता है, जब कोई उसे माँगे।' },
  { term: 'eager', forms: ['eager'], en: 'Works out every value at once, before anyone asks.', hi: 'किसी के माँगने से पहले ही सारे मान एक साथ निकाल लेता है।' },
  { term: 'sequence', forms: ['sequence', 'sequences'], en: 'Values that come one after another, in a fixed order.', hi: 'एक तय क्रम में, एक के बाद एक आने वाले मान।' },
  { term: 'function', forms: ['function', 'functions'], en: 'A piece of code with a name. You run it by using the name.', hi: 'नाम वाला कोड का टुकड़ा। नाम लिखने पर वह चलता है।' },
  { term: 'call', forms: ['a call', 'every call', 'the call', 'calls'], en: 'Running a function by its name, from another place in the code.', hi: 'कोड की किसी और जगह से फ़ंक्शन को उसके नाम से चलाना।' },
  { term: 'parameter', forms: ['parameter', 'parameters'], en: 'A name in a function for a value it will be given.', hi: 'फ़ंक्शन में उस मान का नाम, जो उसे दिया जाएगा।' },
  { term: 'argument', forms: ['argument', 'arguments'], en: 'The value you give to a function when you call it.', hi: 'वह मान जो आप फ़ंक्शन को चलाते समय देते हैं।' },
  { term: 'scope', forms: ['scope', 'scopes'], en: 'The part of the code where a name can be used.', hi: 'कोड का वह हिस्सा जहाँ कोई नाम काम करता है।' },
  { term: 'recursion', forms: ['recursion'], en: 'A function that calls itself, each time on something smaller.', hi: 'फ़ंक्शन का ख़ुद को चलाना, हर बार किसी छोटी चीज़ पर।' },
  { term: 'frame', forms: ['frame', 'frames'], en: 'The place where one call keeps its own variables while it runs.', hi: 'वह जगह जहाँ एक कॉल चलते समय अपने वेरिएबल रखती है।' },
  { term: 'memory', forms: ['memory'], en: 'Where a program keeps its values while it runs.', hi: 'जहाँ प्रोग्राम चलते समय अपने मान रखता है।' },
  { term: 'stack', forms: ['the stack', 'stack'], en: 'Memory for calls in progress. The newest is on top and leaves first.', hi: 'चल रही कॉल की मेमोरी। सबसे नई ऊपर रहती है और पहले जाती है।' },
  { term: 'heap', forms: ['the heap', 'heap'], en: 'Memory for values that must live longer than one call.', hi: 'उन मानों की मेमोरी, जिन्हें एक कॉल के बाद भी रहना है।' },
  { term: 'pointer', forms: ['pointer', 'pointers'], en: 'A value that says where another value is.', hi: 'वह मान जो बताता है कि दूसरा मान कहाँ रखा है।' },
  { term: 'reference', forms: ['reference', 'references'], en: 'A second way to reach the same value, not a copy of it.', hi: 'उसी मान तक पहुँचने का दूसरा रास्ता, उसकी नक़ल नहीं।' },
  { term: 'exception', forms: ['exception', 'exceptions'], en: 'An error that leaves the normal path at once and looks for someone who handles it.', hi: 'वह ग़लती जो सामान्य रास्ता तुरंत छोड़ देती है और उसे ढूँढती है जो उसे सँभाले।' },
  { term: 'module', forms: ['module', 'modules'], en: 'A file of code that other files can use.', hi: 'कोड की एक फ़ाइल, जिसे दूसरी फ़ाइलें इस्तेमाल कर सकती हैं।' },
  { term: 'package', forms: ['package', 'packages'], en: 'Code from other people, ready to be added to your program.', hi: 'दूसरों का लिखा कोड, जिसे आप अपने प्रोग्राम में जोड़ सकते हैं।' },
]
