import java.io.*;
import java.util.*;

public class Main {
    public static void main(String[] args) throws IOException {
        String line = new BufferedReader(new InputStreamReader(System.in)).readLine();
        ArrayDeque<Character> d = new ArrayDeque<>();
        for (char c : line.toCharArray())
            if (Character.isLetterOrDigit(c) && c < 128) d.addLast(Character.toLowerCase(c));
        while (d.size() > 1) {
            if (!d.pollFirst().equals(d.pollLast())) { System.out.println("NO"); return; }   // mirror characters differ
        }
        System.out.println("YES");
    }
}
