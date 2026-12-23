import java.io.*;

public class Main {
    public static void main(String[] args) throws IOException {
        String s = new BufferedReader(new InputStreamReader(System.in)).readLine().trim();
        int[] last = new int[26];
        for (int i = 0; i < s.length(); i++) last[s.charAt(i) - 'a'] = i;
        boolean[] used = new boolean[26];
        char[] st = new char[26];
        int top = 0;
        for (int i = 0; i < s.length(); i++) {
            char c = s.charAt(i);
            if (used[c - 'a']) continue;
            while (top > 0 && st[top - 1] > c && last[st[top - 1] - 'a'] > i) used[st[--top] - 'a'] = false;
            st[top++] = c;
            used[c - 'a'] = true;
        }
        System.out.println(new String(st, 0, top));
    }
}
