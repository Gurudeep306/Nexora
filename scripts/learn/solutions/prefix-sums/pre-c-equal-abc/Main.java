import java.io.*;
import java.util.*;

public class Main {
    public static void main(String[] args) throws IOException {
        String w = new BufferedReader(new InputStreamReader(System.in)).readLine().trim();
        int n = w.length();
        long W = 2L * n + 1;
        HashMap<Long, Integer> first = new HashMap<>();
        first.put((long) n * W + n, -1);
        int a = 0, b = 0, c = 0, best = 0;
        for (int j = 0; j < n; j++) {
            char ch = w.charAt(j);
            if (ch == 'a') a++; else if (ch == 'b') b++; else c++;
            long key = (long) (a - b + n) * W + (b - c + n);
            Integer f = first.get(key);
            if (f == null) first.put(key, j);
            else best = Math.max(best, j - f);
        }
        System.out.println(best);
    }
}
