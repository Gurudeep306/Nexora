import type { PackSolutions } from '../../pack'
import { prog } from '../../prog'

const solutions: PackSolutions = {
  total: prog`
package main

import "fmt"

func total(amounts []int) int {
	sum := 0
	for _, amount := range amounts {
		sum += amount
	}
	return sum
}

func main() {
	amounts := []int{}
	for {
		var command, name string
		var amount int
		if _, err := fmt.Scan(&command); err != nil {
			break
		}
		fmt.Scan(&name, &amount)
		amounts = append(amounts, amount)
	}
	fmt.Println("total", total(amounts))
}
`,
  refuse: prog`
package main

import "fmt"

func total(amounts []int) int {
	sum := 0
	for _, amount := range amounts {
		sum += amount
	}
	return sum
}

func main() {
	amounts := []int{}
	for {
		var command, name string
		var amount int
		if _, err := fmt.Scan(&command); err != nil {
			break
		}
		fmt.Scan(&name, &amount)
		if amount < 1 {
			fmt.Println("refused", amount)
			continue
		}
		amounts = append(amounts, amount)
	}
	fmt.Println("total", total(amounts))
}
`,
  undo: prog`
package main

import "fmt"

func total(amounts []int) int {
	sum := 0
	for _, amount := range amounts {
		sum += amount
	}
	return sum
}

func main() {
	amounts := []int{}
	for {
		var command, name string
		var amount int
		if _, err := fmt.Scan(&command); err != nil {
			break
		}
		if command == "undo" {
			if len(amounts) > 0 {
				amounts = amounts[:len(amounts)-1]
			}
			continue
		}
		fmt.Scan(&name, &amount)
		if amount < 1 {
			fmt.Println("refused", amount)
			continue
		}
		amounts = append(amounts, amount)
	}
	fmt.Println("total", total(amounts))
}
`,
  groups: prog`
package main

import "fmt"

func total(amounts []int) int {
	sum := 0
	for _, amount := range amounts {
		sum += amount
	}
	return sum
}

// byCategory adds up each category, and keeps the order they came in.
func byCategory(names []string, amounts []int) ([]string, map[string]int) {
	order := []string{}
	sums := map[string]int{}
	for i, name := range names {
		if sums[name] == 0 {
			order = append(order, name)
		}
		sums[name] += amounts[i]
	}
	return order, sums
}

func main() {
	names := []string{}
	amounts := []int{}
	for {
		var command, name string
		var amount int
		if _, err := fmt.Scan(&command); err != nil {
			break
		}
		if command == "undo" {
			if len(amounts) > 0 {
				names = names[:len(names)-1]
				amounts = amounts[:len(amounts)-1]
			}
			continue
		}
		fmt.Scan(&name, &amount)
		if amount < 1 {
			fmt.Println("refused", amount)
			continue
		}
		names = append(names, name)
		amounts = append(amounts, amount)
	}

	order, sums := byCategory(names, amounts)
	for _, category := range order {
		fmt.Println(category, sums[category])
	}
	fmt.Println("total", total(amounts))
}
`,
  order: prog`
package main

import (
	"fmt"
	"sort"
)

func total(amounts []int) int {
	sum := 0
	for _, amount := range amounts {
		sum += amount
	}
	return sum
}

// byCategory adds up each category, and keeps the order they came in.
func byCategory(names []string, amounts []int) ([]string, map[string]int) {
	order := []string{}
	sums := map[string]int{}
	for i, name := range names {
		if sums[name] == 0 {
			order = append(order, name)
		}
		sums[name] += amounts[i]
	}
	return order, sums
}

func main() {
	names := []string{}
	amounts := []int{}
	for {
		var command, name string
		var amount int
		if _, err := fmt.Scan(&command); err != nil {
			break
		}
		if command == "undo" {
			if len(amounts) > 0 {
				names = names[:len(names)-1]
				amounts = amounts[:len(amounts)-1]
			}
			continue
		}
		fmt.Scan(&name, &amount)
		if amount < 1 {
			fmt.Println("refused", amount)
			continue
		}
		names = append(names, name)
		amounts = append(amounts, amount)
	}

	order, sums := byCategory(names, amounts)
	sort.SliceStable(order, func(i, j int) bool { return sums[order[i]] > sums[order[j]] })
	for _, category := range order {
		fmt.Println(category, sums[category])
	}
	fmt.Println("total", total(amounts))
}
`,
  limits: prog`
package main

import (
	"fmt"
	"sort"
)

func total(amounts []int) int {
	sum := 0
	for _, amount := range amounts {
		sum += amount
	}
	return sum
}

// byCategory adds up each category, and keeps the order they came in.
func byCategory(names []string, amounts []int) ([]string, map[string]int) {
	order := []string{}
	sums := map[string]int{}
	for i, name := range names {
		if sums[name] == 0 {
			order = append(order, name)
		}
		sums[name] += amounts[i]
	}
	return order, sums
}

func main() {
	names := []string{}
	amounts := []int{}
	limits := map[string]int{}
	for {
		var command, name string
		var amount int
		if _, err := fmt.Scan(&command); err != nil {
			break
		}
		if command == "undo" {
			if len(amounts) > 0 {
				names = names[:len(names)-1]
				amounts = amounts[:len(amounts)-1]
			}
			continue
		}
		fmt.Scan(&name, &amount)
		if command == "limit" {
			limits[name] = amount
			continue
		}
		if amount < 1 {
			fmt.Println("refused", amount)
			continue
		}
		names = append(names, name)
		amounts = append(amounts, amount)
	}

	order, sums := byCategory(names, amounts)
	sort.SliceStable(order, func(i, j int) bool { return sums[order[i]] > sums[order[j]] })
	for _, category := range order {
		fmt.Print(category, " ", sums[category])
		if limit, set := limits[category]; set && sums[category] > limit {
			fmt.Print(" over by ", sums[category]-limit)
		}
		fmt.Println()
	}
	fmt.Println("total", total(amounts))
}
`,
  count: prog`
package main

import (
	"bufio"
	"fmt"
	"os"
	"strings"
)

func main() {
	in := bufio.NewScanner(os.Stdin)
	lines := 0
	words := 0
	for in.Scan() {
		lines++
		words += len(strings.Fields(in.Text()))
	}

	fmt.Println("lines", lines)
	fmt.Println("words", words)
}
`,
  clean: prog`
package main

import (
	"bufio"
	"fmt"
	"os"
	"strings"
)

func clean(word string) string {
	return strings.Map(func(c rune) rune {
		if c < 'a' || c > 'z' {
			return -1 // dropped
		}
		return c
	}, strings.ToLower(word))
}

func wordsOf(line string) []string {
	words := []string{}
	for _, word := range strings.Fields(line) {
		if word = clean(word); word != "" {
			words = append(words, word)
		}
	}
	return words
}

func main() {
	in := bufio.NewScanner(os.Stdin)
	lines := 0
	words := 0
	counts := map[string]int{}
	for in.Scan() {
		lines++
		for _, word := range wordsOf(in.Text()) {
			words++
			counts[word]++
		}
	}

	fmt.Println("lines", lines)
	fmt.Println("words", words)
	fmt.Println("different", len(counts))
}
`,
  top: prog`
package main

import (
	"bufio"
	"fmt"
	"os"
	"sort"
	"strings"
)

func clean(word string) string {
	return strings.Map(func(c rune) rune {
		if c < 'a' || c > 'z' {
			return -1 // dropped
		}
		return c
	}, strings.ToLower(word))
}

func wordsOf(line string) []string {
	words := []string{}
	for _, word := range strings.Fields(line) {
		if word = clean(word); word != "" {
			words = append(words, word)
		}
	}
	return words
}

const top = 3

func mostUsed(counts map[string]int) []string {
	names := []string{}
	for word := range counts {
		names = append(names, word)
	}
	sort.Slice(names, func(i, j int) bool {
		a, b := names[i], names[j]
		if counts[a] != counts[b] {
			return counts[a] > counts[b]
		}
		return a < b
	})
	return names[:min(top, len(names))]
}

func main() {
	in := bufio.NewScanner(os.Stdin)
	lines := 0
	words := 0
	counts := map[string]int{}
	for in.Scan() {
		lines++
		for _, word := range wordsOf(in.Text()) {
			words++
			counts[word]++
		}
	}

	fmt.Println("lines", lines)
	fmt.Println("words", words)
	fmt.Println("different", len(counts))
	for _, word := range mostUsed(counts) {
		fmt.Println(word, counts[word])
	}
}
`,
  ignore: prog`
package main

import (
	"bufio"
	"fmt"
	"os"
	"sort"
	"strings"
)

func clean(word string) string {
	return strings.Map(func(c rune) rune {
		if c < 'a' || c > 'z' {
			return -1 // dropped
		}
		return c
	}, strings.ToLower(word))
}

func wordsOf(line string) []string {
	words := []string{}
	for _, word := range strings.Fields(line) {
		if word = clean(word); word != "" {
			words = append(words, word)
		}
	}
	return words
}

const top = 3

func mostUsed(counts map[string]int, ignored map[string]bool) []string {
	names := []string{}
	for word := range counts {
		if !ignored[word] {
			names = append(names, word)
		}
	}
	sort.Slice(names, func(i, j int) bool {
		a, b := names[i], names[j]
		if counts[a] != counts[b] {
			return counts[a] > counts[b]
		}
		return a < b
	})
	return names[:min(top, len(names))]
}

func main() {
	in := bufio.NewScanner(os.Stdin)
	in.Scan()
	ignored := map[string]bool{}
	for _, word := range wordsOf(in.Text()) {
		ignored[word] = true
	}
	lines := 0
	words := 0
	counts := map[string]int{}
	for in.Scan() {
		lines++
		for _, word := range wordsOf(in.Text()) {
			words++
			counts[word]++
		}
	}

	fmt.Println("lines", lines)
	fmt.Println("words", words)
	fmt.Println("different", len(counts))
	for _, word := range mostUsed(counts, ignored) {
		fmt.Println(word, counts[word])
	}
}
`,
  where: prog`
package main

import (
	"bufio"
	"fmt"
	"os"
	"sort"
	"strings"
)

func clean(word string) string {
	return strings.Map(func(c rune) rune {
		if c < 'a' || c > 'z' {
			return -1 // dropped
		}
		return c
	}, strings.ToLower(word))
}

func wordsOf(line string) []string {
	words := []string{}
	for _, word := range strings.Fields(line) {
		if word = clean(word); word != "" {
			words = append(words, word)
		}
	}
	return words
}

const top = 3

func mostUsed(counts map[string]int, ignored map[string]bool) []string {
	names := []string{}
	for word := range counts {
		if !ignored[word] {
			names = append(names, word)
		}
	}
	sort.Slice(names, func(i, j int) bool {
		a, b := names[i], names[j]
		if counts[a] != counts[b] {
			return counts[a] > counts[b]
		}
		return a < b
	})
	return names[:min(top, len(names))]
}

func main() {
	in := bufio.NewScanner(os.Stdin)
	in.Scan()
	ignored := map[string]bool{}
	for _, word := range wordsOf(in.Text()) {
		ignored[word] = true
	}
	lines := 0
	words := 0
	counts := map[string]int{}
	foundOn := map[string][]int{}
	for in.Scan() {
		lines++
		for _, word := range wordsOf(in.Text()) {
			words++
			counts[word]++
			on := foundOn[word]
			if len(on) == 0 || on[len(on)-1] != lines {
				foundOn[word] = append(on, lines)
			}
		}
	}

	fmt.Println("lines", lines)
	fmt.Println("words", words)
	fmt.Println("different", len(counts))
	for _, word := range mostUsed(counts, ignored) {
		fmt.Print(word, " ", counts[word], ":")
		for _, number := range foundOn[word] {
			fmt.Print(" ", number)
		}
		fmt.Println()
	}
}
`,
  lengths: prog`
package main

import (
	"bufio"
	"fmt"
	"os"
	"sort"
	"strings"
)

func clean(word string) string {
	return strings.Map(func(c rune) rune {
		if c < 'a' || c > 'z' {
			return -1 // dropped
		}
		return c
	}, strings.ToLower(word))
}

func wordsOf(line string) []string {
	words := []string{}
	for _, word := range strings.Fields(line) {
		if word = clean(word); word != "" {
			words = append(words, word)
		}
	}
	return words
}

const top = 3

func mostUsed(counts map[string]int, ignored map[string]bool) []string {
	names := []string{}
	for word := range counts {
		if !ignored[word] {
			names = append(names, word)
		}
	}
	sort.Slice(names, func(i, j int) bool {
		a, b := names[i], names[j]
		if counts[a] != counts[b] {
			return counts[a] > counts[b]
		}
		return a < b
	})
	return names[:min(top, len(names))]
}

func main() {
	in := bufio.NewScanner(os.Stdin)
	in.Scan()
	ignored := map[string]bool{}
	for _, word := range wordsOf(in.Text()) {
		ignored[word] = true
	}
	lines := 0
	words := 0
	counts := map[string]int{}
	foundOn := map[string][]int{}
	lengths := map[int]int{}
	longest := 0
	for in.Scan() {
		lines++
		for _, word := range wordsOf(in.Text()) {
			words++
			counts[word]++
			on := foundOn[word]
			if len(on) == 0 || on[len(on)-1] != lines {
				foundOn[word] = append(on, lines)
			}
			lengths[len(word)]++
			longest = max(longest, len(word))
		}
	}

	fmt.Println("lines", lines)
	fmt.Println("words", words)
	fmt.Println("different", len(counts))
	for _, word := range mostUsed(counts, ignored) {
		fmt.Print(word, " ", counts[word], ":")
		for _, number := range foundOn[word] {
			fmt.Print(" ", number)
		}
		fmt.Println()
	}
	for length := 1; length <= longest; length++ {
		if lengths[length] > 0 {
			fmt.Println(length, strings.Repeat("#", lengths[length]))
		}
	}
}
`,
  place: prog`
package main

import (
	"fmt"
	"strings"
)

func main() {
	var rows int
	fmt.Scan(&rows)
	grid := make([][]byte, rows)
	r, c := 0, 0
	for i := range grid {
		var row string
		fmt.Scan(&row)
		grid[i] = []byte(row)
		if at := strings.Index(row, "@"); at >= 0 {
			r, c = i, at
		}
	}
	fmt.Println("at", r+1, c+1)
}
`,
  walk: prog`
package main

import (
	"fmt"
	"strings"
)

var steps = map[rune][2]int{'n': {-1, 0}, 'e': {0, 1}, 's': {1, 0}, 'w': {0, -1}}

func canEnter(grid [][]byte, r, c int) bool {
	if r < 0 || r == len(grid) || c < 0 || c == len(grid[0]) {
		return false
	}
	return grid[r][c] != '#'
}

func main() {
	var rows int
	fmt.Scan(&rows)
	grid := make([][]byte, rows)
	r, c := 0, 0
	for i := range grid {
		var row string
		fmt.Scan(&row)
		grid[i] = []byte(row)
		if at := strings.Index(row, "@"); at >= 0 {
			r, c = i, at
		}
	}
	var moves string
	fmt.Scan(&moves)
	for _, move := range moves {
		down, right := steps[move][0], steps[move][1]
		if !canEnter(grid, r+down, c+right) {
			continue
		}
		r += down
		c += right
	}
	fmt.Println("at", r+1, c+1)
}
`,
  coins: prog`
package main

import (
	"fmt"
	"strings"
)

var steps = map[rune][2]int{'n': {-1, 0}, 'e': {0, 1}, 's': {1, 0}, 'w': {0, -1}}

func canEnter(grid [][]byte, r, c int) bool {
	if r < 0 || r == len(grid) || c < 0 || c == len(grid[0]) {
		return false
	}
	return grid[r][c] != '#'
}

func main() {
	var rows int
	fmt.Scan(&rows)
	grid := make([][]byte, rows)
	r, c := 0, 0
	for i := range grid {
		var row string
		fmt.Scan(&row)
		grid[i] = []byte(row)
		if at := strings.Index(row, "@"); at >= 0 {
			r, c = i, at
		}
	}
	var moves string
	fmt.Scan(&moves)
	coins := 0
	for _, move := range moves {
		down, right := steps[move][0], steps[move][1]
		if !canEnter(grid, r+down, c+right) {
			continue
		}
		r += down
		c += right
		if grid[r][c] == 'o' {
			coins++
		}
		grid[r][c] = '.'
	}
	fmt.Println("at", r+1, c+1)
	fmt.Println("coins", coins)
}
`,
  door: prog`
package main

import (
	"fmt"
	"strings"
)

var steps = map[rune][2]int{'n': {-1, 0}, 'e': {0, 1}, 's': {1, 0}, 'w': {0, -1}}

func canEnter(grid [][]byte, r, c int, hasKey bool) bool {
	if r < 0 || r == len(grid) || c < 0 || c == len(grid[0]) {
		return false
	}
	if grid[r][c] == 'D' {
		return hasKey
	}
	return grid[r][c] != '#'
}

func main() {
	var rows int
	fmt.Scan(&rows)
	grid := make([][]byte, rows)
	r, c := 0, 0
	for i := range grid {
		var row string
		fmt.Scan(&row)
		grid[i] = []byte(row)
		if at := strings.Index(row, "@"); at >= 0 {
			r, c = i, at
		}
	}
	var moves string
	fmt.Scan(&moves)
	coins := 0
	hasKey := false
	for _, move := range moves {
		down, right := steps[move][0], steps[move][1]
		if !canEnter(grid, r+down, c+right, hasKey) {
			continue
		}
		r += down
		c += right
		if grid[r][c] == 'o' {
			coins++
		}
		if grid[r][c] == 'k' {
			hasKey = true
		}
		grid[r][c] = '.'
	}
	fmt.Println("at", r+1, c+1)
	fmt.Println("coins", coins)
}
`,
  lamp: prog`
package main

import (
	"fmt"
	"strings"
)

var steps = map[rune][2]int{'n': {-1, 0}, 'e': {0, 1}, 's': {1, 0}, 'w': {0, -1}}

func canEnter(grid [][]byte, r, c int, hasKey bool) bool {
	if r < 0 || r == len(grid) || c < 0 || c == len(grid[0]) {
		return false
	}
	if grid[r][c] == 'D' {
		return hasKey
	}
	return grid[r][c] != '#'
}

func main() {
	var rows int
	fmt.Scan(&rows)
	grid := make([][]byte, rows)
	r, c := 0, 0
	for i := range grid {
		var row string
		fmt.Scan(&row)
		grid[i] = []byte(row)
		if at := strings.Index(row, "@"); at >= 0 {
			r, c = i, at
		}
	}
	var moves string
	fmt.Scan(&moves)
	var oil int
	fmt.Scan(&oil)
	coins := 0
	hasKey := false
	taken := 0
	end := "inside"
	for _, move := range moves {
		down, right := steps[move][0], steps[move][1]
		if !canEnter(grid, r+down, c+right, hasKey) {
			continue
		}
		r += down
		c += right
		taken++
		if grid[r][c] == 'o' {
			coins++
		}
		if grid[r][c] == 'k' {
			hasKey = true
		}
		if grid[r][c] == 'X' {
			end = "out"
			break
		}
		grid[r][c] = '.'
		if taken == oil {
			end = "dark"
			break
		}
	}
	fmt.Println("at", r+1, c+1)
	fmt.Println("coins", coins)
	fmt.Printf("%s, steps %d\n", end, taken)
}
`,
  draw: prog`
package main

import (
	"fmt"
	"strings"
)

var steps = map[rune][2]int{'n': {-1, 0}, 'e': {0, 1}, 's': {1, 0}, 'w': {0, -1}}

func canEnter(grid [][]byte, r, c int, hasKey bool) bool {
	if r < 0 || r == len(grid) || c < 0 || c == len(grid[0]) {
		return false
	}
	if grid[r][c] == 'D' {
		return hasKey
	}
	return grid[r][c] != '#'
}

func main() {
	var rows int
	fmt.Scan(&rows)
	grid := make([][]byte, rows)
	r, c := 0, 0
	for i := range grid {
		var row string
		fmt.Scan(&row)
		grid[i] = []byte(row)
		if at := strings.Index(row, "@"); at >= 0 {
			r, c = i, at
		}
	}
	var moves string
	fmt.Scan(&moves)
	var oil int
	fmt.Scan(&oil)
	grid[r][c] = '.'
	coins := 0
	hasKey := false
	taken := 0
	end := "inside"
	for _, move := range moves {
		down, right := steps[move][0], steps[move][1]
		if !canEnter(grid, r+down, c+right, hasKey) {
			continue
		}
		r += down
		c += right
		taken++
		if grid[r][c] == 'o' {
			coins++
		}
		if grid[r][c] == 'k' {
			hasKey = true
		}
		if grid[r][c] == 'X' {
			end = "out"
			break
		}
		grid[r][c] = '.'
		if taken == oil {
			end = "dark"
			break
		}
	}
	fmt.Println("at", r+1, c+1)
	fmt.Println("coins", coins)
	fmt.Printf("%s, steps %d\n", end, taken)
	grid[r][c] = '@'
	for _, row := range grid {
		fmt.Println(string(row))
	}
}
`,
}
export default solutions
