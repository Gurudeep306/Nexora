import java.io.*;
import java.util.*;

public class Main {
    public static void main(String[] args) throws IOException {
        String s = new BufferedReader(new InputStreamReader(System.in)).readLine().trim();
        int n = s.length();
        ArrayDeque<Integer> r = new ArrayDeque<>(), d = new ArrayDeque<>();   // turn positions of each party
        for (int i = 0; i < n; i++) (s.charAt(i) == 'R' ? r : d).addLast(i);
        while (!r.isEmpty() && !d.isEmpty()) {
            int a = r.pollFirst(), b = d.pollFirst();
            if (a < b) r.addLast(a + n);       // R acts first and bans b; a acts again next round
            else d.addLast(b + n);
        }
        System.out.println(r.isEmpty() ? "Dire" : "Radiant");
    }
}
