import java.io.*;
import java.util.*;

public class Main {
    public static void main(String[] args) throws IOException {
        String[] t = new String(System.in.readAllBytes()).trim().split("\\s+");
        String begin = t[0], end = t[1];
        int n = Integer.parseInt(t[2]);
        HashSet<String> words = new HashSet<>(Arrays.asList(t).subList(3, 3 + n));
        if (!words.contains(end)) { System.out.println(0); return; }
        HashMap<String, Integer> dist = new HashMap<>();
        dist.put(begin, 1); // counted in words, so the start is 1
        ArrayDeque<String> q = new ArrayDeque<>();
        q.add(begin);
        while (!q.isEmpty()) {
            String w = q.poll();
            int dw = dist.get(w);
            if (w.equals(end)) { System.out.println(dw); return; }
            char[] c = w.toCharArray();
            for (int i = 0; i < c.length; i++) {
                char orig = c[i];
                for (char ch = 'a'; ch <= 'z'; ch++) {
                    if (ch == orig) continue;
                    c[i] = ch; // every one-letter change, then one set lookup
                    String x = new String(c);
                    if (words.contains(x) && !dist.containsKey(x)) {
                        dist.put(x, dw + 1);
                        q.add(x);
                    }
                }
                c[i] = orig;
            }
        }
        System.out.println(0);
    }
}
