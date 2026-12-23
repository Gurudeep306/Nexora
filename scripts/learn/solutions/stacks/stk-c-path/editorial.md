## Intuition
A path is a walk through folders: a name goes one level in, `..` comes one level out. Going in and out is push and pop.

## Approach
Split on `/`. Skip empty parts (from repeated slashes) and `.`. On `..`, pop if the stack is not empty. Push anything else. Join the stack with `/` and put one `/` in front.

## Why it works
The stack always holds the folders from the root to the current folder. `..` at the root has nothing to pop, which matches "the root's parent is the root".

## Complexity
$O(n)$ time and memory.

## Pitfalls
- `...` is a folder name, not a command.
- An empty stack prints `/`, not an empty line.
