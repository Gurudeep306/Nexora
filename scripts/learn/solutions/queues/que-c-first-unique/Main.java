import java.io.*;

public class Main {
    public static void main(String[] args) throws IOException {
        String s = new BufferedReader(new InputStreamReader(System.in)).readLine().trim();
        int n = s.length();
        int[] cnt = new int[26];
        char[] q = new char[n];
        int head = 0, tail = 0;                         // the queue is q[head .. tail-1]
        char[] out = new char[n];
        for (int i = 0; i < n; i++) {
            char c = s.charAt(i);
            cnt[c - 'a']++;
            q[tail++] = c;
            while (head < tail && cnt[q[head] - 'a'] > 1) head++;   // repeated: never unique again
            out[i] = head < tail ? q[head] : '#';
        }
        System.out.println(new String(out));
    }
}
