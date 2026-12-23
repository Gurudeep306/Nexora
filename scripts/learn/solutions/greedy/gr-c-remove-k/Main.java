import java.io.*;
import java.util.*;

public class Main {
    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        StringTokenizer tk = new StringTokenizer(br.readLine());
        String num = tk.nextToken();
        int k = Integer.parseInt(tk.nextToken());
        char[] st = new char[num.length()];
        int top = 0;
        for (int i = 0; i < num.length(); i++) {
            char d = num.charAt(i);
            while (k > 0 && top > 0 && st[top - 1] > d) { top--; k--; }   // a bigger digit before a smaller one
            st[top++] = d;
        }
        top -= k;                                       // leftover removals from the end
        int i = 0;
        while (i < top && st[i] == '0') i++;
        System.out.println(i == top ? "0" : new String(st, i, top - i));
    }
}
