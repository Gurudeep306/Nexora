// Prints "<fact>\t<result>" for every fact in compare-data.ts that a run can show.
package main

import (
	"fmt"
	"slices"
	"strings"
)

func out(k string, v any) { fmt.Printf("%s\t%v\n", k, v) }
func all(k string, v []int) { out(k, strings.Trim(fmt.Sprint(v), "[]")) }
func stops(k string, f func() any) {
	defer func() {
		if recover() != nil {
			out(k, "stops with an error")
		}
	}()
	out(k, f())
}
func add(a, b int) int {
	return a + b
}
func two(a, b int) (int, int) {
	return a, b
}
func change(n int) {
	n = 9
	_ = n
}
func fact(n int) int {
	if n == 0 {
		return 1
	}
	return n * fact(n - 1)
}
func depth(n int) int {
	if n == 0 {
		return 0
	}
	return 1 + depth(n-1)
}

func main() {
	var n int
	fmt.Scan(&n)
	out("readnum", n)
	fmt.Print("print\t")
	fmt.Println("Hi")
	{
		x := 5
		out("make", x)
		x = 6
		out("change", x)
	}
	out("divide", 7 / 2)
	out("remainder", -7 % 3)
	{
		x := 2147483647
		out("overflow", x + 1)
		s := "नमस्ते"
		out("length", len(s))
		a, b := "ab", "cd"
		out("join", a + b)
	}
	{
		x := 3.14159
		fmt.Print("decimals\t")
		fmt.Printf("%.2f\n", x)
		a, b := true, false
		out("and", a && b)
	}
	{
		a, b := strings.Join([]string{"h", "i"}, ""), strings.Join([]string{"h", "i"}, "")
		out("sametext", a == b)
		x := 2
		if x > 5 {
			out("chain", "first")
		} else if x > 1 {
			out("chain", "second")
		}
		ran := 0
		switch 1 {
		case 1:
			ran++
		case 2:
			ran++
		}
		if ran == 2 {
			out("fall", "runs both cases")
		} else {
			out("fall", "runs one case")
		}
	}
	{
		r := []int{}
		for i := range 3 {
			r = append(r, i)
		}
		all("count", r)
		r = nil
		x := 2
		for x > 0 {
			r = append(r, x)
			x--
		}
		all("while", r)
		r = nil
		a := []int{5, 6}
		for v := range a {
			r = append(r, v)
		}
		all("walk", r)
	}
	out("define", add(2, 3))
	{
		a, b := two(1, 2)
		all("two", []int{a, b})
		x := 1
		if n > 0 {
			x := 2
			_ = x
		}
		out("shadow", x)
	}
	{
		a := []int{1, 2}
		var b []int
		b = a
		b[0] = 9
		if a[0] == 9 {
			out("alias", "yes, it is one list")
		} else {
			out("alias", "no, b is a copy")
		}
		m := 1
		change(m)
		out("param", m)
	}
	out("self", fact(5))
	out("deep", depth(5000))
	{
		f := func(x int) int { return x + 1 }
		out("anon", f(2))
		fs := []func() int{}
		for i := range 3 {
			fs = append(fs, func() int { return i })
		}
		r := []int{}
		for _, g := range fs {
			r = append(r, g())
		}
		all("remember", r)
	}
	{
		a := []int{1, 2}
		a = append(a, 3)
		all("add", a)
		i := 9
		stops("past", func() any { return a[i] })
		s := "hello"
		out("slice", s[1:3])
	}
	{
		m := map[string]int{}
		m["a"] = 1
		out("put", m["a"])
		out("missing", m["z"])
		a := []int{10, 9, 1}
		slices.Sort(a)
		all("sort", a)
	}
}
