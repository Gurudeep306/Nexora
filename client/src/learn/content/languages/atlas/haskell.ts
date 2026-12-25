import type { AtlasLanguage } from '@/pages/learn-ink/languages/atlas'

const haskell: AtlasLanguage = {
  ready: true,
  version: 'GHC 9.10',
  line: 'Pure functions, values that never change, and nothing worked out before it is needed.',
  about: {
    why: 'By 1987 there were over a dozen languages built on pure functions alone. A committee was formed to make a common one.',
    use: 'Compilers, finance and rule systems: the document converter Pandoc, and the spam rules at Facebook.',
    not: 'Small scripts, and work that is mostly changing things in place. It also takes longer to learn than most languages.',
  },
  docs: [
    { label: 'Haskell documentation', href: 'https://www.haskell.org/documentation/' },
    { label: 'The base library', href: 'https://hackage.haskell.org/package/base' },
    { label: `GHC user's guide`, href: 'https://downloads.haskell.org/ghc/latest/docs/users_guide/' },
    { label: 'Where Haskell came from', href: 'https://www.haskell.org/onlinereport/preface-jfp.html' },
  ],
  stops: {
    'pl-arrays': {
      note: 'The everyday collection is a linked list. `:` adds at the front; `!!` has to walk to its item.',
      code: `main :: IO ()
main = do
  let nums = [3, 1, 4]
      more = 9 : nums
  print more
  print (nums !! 0, last nums)
  print (length more)
  print (take 2 more, drop 2 more)
  print (nums ++ [5])`,
      out: `[9,3,1,4]
(3,4)
4
([9,3],[1,4])
[3,1,4,5]`,
    },
    'pl-grids': {
      note: 'A list of lists is enough for a small grid. For a large one there is `Data.Array`.',
      code: `grid :: [[Int]]
grid = [[r * 10 + c | c <- [0 .. 2]] | r <- [0 .. 1]]

main :: IO ()
main = do
  mapM_ print grid
  print (grid !! 1 !! 2)
  print (map sum grid)
  print (zip (grid !! 0) (grid !! 1))`,
      out: `[0,1,2]
[10,11,12]
12
[3,33]
[(0,10),(1,11),(2,12)]`,
    },
    'pl-strings': {
      note: '`words`, `lines` and `unwords` split and join. Splitting at a comma needs the `split` package.',
      code: `import Data.Char (toUpper)
import Data.List (intercalate, isInfixOf)

main :: IO ()
main = do
  let s = "red green blue"
  print (words s)
  putStrLn (map toUpper s)
  putStrLn (take 5 (drop 4 s))
  print ("blue" \`isInfixOf\` s)
  putStrLn (intercalate "-" (words s))
  putStrLn (reverse s)`,
      out: `["red","green","blue"]
RED GREEN BLUE
green
True
red-green-blue
eulb neerg der`,
    },
    'pl-maps-sets': {
      note: '`Data.Map` and `Data.Set` stay sorted. Adding gives a new map; looking up gives a `Maybe`.',
      code: `import qualified Data.Map.Strict as Map
import qualified Data.Set as Set

main :: IO ()
main = do
  let items = ["tea", "milk", "tea"]
      counts = Map.fromListWith (+) [(w, 1) | w <- items]
  print (Map.toList counts)
  print (Map.lookup "tea" counts)
  print (Map.lookup "sugar" counts)
  print (Map.size (Map.insert "bus" 1 counts))
  print (Set.toList (Set.fromList [3, 1, 2, 2]))`,
      out: `[("milk",1),("tea",2)]
Just 2
Nothing
3
[1,2,3]`,
    },
    'pl-iteration': {
      note: '`map`, `filter` and folds, or a list comprehension that says both in one line.',
      code: `main :: IO ()
main = do
  let nums = [1, 2, 3, 4]
  print (sum (map (^ 2) (filter even nums)))
  print (sum [n * n | n <- nums, even n])
  print (foldr (*) 1 nums)
  print (zip [0 ..] "ab")`,
      out: `20
20
24
[(0,'a'),(1,'b')]`,
    },
    'pl-conditions': {
      note: 'Not equal is `/=`, and not is the word `not`. Only a real `Bool` is a condition.',
      code: `import Data.Maybe (fromMaybe)

main :: IO ()
main = do
  let age = 16
      name = Nothing
  print (age >= 13 && age <= 19)
  print (age /= 18)
  print (not (age == 16))
  putStrLn (fromMaybe "nobody" name)`,
      out: `True
True
False
nobody`,
    },
    'pl-if': {
      note: '`if` is a value, so it always needs an `else`. Lines with a bar, called guards, make longer chains.',
      code: `grade :: Int -> String
grade marks
  | marks >= 90 = "A"
  | marks >= 60 = "B"
  | otherwise = "C"

level :: Int -> String
level 0 = "ground"
level 1 = "first"
level _ = "higher"

main :: IO ()
main = do
  let marks = 72
  putStrLn (if marks >= 40 then "pass" else "fail")
  putStrLn (grade marks)
  putStrLn (level 1)`,
      out: `pass
B
first`,
    },
    'pl-loops': {
      note: 'There is no `for` or `while`. `forM_` goes through a list; a function that calls itself does the rest.',
      code: `import Control.Monad (forM_)

halve :: Int -> Int
halve n
  | n > 3 = halve (n \`div\` 2)
  | otherwise = n

main :: IO ()
main = do
  forM_ [1 .. 3] print
  forM_ (takeWhile (< 4) [1, 3 ..]) $ \\n ->
    putStrLn ("n = " ++ show n)
  print (halve 20)`,
      out: `1
2
3
n = 1
n = 3
2`,
    },
    'pl-patterns': {
      note: '`replicate` repeats a character. One function makes a row, and `mapM_` prints them all.',
      code: `row :: Int -> String
row n = unwords (map show [1 .. n])

main :: IO ()
main = do
  mapM_ (\\n -> putStrLn (replicate n '*')) [1 .. 4]
  mapM_ (putStrLn . row) [1 .. 3]`,
      out: `*
**
***
****
1
1 2
1 2 3`,
    },
    'pl-debugging': {
      note: 'Types are checked before anything runs. `main.hs:7:21` is the file, the line and the column.',
      code: `total :: [Int] -> Int
total prices = sum prices

main :: IO ()
main = do
  print (total [10, 20])
  print (total [10, "20"])`,
      err: `main.hs:7:21: error: [GHC-83865]
    • Couldn't match type ‘[Char]’ with ‘Int’
      Expected: Int
        Actual: String
    • In the expression: "20"
      In the first argument of ‘total’, namely ‘[10, "20"]’
      In the first argument of ‘print’, namely ‘(total [10, "20"])’
  |
7 |   print (total [10, "20"])
  |                     ^^^^`,
    },
    'pl-errors': {
      note: 'A function that can fail says so in its type: `Either` gives `Left` an error or `Right` a value.',
      code: `import Text.Read (readMaybe)

readAge :: String -> Either String Int
readAge text = case readMaybe text of
  Nothing -> Left ("not a number: " ++ text)
  Just age
    | age < 0 -> Left "below zero"
    | otherwise -> Right age

main :: IO ()
main = mapM_ (putStrLn . report . readAge) ["20", "abc", "-3"]
  where
    report (Right age) = "age " ++ show age
    report (Left problem) = "Problem: " ++ problem`,
      out: `age 20
Problem: not a number: abc
Problem: below zero`,
    },
    'pl-files': {
      note: '`withFile` closes the file by itself, also after an error.',
      code: `import Data.Char (toUpper)
import System.Directory (doesFileExist, removeFile)
import System.IO

main :: IO ()
main = do
  withFile "notes.txt" WriteMode $ \\out -> do
    hPutStrLn out "first line"
    hPutStrLn out "second line"
  text <- readFile "notes.txt"
  mapM_ (putStrLn . map toUpper) (lines text)
  removeFile "notes.txt"
  doesFileExist "notes.txt" >>= print`,
      out: `FIRST LINE
SECOND LINE
False`,
    },
    'pl-functions': {
      note: 'No brackets around arguments: `area 3 4`. Give fewer and you get a function for the rest.',
      code: `area :: Int -> Int -> Int
area width height = width * height

strip :: Int -> Int
strip = area 1

inOrder :: Int -> Int -> (Int, Int)
inOrder a b = (min a b, max a b)

main :: IO ()
main = do
  print (area 3 4)
  print (strip 7)
  let (low, high) = inOrder 9 2
  putStrLn (show low ++ " to " ++ show high)`,
      out: `12
7
2 to 9`,
    },
    'pl-scope': {
      note: '`where` holds names for one function only. An inner name hides an outer one with the same name.',
      code: `total :: Int
total = 10

bill :: Int -> Int
bill price = price + tax
  where
    tax = price \`div\` 10

main :: IO ()
main = do
  print (bill 200)
  let total = 99
  print total
  print Main.total`,
      out: `220
99
10`,
    },
    'pl-passing': {
      note: 'Nothing can be changed, so sharing or copying makes no difference: you get a new list back.',
      code: `addItem :: [Int] -> [Int]
addItem list = list ++ [4]

main :: IO ()
main = do
  let numbers = [1, 2, 3]
      longer = addItem numbers
  print longer
  print numbers`,
      out: `[1,2,3,4]
[1,2,3]`,
    },
    'pl-recursion': {
      note: 'The everyday way to repeat. `(first : rest)` splits a list into its first item and the others.',
      code: `factorial :: Integer -> Integer
factorial n
  | n <= 1 = 1
  | otherwise = n * factorial (n - 1)

total :: [Int] -> Int
total [] = 0
total (first : rest) = first + total rest

main :: IO ()
main = do
  print (factorial 5)
  print (factorial 25)
  print (total [1, 2, 3, 4])`,
      out: `120
15511210043330985984000000
10`,
    },
    'pl-closures': {
      note: '`\\n -> n * 2` is a function without a name. The dot joins two: the right one runs first.',
      code: `adder :: Int -> (Int -> Int)
adder step = \\n -> n + step

main :: IO ()
main = do
  let addTen = adder 10
      double = (* 2)
  print (addTen 5)
  print ((addTen . double) 5)
  print (map (adder 1) [1, 2, 3])`,
      out: `15
20
[2,3,4]`,
    },
    'pl-memory': {
      note: 'You never see where a value lives; unused ones are cleaned up. A box that can change is an `IORef`.',
      code: `import Data.IORef

main :: IO ()
main = do
  a <- newIORef 1
  let b = a
  c <- readIORef a >>= newIORef
  writeIORef b 99
  readIORef a >>= print
  readIORef c >>= print
  print (a == b, a == c)`,
      out: `99
1
(True,False)`,
    },
    'pl-structs': {
      note: 'One `data` makes records and choices. `asha { level = … }` is a changed copy; `deriving` adds `==`.',
      code: `data Level = Beginner | Expert Int
  deriving (Show, Eq)

data Student = Student {name :: String, level :: Level}
  deriving (Show, Eq)

describe :: Student -> String
describe s = case level s of
  Beginner -> name s ++ " is new"
  Expert years -> name s ++ ", " ++ show years ++ " years"

main :: IO ()
main = do
  let asha = Student {name = "Asha", level = Beginner}
      later = asha {level = Expert 5}
  putStrLn (describe asha)
  putStrLn (describe later)
  print (asha == later)`,
      out: `Asha is new
Asha, 5 years
False`,
    },
    'pl-modules': {
      note: 'A file is a module of the same name. The list after its name says what others may use.',
      code: `import Data.List (sort)
import Greeting (hello)

main :: IO ()
main = do
  putStrLn (hello "Asha")
  print (sort [3, 9, 4])`,
      files: [{ name: 'Greeting.hs', code: `module Greeting (hello) where

word :: String
word = "Hello"

hello :: String -> String
hello name = word ++ ", " ++ name ++ "!"` }],
      out: `Hello, Asha!
[3,4,9]`,
    },
    'pl-testing': {
      note: 'Hspec and QuickCheck are the usual tools, installed apart. A list of cases works without them.',
      code: `import Control.Monad (forM_, when)

isLeap :: Int -> Bool
isLeap year = by 4 && not (by 100) || by 400
  where
    by n = year \`mod\` n == 0

cases :: [(Int, Bool)]
cases = [(2028, True), (1900, False), (2000, True)]

main :: IO ()
main = do
  forM_ cases $ \\(year, expected) ->
    when (isLeap year /= expected) $
      error ("wrong for " ++ show year)
  putStrLn (show (length cases) ++ " tests passed")`,
      out: '3 tests passed',
    },
    'pl-projects': {
      note: 'An expense list: only `main` reads and prints; the counting is a pure function.',
      code: `import Data.List (sortOn)
import qualified Data.Map.Strict as Map
import Data.Ord (Down (..))
import Text.Printf (printf)

parse :: String -> (String, Int)
parse line = case words line of
  [item, price] -> (item, read price)
  _ -> error ("can't read: " ++ line)

totals :: [(String, Int)] -> [(String, Int)]
totals = sortOn (Down . snd) . Map.toList . Map.fromListWith (+)

main :: IO ()
main = do
  rows <- map parse . lines <$> getContents
  mapM_ (uncurry (printf "%-6s %4d\\n")) (totals rows)
  putStrLn ("Total: " ++ show (sum (map snd rows)))`,
      in: `tea 10
bus 25
tea 20`,
      out: `tea      30
bus      25
Total: 55`,
    },
    'pl-next-language': {
      note: 'The trap: a value is worked out only when needed, so a mistake can hide until something uses it.',
      code: `main :: IO ()
main = do
  let bad = 1 \`div\` (0 :: Int)
      list = [1, bad, 3]
  print (length list)
  print (last list)
  print (takeWhile (< 40) (map (^ 2) [1 ..]))`,
      out: `3
3
[1,4,9,16,25,36]`,
    },
    'pl-first-program': {
      note: '`main` is the program. Its type `IO ()` says: it does something, and gives nothing back.',
      code: `main :: IO ()
main = putStrLn "Hello, Nexora!"`,
      out: 'Hello, Nexora!',
    },
    'pl-variables': {
      note: 'A name keeps its value for good. There is no `age += 1`: make a new name.',
      code: `main :: IO ()
main = do
  let name = "Asha"
      age = 19 :: Int
      next = age + 1
  putStrLn (name ++ " is " ++ show next)
  print age`,
      out: `Asha is 20
19`,
    },
    'pl-numbers': {
      note: '`/` is for decimals, `div` for whole numbers. An `Integer` never overflows; an `Int` does.',
      code: `main :: IO ()
main = do
  print (7 \`div\` 2)
  print (7 / 2)
  print ((-7) \`mod\` 3, (-7) \`rem\` 3)
  print (2 ^ 100)
  print ((maxBound :: Int) + 1)
  print (0.1 + 0.2)`,
      out: `3
3.5
(2,-1)
1267650600228229401496703205376
-9223372036854775808
0.30000000000000004`,
    },
    'pl-bits': {
      note: 'The signs are words here, from `Data.Bits`: `.&.`, `.|.`, `xor`, `shiftL`.',
      code: `import Data.Bits
import Numeric (showBin)

main :: IO ()
main = do
  let a = 6 :: Int
      b = 3
      put n = putStrLn (showBin n "")
  put (a .&. b)
  put (a .|. b)
  put (a \`xor\` b)
  print (1 \`shiftL\` 4 :: Int)`,
      out: `10
111
101
16`,
    },
    'pl-text': {
      note: 'A `String` is a list of characters, so every list function works. Large texts use `Data.Text`.',
      code: `import Data.Char (chr, ord, toUpper)

main :: IO ()
main = do
  let word = "नदी"
  print (length word)
  putStrLn (take 1 word)
  print (ord 'A')
  print (chr 98)
  putStrLn (map toUpper "haskell")`,
      out: `3
न
65
'b'
HASKELL`,
    },
    'pl-input-output': {
      note: '`<-` takes the result out of an action such as `getLine`. `read` turns text into a number.',
      code: `import Text.Printf (printf)

main :: IO ()
main = do
  name <- getLine
  nums <- map read . words <$> getLine :: IO [Int]
  putStrLn ("Hello, " ++ name ++ "!")
  putStrLn ("Sum: " ++ show (sum nums))
  printf "%.2f\\n" (fromIntegral (sum nums) / 2 :: Double)`,
      in: `Asha
3 4`,
      out: `Hello, Asha!
Sum: 7
3.50`,
    },
  },
}
export default haskell
