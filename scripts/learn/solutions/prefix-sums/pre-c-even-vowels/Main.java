import java.io.*;
import java.util.*;

public class Main {
    public static void main(String[] args) throws IOException {
        String w = new BufferedReader(new InputStreamReader(System.in)).readLine().trim();
        int[] first = new int[32];
        Arrays.fill(first, Integer.MIN_VALUE);
        first[0] = -1;
        int mask = 0, best = 0;
        for (int j = 0; j < w.length(); j++) {
            int v = "aeiou".indexOf(w.charAt(j));
            if (v >= 0) mask ^= 1 << v;
            if (first[mask] == Integer.MIN_VALUE) first[mask] = j;
            else best = Math.max(best, j - first[mask]);
        }
        System.out.println(best);
    }
}
