import java.io.*;
import java.util.*;

public class Main {
    public static void main(String[] args) throws IOException {
        StringTokenizer tk = new StringTokenizer(new BufferedReader(new InputStreamReader(System.in)).readLine());
        String num = tk.nextToken();
        int k = Integer.parseInt(tk.nextToken());
        char[] st = new char[num.length()];
        int top = 0;
        for (int i = 0; i < num.length(); i++) {
            char d = num.charAt(i);
            while (k > 0 && top > 0 && st[top - 1] > d) { top--; k--; }
            st[top++] = d;
        }
        top -= k;
        int s = 0;
        while (s < top && st[s] == '0') s++;
        System.out.println(s == top ? "0" : new String(st, s, top - s));
    }
}
