import { prog } from '../../../prog'
import type { CheckPack } from '../../shape'

const pack: CheckPack = {
  lang: 'go',
  starter: prog`
package main

import "fmt"

func main() {
	var n int
	fmt.Scan(&n)
	for i := 0; i < n; i++ {
		var name string
		var kilos int
		fmt.Scan(&name, &kilos)
	}

	fmt.Println("Total: 0 kg")
	fmt.Println("Parcels:")
}
`,
  idioms: {
    load: '`make([]Parcel, n)` gives n empty parcels at once, ready to be filled.',
    heaviest: 'A struct is handed back as a copy, with all of its fields.',
    scans: '`iota` numbers the states. To change the parcel in the list, hand over `&parcels[i]`.',
    tomorrow: 'The `p` of a `range` loop is a copy already. Changing it leaves the list alone.',
    rises: '`make([]int, len(days))` starts with zeros, so the first day is done.',
    credit: 'With a map you would need a second list for the order. Go’s maps have none.',
  },
  tasks: {
    rises: { starter: prog`
package main

import "fmt"

func show(numbers []int) {
	for i, x := range numbers {
		if i > 0 {
			fmt.Print(" ")
		}
		fmt.Print(x)
	}
	fmt.Println()
}

func main() {
	days := []int{}
	for {
		var day int
		if _, err := fmt.Scan(&day); err != nil {
			break
		}
		days = append(days, day)
	}

	show(days)
}
` },
    credit: { starter: prog`
package main

import "fmt"

func main() {
	var n int
	fmt.Scan(&n)
	for i := 0; i < n; i++ {
		var name string
		var amount int
		fmt.Scan(&name, &amount)
		fmt.Println(name, amount)
	}
}
` },
  },
  questions: {
    names: { code: 'a := []int{{=p}, {=q}}\nb := a\nc := []int{a[0], a[1]}\nb[1] = {=k}\nc[0] = 50\nfmt.Println(a[0] + a[1])' },
    turn: { top: 'type Room struct{ w, h int }\n\nfunc turn(r Room) Room {\n	return Room{r.h, r.w}\n}', code: 'r := Room{{=w}, {=h}}\nfmt.Println(turn(r).w, r.w)' },
    order: { top: 'func count(n int) {\n	if n == 0 {\n		return\n	}\n	count(n - 1)\n	fmt.Print(n, " ")\n}', code: 'count({=n})' },
    bigger: { top: 'type Room struct{ w, h int }\n\nfunc bigger(a, b Room) Room {\n	if b.w*b.h > a.w*a.w {\n		return b\n	}\n	return a\n}', code: 'r := bigger(Room{{=aw}, {=ah}}, Room{{=bw}, {=bh}})\nfmt.Println(r.w, r.h)', line: 4, fix: '	if b.w*b.h > a.w*a.h {', why: 'For the second room it takes width times height, for the first width times width.' },
    kept: { code: 'kept := []int{}\nfor i := 1; i <= {=n}; i++ {\n	kept = append(kept, i)\n	if len(kept) > {=k} {\n		kept = kept[1:]\n	}\n}\nfor _, x := range kept {\n	fmt.Print(x, " ")\n}' },
    light: { top: 'type Light int\n\nconst (\n	Red Light = iota\n	Green\n	Yellow\n)\n\nfunc seconds(light Light) int {\n	switch light {\n	case Red:\n		return {=r}\n	case Green:\n		return {=g}\n	default:\n		return {=y}\n	}\n}', code: 'total := 0\nfor _, light := range []Light{Red, Yellow, Red} {\n	total += seconds(light)\n}\nfmt.Println(total)' },
    untouched: { code: 'a := []int{{=p}, 1}\nb := a\nb[0] = 99\nfmt.Println(a[0])', line: 2, fix: 'b := append([]int{}, a...)', why: '`b := a` leads to the same numbers. A copy needs a list of its own, as `slices.Clone(a)` makes.' },
    good: { top: 'type Student struct {\n	name string\n	mark int\n}', code: 'students := []Student{{"Asha", 80}, {"Ravi", 74}, {"Meena", 91}}\nfor _, s := range students {\n	if s.mark > {=m} {\n		fmt.Print(s.name, " ")\n	}\n}' },
    blocks: { top: 'func pair(n int) []int {\n	return []int{n, n}\n}', code: 's := pair({=a})\nt := pair({=a})\ns[0] = {=k}\nfmt.Println(s[0] + t[0])' },
    again: { top: 'type Student struct {\n	name string\n	mark int\n}', code: 's := Student{"Asha", {=m}}\nt := s\nt.mark = {=k}\nfmt.Println(s.mark)', forms: [{ out: '82', wrong: { '95': '`t = s` copies the fields here. The 95 goes into `t` only.', '177': 'Nothing is added. The 95 takes the place of the 82 in `t`.' }, why: '`t` is a second record with fields of its own. `s` keeps its 82.' }, { out: '60', wrong: { '75': '`t = s` copies the fields here. The 75 goes into `t` only.', '135': 'Nothing is added. The 75 takes the place of the 60 in `t`.' }, why: '`t` is a second record with fields of its own. `s` keeps its 60.' }] },
  },
}
export default pack
