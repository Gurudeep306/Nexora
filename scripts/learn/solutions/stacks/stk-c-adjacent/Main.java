import java.io.*;
import java.util.*;

public class Main {
    public static void main(String[] args) throws IOException {
        StringTokenizer tk = new StringTokenizer(new BufferedReader(new InputStreamReader(System.in)).readLine());
        String s = tk.nextToken();
        int k = Integer.parseInt(tk.nextToken());
        char[] ch = new char[s.length()];
        int[] cnt = new int[s.length()];
        int top = 0;
        for (int i = 0; i < s.length(); i++) {
            char c = s.charAt(i);
            if (top > 0 && ch[top - 1] == c) {
                if (++cnt[top - 1] == k) top--;
            } else { ch[top] = c; cnt[top] = 1; top++; }
        }
        StringBuilder sb = new StringBuilder();
        for (int i = 0; i < top; i++) for (int j = 0; j < cnt[i]; j++) sb.append(ch[i]);
        System.out.println(sb.length() == 0 ? "EMPTY" : sb.toString());
    }
}
