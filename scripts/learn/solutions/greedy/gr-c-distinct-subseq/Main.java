import java.io.*;

public class Main {
    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        String s = br.readLine().trim();
        int n = s.length();
        int[] last = new int[26];
        for (int i = 0; i < n; i++) last[s.charAt(i) - 'a'] = i;
        char[] st = new char[26];
        boolean[] in = new boolean[26];
        int top = 0;
        for (int i = 0; i < n; i++) {
            char ch = s.charAt(i);
            if (in[ch - 'a']) continue;                     // already placed earlier
            while (top > 0 && st[top - 1] > ch && last[st[top - 1] - 'a'] > i)
                in[st[--top] - 'a'] = false;                // it comes again later
            st[top++] = ch; in[ch - 'a'] = true;
        }
        System.out.println(new String(st, 0, top));
    }
}
