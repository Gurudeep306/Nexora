import java.util.*;
public class Main {
  public static void main(String[] args) {
    String s = "banana";
    Map<Character, Integer> freq = new HashMap<>();
    for (char c : s.toCharArray()) freq.put(c, freq.getOrDefault(c, 0) + 1);
    Set<Character> seen = new HashSet<>();
    for (char c : s.toCharArray()) seen.add(c);
    System.out.println(freq.get('a') + " " + seen.size());
  }
}
